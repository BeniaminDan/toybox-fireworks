import { C } from "./colours.js";

const LASTS = 3; // seconds
const RATE = 110; // sparks a second

// Sparks pouring up from the ground, for a few seconds.
export class Fountains {
    constructor(sparks, rng) {
        this.sparks = sparks;
        this.rng = rng;
        this.list = [];
    }

    start(x, y, colour, height) {
        this.list.push({ x, y, colour, height, age: 0, debt: 0 });
    }

    update(dt) {
        const { rng } = this;
        this.list = this.list.filter((fountain) => {
            fountain.age += dt;
            // Strongest in the middle of its life, like a real one.
            const strength = Math.sin((fountain.age / LASTS) * Math.PI);
            fountain.debt += RATE * dt;
            while (fountain.debt >= 1) {
                fountain.debt--;
                const speed = fountain.height * rng.range(0.55, 0.8) * (0.5 + strength * 0.5) * 2.4;
                this.sparks.add({
                    x: fountain.x + rng.range(-2, 2),
                    y: fountain.y,
                    vx: speed * rng.range(-0.16, 0.16),
                    vy: -speed,
                    life: rng.range(0.9, 1.4),
                    drag: 1.6,
                    fall: 1.3,
                    size: 1.8,
                    colour: rng.chance(0.65) ? fountain.colour : C.white,
                });
            }
            return fountain.age < LASTS;
        });
    }
}
