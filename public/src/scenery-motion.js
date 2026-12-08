// The parts of the scenery that move, drawn every frame over the painted scene.

// The lighthouse's beam sweeping round.
export function drawBeam(ctx, { x, y }, look, W, S, time) {
    const turn = Math.sin(time * 0.6);
    const reach = W * 0.7 * turn;
    ctx.globalAlpha = 0.09 * (0.4 + 0.6 * Math.abs(turn));
    ctx.fillStyle = look.window;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + reach, y - 26 * S);
    ctx.lineTo(x + reach, y + 22 * S);
    ctx.fill();
    ctx.globalAlpha = 1;
}

// The water shows the sky upside down, in thin wobbling strips.
export function drawReflection(ctx, sky, ground, W, H, time) {
    const r = sky.width / W;
    ctx.globalAlpha = 0.32;
    for (let y = ground + 2; y < H; y += 3) {
        const depth = y - ground;
        const from = ground - depth * 1.4;
        if (from < 0) break;
        const wobble = Math.sin(y * 0.35 + time * 2.2) * (1 + depth * 0.03);
        ctx.drawImage(sky, 0, from * r, W * r, 2 * r, wobble, y, W, 2);
    }
    ctx.globalAlpha = 1;
}
