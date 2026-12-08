import { TAU, rotate } from "./maths.js";
import { COLOURS, RAINBOW } from "./colours.js";

// Everything a star can do. A kind of firework sets the few it needs.
const STAR = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    age: 0,
    wait: 0, // seconds before it shows up and starts moving
    life: 1.8, // seconds
    drag: 2.2, // how quickly it slows: speed shrinks by e every 1/drag seconds
    fall: 1, // share of gravity it feels
    size: 2.4, // px across
    colour: 0,
    streak: 1, // how long a line it draws behind itself; 0 is a dot
    trail: 0, // embers left behind per second
    trailColour: -1, // -1: its own colour
    trailLife: 0.5,
    strobe: 0, // blinks per second
    phase: 0,
    wiggle: 0, // how hard it swims from side to side
    spin: 0, // how fast it curls, in turns of its path per second
    pop: null, // "split", "crackle", "bloom", "branch" or "change"
    popAt: 0, // seconds
    popColour: -1,
    popSpeed: 0,
    changes: 1, // colour changes in a row, each `changeGap` seconds apart
    changeGap: 0.45,
    changeStep: 3, // how far round the rainbow each change goes
    branches: 0, // how many times a sparkler's spark forks again
    debt: 0,
};

const STREAK = 0.035; // seconds of movement shown as a line behind a star
const FADE_FROM = 0.65; // share of its life after which a star shrinks away
const WIDTHS = 14; // line widths are rounded to half pixels so stars can be drawn in batches
const EMBER_ROOM = 0.85; // embers stop when the sky is this full, so stars always fit

// The colour `step` places further round the rainbow.
export function stepColour(colour, step) {
    const at = Math.max(0, RAINBOW.indexOf(colour));
    return RAINBOW[(at + step) % RAINBOW.length];
}

// All the stars and embers in the sky. Old ones are kept and reused rather than thrown away,
// so a big finale doesn't make the browser stop to tidy up.
export class Sparks {
    #spare = [];
    #batches = Array.from({ length: COLOURS.length * WIDTHS }, () => []);

    constructor({ rng, gravity = 60, limit = 5000, onPop = () => {} }) {
        this.rng = rng;
        this.gravity = gravity;
        this.limit = limit;
        this.onPop = onPop;
        this.wind = 0; // px per second per second, sideways
        this.list = [];
    }

    get count() {
        return this.list.length;
    }

    add(spec) {
        if (this.list.length >= this.limit) return null;
        const star = Object.assign(this.#spare.pop() ?? {}, STAR, spec);
        this.list.push(star);
        return star;
    }

    clear() {
        this.#spare.push(...this.list);
        this.list = [];
    }

    update(dt) {
        const { list } = this;
        for (let i = list.length - 1; i >= 0; i--) {
            const star = list[i];
            if (star.wait > 0) {
                star.wait -= dt;
                continue;
            }
            this.#move(star, dt);
            if (star.trail) this.#leaveEmbers(star, dt);
            if (star.pop && star.age >= star.popAt) this.#pop(star);
            if (star.age >= star.life) {
                list[i] = list[list.length - 1];
                list.pop();
                this.#spare.push(star);
            }
        }
    }

    #move(star, dt) {
        const slow = Math.exp(-star.drag * dt);
        star.vx = star.vx * slow + this.wind * dt;
        star.vy = star.vy * slow + this.gravity * star.fall * dt;
        let turn = star.spin * TAU * dt;
        if (star.wiggle) turn += star.wiggle * Math.sin(star.age * 9 + star.phase) * dt;
        if (turn) [star.vx, star.vy] = rotate(star.vx, star.vy, turn);
        star.x += star.vx * dt;
        star.y += star.vy * dt;
        star.age += dt;
    }

