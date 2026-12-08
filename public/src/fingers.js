import { C } from "./colours.js";
import { TAU, clamp } from "./maths.js";

const STILL = 10; // px a finger can move and still count as holding still
const CHARGE_FROM = 0.25; // seconds of holding before a shell starts growing
const CHARGE_FULL = 2; // seconds of holding for the biggest shell
const BIGGEST = 2.6; // times the usual size
const SPACING = 44; // px between shells along a drawn line
export const MOST_IN_LINE = 40; // shells in one drawn line
const LINE_GAP = 0.09; // seconds between shells of a drawn line
const SPARKLER_RATE = 110; // sparks a second

// How big a shell gets after holding still for `held` seconds.
function sizeFor(held) {
    return 1 + clamp((held - CHARGE_FROM) / (CHARGE_FULL - CHARGE_FROM), 0, 1) ** 1.4 * (BIGGEST - 1);
}

// Fingers on the sky: tap for one, hold still for a bigger one, drag to draw a line of them,
// tap the ground for a fountain, or hold a sparkler.
export class Fingers {
    #toy;
    #aims = new Map();

    constructor(toy) {
        this.#toy = toy;
    }

    get busy() {
        return this.#aims.size > 0;
    }

    get #holdingSparkler() {
        return this.#toy.bar.get("kind") === "sparkler";
    }

    #onGround(y) {
        return y > this.#toy.scene.ground - 10 * this.#toy.S;
    }

    press(at) {
        const toy = this.#toy;
        toy.sound.wake();
        toy.idle = 0;
        const aim = { x: at.x, y: at.y, held: 0, moved: false, line: [{ x: at.x, y: at.y }], debt: 0 };
        if (this.#holdingSparkler) aim.sparkler = toy.sound.fizz(toy.pan(at.x), 0.35);
        this.#aims.set(at.id, aim);
    }

    drag(at) {
        const aim = this.#aims.get(at.id);
        if (!aim) return;
        aim.x = at.x;
        aim.y = at.y;
        const start = aim.line[0];
        if (Math.hypot(at.x - start.x, at.y - start.y) > STILL) aim.moved = true;
        const last = aim.line[aim.line.length - 1];
        if (aim.line.length < MOST_IN_LINE && Math.hypot(at.x - last.x, at.y - last.y) > SPACING * this.#toy.S) {
            aim.line.push({ x: at.x, y: at.y });
        }
    }

    release(at, cancelled) {
        const toy = this.#toy;
        const aim = this.#aims.get(at.id);
        this.#aims.delete(at.id);
        if (!aim) return;
        if (aim.sparkler) {
            aim.sparkler();
            return;
        }
        if (cancelled) return;
        const kind = toy.bar.get("kind");
        const start = aim.line[0];
        if (this.#onGround(start.y)) {
            toy.fountain(start.x);
        } else if (aim.moved && aim.line.length > 1) {
            aim.line.forEach((spot, i) =>
                toy.later.push({
                    wait: i * LINE_GAP,
                    kind,
                    run: () => toy.launch(kind, spot.x, spot.y, 1, { mine: true }),
                }),
            );
            toy.surprises.line(aim.line, LINE_GAP);
        } else {
            toy.launch(kind, start.x, start.y, sizeFor(aim.held), { mine: true });
        }
    }

    update(dt) {
        for (const aim of this.#aims.values()) {
            aim.held += dt;
            if (aim.sparkler) this.#sparkle(aim, dt);
        }
    }

    // A held sparkler throws out forking sparks all round the finger.
    #sparkle(aim, dt) {
        const { rng, S, sparks } = this.#toy;
        const colour = this.#toy.colourOr(C.gold);
        aim.debt += SPARKLER_RATE * dt;
        while (aim.debt >= 1) {
            aim.debt--;
            const angle = rng.next() * TAU;
            const speed = rng.range(110, 240) * S;
            sparks.add({
                x: aim.x,
                y: aim.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: rng.range(0.1, 0.18),
                drag: 6,
                fall: 0.3,
                size: 1.6,
                colour: rng.chance(0.8) ? colour : C.white,
                streak: 1.6,
                pop: "branch",
                popAt: rng.range(0.05, 0.1),
                popSpeed: speed * 0.7,
                branches: 3,
            });
        }
    }

    // While a finger is down: a ring that grows as a shell gets bigger, the drawn line,
    // or the glowing bead of a sparkler.
    draw(ctx) {
        const { S, look } = this.#toy;
        ctx.strokeStyle = ctx.fillStyle = look.ink;
        ctx.lineWidth = 1.5;
        for (const aim of this.#aims.values()) {
            if (aim.sparkler) {
                // The molten bead at the tip: orange, with a hot white heart.
                for (const [radius, colour] of [
                    [4.5, C.orange],
                    [2, C.white],
                ]) {
                    ctx.fillStyle = look.palette[colour];
                    ctx.beginPath();
                    ctx.arc(aim.x, aim.y, radius * S, 0, TAU);
                    ctx.fill();
                }
                ctx.fillStyle = look.ink;
            } else if (aim.moved) {
                ctx.globalAlpha = 0.55;
                for (const spot of aim.line) {
                    ctx.beginPath();
                    ctx.arc(spot.x, spot.y, 2.5 * S, 0, TAU);
                    ctx.fill();
                }
            } else if (aim.held > CHARGE_FROM && !this.#onGround(aim.y)) {
                const grown = (sizeFor(aim.held) - 1) / (BIGGEST - 1);
                ctx.globalAlpha = 0.35 + grown * 0.4;
                ctx.beginPath();
                ctx.arc(aim.x, aim.y, (8 + grown * 40) * S, 0, TAU);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }
    }
}
