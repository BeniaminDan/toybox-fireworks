import { TAU, rotate } from "./maths.js";

// Where a shell's stars head, as points up to 1 away from its middle.

const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // spreads points evenly round a sphere

// A ball seen from the front. Points near the edge crowd together, which is what makes
// a real shell look round.
export function sphere(count, rng) {
    const turn = rng.next() * TAU;
    return Array.from({ length: count }, (_, i) => {
        const z = 1 - (2 * i + 1) / count;
        const across = Math.sqrt(1 - z * z);
        const angle = i * GOLDEN + turn;
        return [Math.cos(angle) * across, Math.sin(angle) * across];
    });
}

// A circle tipped away from us by `tilt` (1 faces us, 0 is edge on) and turned by `turn`.
export function ring(count, tilt, turn) {
    return Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * TAU;
        return rotate(Math.cos(angle), Math.sin(angle) * tilt, turn);
    });
}

// Evenly spread points along a curve; `curve(t)` for t from 0 to 1 gives [x, y].
function spaced(count, curve) {
    const fine = Array.from({ length: count * 8 + 1 }, (_, i) => curve(i / (count * 8)));
    const lengths = [0];
    for (let i = 1; i < fine.length; i++) {
        const [ax, ay] = fine[i - 1];
        const [bx, by] = fine[i];
        lengths.push(lengths[i - 1] + Math.hypot(bx - ax, by - ay));
    }
    const total = lengths[lengths.length - 1];
    const points = [];
    let j = 0;
    for (let i = 0; i < count; i++) {
        const goal = (i / count) * total;
        while (lengths[j + 1] < goal) j++;
        points.push(fine[j]);
    }
    return points;
}

const outline = (count, curve) => fit(spaced(count, curve));

// Scales points so the farthest is 1 away.
export function fit(points) {
    const biggest = Math.max(...points.map(([x, y]) => Math.hypot(x, y)));
    return points.map(([x, y]) => [x / biggest, y / biggest]);
}

export const scaled = (points, by) => points.map(([x, y]) => [x * by, y * by]);

// Evenly spread points along straight lines through `corners`, back to the start if `closed`.
export function polyline(count, corners, closed = true) {
    const ends = closed ? [...corners, corners[0]] : corners;
    const curve = (t) => {
        const along = t * (ends.length - 1);
        const k = Math.min(Math.floor(along), ends.length - 2);
        const blend = along - k;
        const [ax, ay] = ends[k];
        const [bx, by] = ends[k + 1];
        return [ax + (bx - ax) * blend, ay + (by - ay) * blend];
    };
    return spaced(count, curve);
}

// Points from one spot to another.
export const line = (count, [ax, ay], [bx, by]) =>
    Array.from({ length: count }, (_, i) => [ax + ((bx - ax) * i) / (count - 1), ay + ((by - ay) * i) / (count - 1)]);

// Shaped shells burst at any angle, so they're often seen a little from the side.
export function tilted(points, rng) {
    const turn = rng.range(-0.35, 0.35);
    const squash = rng.chance(0.6) ? 1 : rng.range(0.6, 0.95);
    return points.map(([x, y]) => rotate(x * squash, y, turn));
}

const HEART = (t) => {
    const a = t * TAU;
    return [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
};

const STAR = (t) => {
    const corners = 10;
    const along = t * corners;
    const k = Math.floor(along) % corners;
    const blend = along - Math.floor(along);
    const corner = (n) => {
        const radius = n % 2 ? 0.42 : 1;
        const angle = (n / corners) * TAU - Math.PI / 2;
        return [Math.cos(angle) * radius, Math.sin(angle) * radius];
    };
    const [ax, ay] = corner(k);
    const [bx, by] = corner(k + 1);
    return [ax + (bx - ax) * blend, ay + (by - ay) * blend];
};

const FLOWER = (t) => {
    const a = t * TAU;
    const radius = 0.3 + 0.7 * Math.abs(Math.cos(3 * a));
    return [Math.cos(a) * radius, Math.sin(a) * radius];
};

// The butterfly curve, wings up.
const BUTTERFLY = (t) => {
    const a = t * TAU * 6;
    const r = Math.exp(Math.cos(a)) - 2 * Math.cos(4 * a) - Math.sin(a / 12) ** 5;
    return [Math.sin(a) * r, -Math.cos(a) * r];
};

export const heart = (count) => outline(count, HEART);
export const star = (count) => outline(count, STAR);
export const flower = (count) => outline(count, FLOWER);
export const butterfly = (count) => outline(count, BUTTERFLY);

export function smiley(count) {
    const face = ring(Math.round(count * 0.6), 1, 0);
    const eyes = [
        [-0.35, -0.3],
        [0.35, -0.3],
    ].flatMap(([x, y]) => scaled(ring(5, 1, 0), 0.07).map(([dx, dy]) => [x + dx, y + dy]));
    const along = Math.max(3, Math.round(count * 0.2));
    const smile = Array.from({ length: along }, (_, i) => {
        const angle = 0.25 * Math.PI + (i / (along - 1)) * 0.5 * Math.PI;
        return [Math.cos(angle) * 0.55, Math.sin(angle) * 0.55 - 0.05];
    });
    return [...face, ...eyes, ...smile];
}

// A cat's face: round head, two pointed ears, eyes, a nose and whiskers.
export function cat(count) {
    const each = Math.max(3, Math.round(count / 16));
    const head = ring(Math.round(count * 0.45), 1, 0)
        .map(([x, y]) => [x * 0.75, y * 0.68 + 0.12])
        .filter(([x, y]) => !(y < -0.35 && Math.abs(x) > 0.25 && Math.abs(x) < 0.7));
    const ear = (side) => [
        ...line(each, [0.68 * side, -0.25], [0.62 * side, -0.95]),
        ...line(each, [0.62 * side, -0.95], [0.25 * side, -0.52]),
    ];
    const eyes = [-0.3, 0.3].flatMap((x) => scaled(ring(4, 1, 0.4), 0.06).map(([dx, dy]) => [x + dx, 0.02 + dy]));
    const nose = scaled(ring(3, 1, 0), 0.04).map(([x, y]) => [x, y + 0.24]);
    const whiskers = [-1, 1].flatMap((side) => [
        ...line(each, [0.4 * side, 0.28], [0.98 * side, 0.18]),
        ...line(each, [0.4 * side, 0.36], [0.98 * side, 0.44]),
    ]);
    return fit([...head, ...ear(-1), ...ear(1), ...eyes, ...nose, ...whiskers]);
}
