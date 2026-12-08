import { offscreen } from "./canvas.js";
import { TAU } from "./maths.js";

// The still parts of a scene, painted once per size: the sky behind the fireworks and
// the land in front of them, which rockets rise from behind.
export function paintScenery(look, W, H, S, rng) {
    const ground = Math.round(H * look.ground);
    const back = offscreen(W, H);
    paintSky(back.ctx, look, W, H, ground, rng);

    const front = offscreen(W, H);
    const draw = { harbour: skyline, seaside, river, hills, snow, paper: skyline }[look.id];
    const { top, lamp = null } = draw(front.ctx, look, W, H, S, ground, rng);
    if (look.water) reflect(front, look, W, H, ground, top);
    return { back: back.canvas, front: front.canvas, top: Math.max(0, Math.floor(top)), ground, lamp };
}

// Water: what stands on the shore, upside down and dimmed, cut into ripples by thin lines.
function reflect({ canvas, ctx }, look, W, H, ground, top) {
    ctx.fillStyle = look.water;
    ctx.fillRect(0, ground, W, H - ground);
    const r = canvas.width / W;
    const tall = Math.min(ground - top, H - ground);
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.translate(0, ground * 2);
    ctx.scale(1, -1);
    ctx.drawImage(canvas, 0, (ground - tall) * r, W * r, tall * r, 0, ground - tall, W, tall);
    ctx.restore();
    ctx.fillStyle = look.water;
    for (let y = ground + 3; y < H; y += 4 + (y - ground) * 0.04) ctx.fillRect(0, y, W, 1.5);
}

function paintSky(ctx, look, W, H, ground, rng) {
    const fade = ctx.createLinearGradient(0, 0, 0, ground);
    fade.addColorStop(0, look.sky[0]);
    fade.addColorStop(1, look.sky[1]);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = look.ink;
    for (let i = 0; i < look.stars; i++) {
        ctx.globalAlpha = rng.range(0.15, 0.7);
        const size = rng.chance(0.1) ? 2 : 1.2;
        ctx.fillRect(rng.next() * W, rng.next() * ground * 0.85, size, size);
    }
    ctx.globalAlpha = 1;
}

// Flat blocks of town along the ground, with a few lit windows.
function skyline(ctx, look, W, H, S, ground, rng) {
    const blocks = [];
    for (let x = -rng.range(0, 20); x < W; ) {
        const width = rng.range(14, 44) * S;
        const middle = 1 - Math.abs(x / W - 0.5); // a little taller towards the middle
        const height = H * rng.range(0.025, 0.1) * (0.6 + middle);
        blocks.push({ x, width, height, mast: rng.chance(0.15), step: rng.chance(0.3) });
        x += width + (rng.chance(0.3) ? rng.range(2, 8) * S : 0);
    }

    ctx.fillStyle = look.land[0];
    for (const b of blocks) {
        ctx.fillRect(b.x, ground - b.height, b.width, b.height);
        if (b.step) ctx.fillRect(b.x + b.width * 0.25, ground - b.height - 8 * S, b.width * 0.5, 8 * S);
        if (b.mast) ctx.fillRect(b.x + b.width / 2 - 1, ground - b.height - 18 * S, 2, 18 * S);
    }

    if (look.window) {
        ctx.fillStyle = look.window;
        for (const b of blocks) {
            for (let y = ground - b.height + 6 * S; y < ground - 6 * S; y += 9 * S) {
                for (let x = b.x + 4 * S; x < b.x + b.width - 5 * S; x += 7 * S) {
                    if (!rng.chance(0.14)) continue;
                    ctx.globalAlpha = rng.range(0.45, 0.85);
                    ctx.fillRect(x, y, 2.2 * S, 3.2 * S);
                }
            }
        }
        ctx.globalAlpha = 1;
    }

    if (!look.water) {
        ctx.fillStyle = look.land[1] ?? look.land[0];
        ctx.fillRect(0, ground, W, H - ground);
    }
    return { top: Math.min(...blocks.map((b) => ground - b.height - (b.mast ? 18 * S : b.step ? 8 * S : 0))) };
}

// A soft line of hills: a few slow waves added together.
function ridge(W, base, height, rng) {
    const waves = Array.from({ length: 3 }, (_, i) => ({
        size: (height * rng.range(0.4, 1)) / (i + 1),
        stretch: rng.range(1, 2.4) * (i + 1),
        shift: rng.next() * TAU,
    }));
    return (x) =>
        base -
        waves.reduce((sum, w) => sum + w.size * (0.5 + 0.5 * Math.sin((x / W) * w.stretch * Math.PI + w.shift)), 0);
}

function fillRidge(ctx, W, H, line, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, line(x));
    ctx.lineTo(W, H);
    ctx.fill();
}

