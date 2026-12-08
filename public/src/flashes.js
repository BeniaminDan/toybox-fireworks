import { circle } from "./canvas.js";

const LASTS = 0.5; // seconds

// The quick light from each burst: a soft round glow, and a faint wash over the sky.
export class Flashes {
    constructor() {
        this.list = [];
        this.wash = true;
    }

    add(x, y, radius, colour, strength = 1) {
        this.list.push({ x, y, radius, colour, strength, age: 0 });
    }

    update(dt) {
        this.list = this.list.filter((flash) => (flash.age += dt) < LASTS);
    }

    draw(ctx, palette, W, H) {
        for (const flash of this.list) {
            const fade = (1 - flash.age / LASTS) ** 2 * flash.strength;
            ctx.globalAlpha = 0.08 * fade;
            circle(ctx, flash.x, flash.y, flash.radius * (0.6 + flash.age), palette[flash.colour]);
            if (this.wash) {
                ctx.globalAlpha = 0.045 * fade;
                ctx.fillStyle = palette[flash.colour];
                ctx.fillRect(0, 0, W, H);
            }
        }
        ctx.globalAlpha = 1;
    }
}
