import { TAU, clamp, lerp } from "./maths.js";
import { C } from "./colours.js";

// Shells on their way up. Each rises from the ground, slowing as it goes like a real one,
// leaving a thin trail of sparks, and calls `onBurst` when it reaches its spot.
export class Rockets {
    constructor(sparks, rng) {
        this.sparks = sparks;
        this.rng = rng;
        this.list = [];
    }

    // `shell` holds where it bursts (x, y) and anything the burst needs; it goes up from
    // `ground`, below the burst or at `fromX`. Returns how many seconds it takes to get there.
    launch(shell, ground, height, fromX = null) {
        const rise = ground - shell.y;
        const time = clamp(0.55 + rise / (height * 1.25), 0.6, 1.5) * (shell.size > 1.6 ? 1.15 : 1);
        this.list.push({
            shell,
            fromX: fromX ?? shell.x + this.rng.range(-1, 1) * rise * 0.06,
            fromY: ground,
            x: shell.x,
            y: ground,
            age: 0,
            time,
            phase: this.rng.next() * TAU,
        });
        return time;
    }

    update(dt, onBurst) {
        this.list = this.list.filter((rocket) => {
            rocket.age += dt;
            const t = Math.min(1, rocket.age / rocket.time);
            const eased = 1 - (1 - t) ** 2.2;
            const sway = Math.sin(rocket.age * 11 + rocket.phase) * 1.5 * (1 - t);
            rocket.x = lerp(rocket.fromX, rocket.shell.x, eased) + sway;
            rocket.y = lerp(rocket.fromY, rocket.shell.y, eased);
            this.#trail(rocket, t);
            if (t < 1) return true;
            onBurst(rocket.shell);
            return false;
        });
    }

    #trail(rocket, t) {
        if (t > 0.97) return;
        this.sparks.add({
            x: rocket.x + this.rng.range(-0.8, 0.8),
            y: rocket.y + 2,
            vx: this.rng.range(-6, 6),
            vy: this.rng.range(10, 30),
            life: this.rng.range(0.25, 0.5),
            drag: 3,
            fall: 0.25,
            size: 1.4,
            colour: C.gold,
            streak: 0,
        });
    }

    draw(ctx, palette) {
        ctx.fillStyle = palette[C.white];
        for (const rocket of this.list) {
            ctx.beginPath();
            ctx.arc(rocket.x, rocket.y, 1.8, 0, TAU);
            ctx.fill();
        }
    }
}