function hills(ctx, look, W, H, S, ground, rng) {
    const far = ridge(W, ground, H * 0.11, rng);
    const mid = ridge(W, ground + H * 0.04, H * 0.08, rng);
    const near = ridge(W, ground + H * 0.1, H * 0.06, rng);
    fillRidge(ctx, W, H, far, look.land[0]);
    fillRidge(ctx, W, H, mid, look.land[1]);

    // A little house with a lit window on the middle hill.
    const hx = W * rng.range(0.6, 0.8);
    const hy = mid(hx);
    ctx.fillStyle = look.land[2];
    ctx.fillRect(hx - 9 * S, hy - 10 * S, 18 * S, 14 * S);
    ctx.beginPath();
    ctx.moveTo(hx - 12 * S, hy - 9 * S);
    ctx.lineTo(hx, hy - 19 * S);
    ctx.lineTo(hx + 12 * S, hy - 9 * S);
    ctx.fill();
    ctx.fillStyle = look.window;
    ctx.fillRect(hx - 3 * S, hy - 6 * S, 5 * S, 5 * S);

    fillRidge(ctx, W, H, near, look.land[2]);
    // Round trees along the nearest hill.
    for (let x = rng.range(10, 60) * S; x < W; x += rng.range(28, 110) * S) {
        const y = near(x);
        const r = rng.range(7, 13) * S;
        ctx.fillRect(x - 1.2 * S, y - r, 2.4 * S, r + 4);
        ctx.beginPath();
        ctx.arc(x, y - r * 1.4, r, 0, TAU);
        ctx.fill();
    }
    let top = ground;
    for (let x = 0; x <= W; x += 8) top = Math.min(top, far(x));
    return { top };
}

function snow(ctx, look, W, H, S, ground, rng) {
    const far = ridge(W, ground, H * 0.1, rng);
    const near = ridge(W, ground + H * 0.08, H * 0.05, rng);
    fillRidge(ctx, W, H, far, look.land[0]);

    // Pines on the far hill, as stacked triangles.
    ctx.fillStyle = look.land[2];
    for (let x = rng.range(0, 60) * S; x < W; x += rng.range(40, 140) * S) {
        const y = far(x) + 4 * S;
        const tall = rng.range(26, 44) * S;
        for (let k = 0; k < 3; k++) {
            const width = tall * (0.6 - k * 0.14);
            ctx.beginPath();
            ctx.moveTo(x - width / 2, y - (tall * k) / 3.2);
            ctx.lineTo(x, y - tall * (0.45 + k * 0.3));
            ctx.lineTo(x + width / 2, y - (tall * k) / 3.2);
            ctx.fill();
        }
    }

    fillRidge(ctx, W, H, near, look.land[1]);
    // A few small houses with snowy roofs and warm windows.
    const houses = Math.max(2, Math.round(W / (260 * S)));
    for (let i = 0; i < houses; i++) {
        const x = ((i + rng.range(0.2, 0.8)) / houses) * W;
        const y = near(x) + 4 * S;
        const w = rng.range(18, 26) * S;
        const h = rng.range(12, 18) * S;
        ctx.fillStyle = look.land[2];
        ctx.fillRect(x - w / 2, y - h, w, h);
        ctx.fillStyle = look.land[1];
        ctx.beginPath();
        ctx.moveTo(x - w * 0.62, y - h);
        ctx.lineTo(x, y - h - w * 0.45);
        ctx.lineTo(x + w * 0.62, y - h);
        ctx.fill();
        ctx.fillStyle = look.window;
        ctx.fillRect(x - w * 0.25, y - h * 0.65, 4 * S, 4 * S);
        ctx.fillRect(x + w * 0.1, y - h * 0.65, 4 * S, 4 * S);
    }
    let top = ground;
    for (let x = 0; x <= W; x += 8) top = Math.min(top, far(x) - 30 * S);
    return { top };
}

