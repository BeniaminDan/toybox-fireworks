import { offscreen } from "./canvas.js";
import { C, RAINBOW } from "./colours.js";
import { designed } from "./design.js";
import { TAU } from "./maths.js";
import { seeded } from "./random.js";
import { Sparks } from "./sparks.js";
import { SHELLS } from "./kinds.js";

const SIZE = 48; // px
const STEP = 1 / 30;
const AT = 0.9; // seconds after the burst that the little picture shows

// A tiny still of each kind of firework for the picker, made by really bursting one
// in a small sky, so the pictures always match what the toy does.
export class Previews {
    #listeners = new Set();
    #palette = null;
    pictures = new Map();

    listen(listener) {
        this.#listeners.add(listener);
        return () => this.#listeners.delete(listener);
    }

    paint(palette, design) {
        this.#palette = palette;
        for (const kind of SHELLS) this.pictures.set(kind.id, still(kind, palette));
        this.pictures.set("sparkler", sparkler(palette));
        this.pictures.set("mix", mixed(palette));
        this.paintYours(design);
    }

    // Only your own firework changes when you design it.
    paintYours(design) {
        this.pictures.set("yours", still(designed(design), this.#palette));
        for (const listener of this.#listeners) listener();
    }

    // Draws a kind's picture to fill a canvas on the page.
    drawInto(canvas, id) {
        const picture = this.pictures.get(id);
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (picture) ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
    }
}

function smallSky(rng) {
    return new Sparks({ rng, gravity: 10 });
}

function still(kind, palette) {
    const rng = seeded(7);
    const sparks = smallSky(rng);
    kind.burst({
        x: SIZE / 2,
        y: SIZE / 2,
        reach: SIZE * 0.36,
        size: 1,
        main: RAINBOW[0],
        second: RAINBOW[5],
        rng,
        now: new Date(),
        words: "",
        add: (star) => sparks.add(star),
        many: (n) => n,
        tint: (colour) => colour,
    });
    for (let t = 0; t < (kind.previewAt ?? AT); t += STEP) sparks.update(STEP);
    const { canvas, ctx } = offscreen(SIZE, SIZE);
    sparks.draw(ctx, palette, kind.special ? 0.4 : 0.7); // writing needs thin lines to stay readable
    return canvas;
}

// A sparkler: a glowing bead with forking sparks all round it.
function sparkler(palette) {
    const rng = seeded(3);
    const sparks = smallSky(rng);
    for (let i = 0; i < 26; i++) {
        const angle = rng.next() * TAU;
        sparks.add({
            x: SIZE / 2,
            y: SIZE / 2,
            vx: Math.cos(angle) * 90,
            vy: Math.sin(angle) * 90,
            life: 0.12,
            drag: 6,
            size: 1.6,
            colour: C.gold,
            streak: 1.6,
            pop: "branch",
            popAt: 0.05,
            popSpeed: 70,
            branches: 2,
        });
    }
    for (let t = 0; t < 0.1; t += 1 / 60) sparks.update(1 / 60);
    const { canvas, ctx } = offscreen(SIZE, SIZE);
    sparks.draw(ctx, palette, 0.7);
    ctx.fillStyle = palette[C.orange];
    ctx.beginPath();
    ctx.arc(SIZE / 2, SIZE / 2, 3, 0, TAU);
    ctx.fill();
    return canvas;
}

// For "Mix": a little wheel of every colour.
function mixed(palette) {
    const { canvas, ctx } = offscreen(SIZE, SIZE);
    RAINBOW.forEach((colour, i) => {
        const angle = (i / RAINBOW.length) * TAU;
        ctx.fillStyle = palette[colour];
        ctx.beginPath();
        ctx.arc(SIZE / 2 + Math.cos(angle) * 12, SIZE / 2 + Math.sin(angle) * 12, 3.2, 0, TAU);
        ctx.fill();
    });
    return canvas;
}
