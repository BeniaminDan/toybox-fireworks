import { circle } from "./canvas.js";

const MOST = 70;
const LASTS = 7; // seconds

// What's left after a burst: a few round puffs that spread and drift off with the breeze.
export class Smoke {
    constructor(rng) {
        this.rng = rng;
        this.list = [];
        this.breeze = 3; // px a second, sideways
    }

    add(x, y, radius) {
        const { rng } = this;
        for (let i = 0; i < 4; i++) {
            this.list.push({
                x: x + rng.range(-0.5, 0.5) * radius,
                y: y + rng.range(-0.4, 0.5) * radius,
                radius: radius * rng.range(0.25, 0.45),
                age: 0,
            });
        }
        if (this.list.length > MOST) this.list.splice(0, this.list.length - MOST);
    }

    update(dt) {
        this.list = this.list.filter((puff) => {
            puff.age += dt;
            puff.x += this.breeze * dt;
            puff.y += 3 * dt;
            puff.radius += 4 * dt;
            return puff.age < LASTS;
        });
    }

    draw(ctx, colour) {
        for (const puff of this.list) {
            const t = puff.age / LASTS;
            ctx.globalAlpha = 0.035 * Math.min(1, t * 8) * (1 - t);
            circle(ctx, puff.x, puff.y, puff.radius, colour);
        }
        ctx.globalAlpha = 1;
    }
}