// A headland with a lighthouse on one side, a few houses on a hill on the other, and the sea.
function seaside(ctx, look, W, H, S, ground, rng) {
    const [land, tower, stripe] = look.land;
    const right = rng.chance(0.5);
    const at = (share) => (right ? W * share : W * (1 - share));

    // The headland, sloping down to the water.
    const cliff = H * 0.11;
    ctx.fillStyle = land;
    ctx.beginPath();
    ctx.moveTo(at(1.02), ground);
    ctx.lineTo(at(1.02), ground - cliff);
    ctx.lineTo(at(0.8), ground - cliff * 0.92);
    ctx.quadraticCurveTo(at(0.72), ground - cliff * 0.6, at(0.64), ground);
    ctx.fill();

    // The lighthouse: a tapering white tower with red bands.
    const lx = at(0.86);
    const base = ground - cliff * 0.95;
    const tall = Math.max(46 * S, H * 0.12);
    const bottom = 9 * S;
    const topWidth = 6 * S;
    ctx.fillStyle = tower;
    ctx.beginPath();
    ctx.moveTo(lx - bottom, base);
    ctx.lineTo(lx - topWidth, base - tall);
    ctx.lineTo(lx + topWidth, base - tall);
    ctx.lineTo(lx + bottom, base);
    ctx.fill();
    ctx.fillStyle = stripe;
    for (const share of [0.25, 0.6]) {
        const y = base - tall * share;
        const half = bottom - (bottom - topWidth) * share;
        ctx.fillRect(lx - half, y - 5 * S, half * 2, 6 * S);
    }
    const lampY = base - tall - 6 * S;
    ctx.fillStyle = land;
    ctx.fillRect(lx - 7 * S, base - tall - 2 * S, 14 * S, 3 * S);
    ctx.beginPath();
    ctx.moveTo(lx - 6 * S, lampY - 4 * S);
    ctx.lineTo(lx, lampY - 11 * S);
    ctx.lineTo(lx + 6 * S, lampY - 4 * S);
    ctx.fill();
    ctx.fillStyle = look.window;
    ctx.fillRect(lx - 4 * S, lampY - 4 * S, 8 * S, 6 * S);

    // A small town on the far side, climbing a gentle hill.
    const hill = (x) => ground - H * 0.06 * Math.max(0, 1 - Math.abs(x - at(0.12)) / (W * 0.3));
    ctx.fillStyle = land;
    ctx.beginPath();
    ctx.moveTo(0, ground);
    for (let x = 0; x <= W; x += 8) ctx.lineTo(x, hill(x));
    ctx.lineTo(W, ground);
    ctx.fill();
    for (let i = 0; i < 9; i++) {
        const x = at(rng.range(0.0, 0.42));
        const y = hill(x) + 2;
        const w = rng.range(10, 20) * S;
        const h = rng.range(8, 14) * S;
        ctx.fillStyle = land;
        ctx.fillRect(x - w / 2, y - h, w, h);
        ctx.beginPath();
        ctx.moveTo(x - w * 0.6, y - h);
        ctx.lineTo(x, y - h - w * 0.4);
        ctx.lineTo(x + w * 0.6, y - h);
        ctx.fill();
        if (rng.chance(0.7)) {
            ctx.fillStyle = look.window;
            ctx.fillRect(x - 1.5 * S, y - h * 0.65, 3 * S, 3.5 * S);
        }
    }
    return { top: lampY - 12 * S, lamp: { x: lx, y: lampY - 1 * S } };
}

// A river with an arched bridge across it, paper lanterns along its rail, and a low town behind.
function river(ctx, look, W, H, S, ground, rng) {
    const [far, near] = look.land;
    ctx.fillStyle = far;
    for (let x = -rng.range(0, 20); x < W; ) {
        const width = rng.range(20, 60) * S;
        const height = H * rng.range(0.02, 0.06);
        ctx.fillRect(x, ground - height, width, height);
        x += width;
    }

    // The bridge: a gently arched deck on legs, with a rail on top.
    const deck = ground - H * 0.09;
    const span = (x) => deck - Math.sin((x / W) * Math.PI) * H * 0.025;
    const legs = Math.max(3, Math.round(W / (220 * S)));
    const gap = W / legs;
    const underside = (x) => {
        const along = (x % gap) / gap;
        return span(x) + 8 * S + H * 0.025 * (1 - Math.sin(along * Math.PI));
    };
    ctx.fillStyle = near;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 6) ctx.lineTo(x, span(x));
    for (let x = W; x >= 0; x -= 6) ctx.lineTo(x, underside(x));
    ctx.fill();
    for (let i = 0; i <= legs; i++)
        ctx.fillRect(i * gap - 5 * S, underside(i * gap) - 2, 10 * S, ground - underside(i * gap) + 2);
    for (let x = 6 * S; x < W; x += 22 * S) ctx.fillRect(x, span(x) - 9 * S, 2 * S, 9 * S);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 8) ctx.lineTo(x, span(x) - 9 * S);
    ctx.lineWidth = 2 * S;
    ctx.strokeStyle = near;
    ctx.stroke();

    // Lanterns hanging from the rail.
    for (let x = 20 * S; x < W; x += 46 * S) {
        const y = span(x) + 1 * S;
        ctx.fillStyle = look.window;
        ctx.globalAlpha = 0.12;
        ctx.beginPath();
        ctx.arc(x, y, 8 * S, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = look.lantern;
        ctx.beginPath();
        ctx.ellipse(x, y, 2.6 * S, 3.4 * S, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    let top = ground;
    for (let x = 0; x <= W; x += 8) top = Math.min(top, span(x) - 12 * S);
    return { top };
}
