import { TAU } from "./maths.js";

const DRAG = 2.2; // the usual drag; a star with it travels `reach` before it stops

// Sends one star from the shell's middle towards (dx, dy) times its reach.
export function fling(shell, dx, dy, extra = {}) {
    const drag = extra.drag ?? DRAG;
    const speed = shell.reach * drag * shell.rng.range(0.95, 1.05);
    shell.add({
        x: shell.x,
        y: shell.y,
        vx: dx * speed,
        vy: dy * speed,
        drag,
        phase: shell.rng.next() * TAU,
        ...extra,
    });
}

export const spread = (shell, points, extra) => points.forEach(([dx, dy]) => fling(shell, dx, dy, extra));

// Spots scattered at random between `near` and `far` times the reach.
export const randomly = (shell, count, near, far) =>
    Array.from({ length: shell.many(count) }, () => {
        const angle = shell.rng.next() * TAU;
        const at = shell.rng.range(near, far);
        return [Math.cos(angle) * at, Math.sin(angle) * at];
    });