    #leaveEmbers(star, dt) {
        if (this.list.length > this.limit * EMBER_ROOM || star.age > star.life * FADE_FROM) return;
        star.debt += star.trail * dt;
        while (star.debt >= 1) {
            star.debt--;
            this.add({
                x: star.x + this.rng.range(-1, 1),
                y: star.y + this.rng.range(-1, 1),
                vx: star.vx * 0.08,
                vy: star.vy * 0.08,
                life: star.trailLife * this.rng.range(0.6, 1),
                drag: 4,
                fall: 0.35,
                size: Math.max(1, star.size * 0.55),
                colour: star.trailColour < 0 ? star.colour : star.trailColour,
                streak: 0,
            });
        }
    }

    #pop(star) {
        const pop = star.pop;
        star.pop = null;
        if (pop === "change") this.#change(star);
        else if (pop === "split") this.#split(star);
        else if (pop === "crackle") this.#crackle(star);
        else if (pop === "bloom") this.#bloom(star);
        else if (pop === "branch") this.#branch(star);
        if (pop !== "branch") this.onPop(pop, star.x, star.y);
    }

    #change(star) {
        star.colour = star.popColour;
        star.trailColour = -1;
        if (star.changes > 1) {
            star.changes--;
            star.pop = "change";
            star.popAt += star.changeGap;
            star.popColour = stepColour(star.popColour, star.changeStep);
        }
    }

    // A crossette: four stars flying off crosswise.
    #split(star) {
        const turn = Math.atan2(star.vy, star.vx) + Math.PI / 4;
        for (let k = 0; k < 4; k++) {
            const angle = turn + (k * TAU) / 4;
            this.add({
                x: star.x,
                y: star.y,
                vx: star.vx * 0.3 + Math.cos(angle) * star.popSpeed,
                vy: star.vy * 0.3 + Math.sin(angle) * star.popSpeed,
                life: 0.9,
                drag: 2.6,
                size: star.size * 0.75,
                colour: star.popColour,
                trail: 16,
                trailLife: 0.35,
            });
        }
        star.life = 0;
    }

    #crackle(star) {
        const { rng } = this;
        for (let k = 0; k < 5; k++) {
            const angle = rng.next() * TAU;
            const speed = rng.range(0.5, 1) * star.popSpeed;
            this.add({
                x: star.x,
                y: star.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: rng.range(0.15, 0.3),
                drag: 7,
                fall: 0.2,
                size: 1.6,
                colour: star.popColour,
                streak: 0,
            });
        }
        star.life = 0;
    }

    // A tiny flower of its own: one star of a "thousand flowers" shell opening.
    #bloom(star) {
        const count = 12;
        const turn = this.rng.next() * TAU;
        for (let k = 0; k < count; k++) {
            const angle = turn + (k * TAU) / count;
            this.add({
                x: star.x,
                y: star.y,
                vx: star.vx * 0.2 + Math.cos(angle) * star.popSpeed,
                vy: star.vy * 0.2 + Math.sin(angle) * star.popSpeed,
                life: this.rng.range(0.7, 1),
                drag: 3,
                fall: 0.6,
                size: star.size * 0.8,
                colour: star.popColour,
            });
        }
        star.life = 0;
    }

    // A sparkler's spark forking like a pine needle.
    #branch(star) {
        const { rng } = this;
        const forks = rng.int(2, 3);
        for (let k = 0; k < forks; k++) {
            const angle = Math.atan2(star.vy, star.vx) + rng.range(-1.2, 1.2);
            const speed = star.popSpeed * rng.range(0.5, 1);
            this.add({
                x: star.x,
                y: star.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: rng.range(0.07, 0.14),
                drag: 6,
                fall: 0.3,
                size: Math.max(1, star.size * 0.75),
                colour: star.colour,
                streak: 1.6,
                pop: star.branches > 1 ? "branch" : null,
                popAt: rng.range(0.03, 0.07),
                popSpeed: star.popSpeed * 0.8,
                branches: star.branches - 1,
            });
        }
        star.life = 0;
    }

    // Stars are drawn as round-ended lines, grouped by colour and width so that thousands
    // of them take a few dozen strokes. `thickness` scales every line, for small previews.
    draw(ctx, palette, thickness = 1) {
        const batches = this.#batches;
        for (const star of this.list) {
            if (star.wait > 0) continue;
            if (star.strobe && Math.sin(star.age * star.strobe * TAU + star.phase) < 0) continue;
            const t = star.age / star.life;
            const shrink = t < FADE_FROM ? 1 : 1 - (t - FADE_FROM) / (1 - FADE_FROM);
            const width = Math.round(star.size * shrink * thickness * 2);
            if (width < 1) continue;
            batches[star.colour * WIDTHS + Math.min(WIDTHS - 1, width)].push(star);
        }

        ctx.lineCap = "round";
        for (let i = 0; i < batches.length; i++) {
            const batch = batches[i];
            if (!batch.length) continue;
            ctx.strokeStyle = palette[Math.floor(i / WIDTHS)];
            ctx.lineWidth = (i % WIDTHS) / 2;
            ctx.beginPath();
            for (const star of batch) {
                const tail = star.streak * STREAK;
                ctx.moveTo(star.x - star.vx * tail - 0.01, star.y - star.vy * tail);
                ctx.lineTo(star.x, star.y);
            }
            ctx.stroke();
            batch.length = 0;
        }
    }
}
