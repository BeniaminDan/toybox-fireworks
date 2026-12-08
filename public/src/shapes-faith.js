import { TAU } from "./maths.js";
import { line, polyline, ring, scaled } from "./shapes.js";

// Christian pictures, each in a few parts so a kind can colour them apart. Like the other
// shapes, the farthest point of the whole picture is 1 away from the middle.
function fitParts(parts) {
    const biggest = Math.max(...Object.values(parts).flatMap((points) => points.map(([x, y]) => Math.hypot(x, y))));
    return Object.fromEntries(Object.entries(parts).map(([name, points]) => [name, scaled(points, 1 / biggest)]));
}

const moved = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);

export function cross(count) {
    const w = 0.11;
    const beam = polyline(count, [
        [-w, -1],
        [w, -1],
        [w, -0.5],
        [0.58, -0.5],
        [0.58, -0.28],
        [w, -0.28],
        [w, 1],
        [-w, 1],
        [-w, -0.28],
        [-0.58, -0.28],
        [-0.58, -0.5],
        [-w, -0.5],
    ]);
    return fitParts({ beam });
}

// A dove flying left with an olive branch in its beak.
export function dove(count) {
    const body = polyline(Math.round(count * 0.6), [
        [-1, -0.06],
        [-0.9, -0.22],
        [-0.74, -0.25],
        [-0.62, -0.13],
        [-0.2, -0.05],
        [0.3, -0.02],
        [0.68, -0.08],
        [1, -0.22],
        [1, 0.06],
        [0.94, 0.2],
        [0.6, 0.13],
        [0.2, 0.25],
        [-0.3, 0.22],
        [-0.6, 0.1],
        [-0.84, 0.02],
    ]);
    const wing = polyline(
        Math.round(count * 0.4),
        [
            [-0.42, -0.1],
            [-0.36, -0.55],
            [-0.15, -0.86],
            [0.2, -1],
            [0.12, -0.72],
            [0.34, -0.7],
            [0.2, -0.46],
            [0.42, -0.38],
            [0.16, -0.05],
        ],
        false,
    );
    const eye = [[-0.8, -0.14]];
    const stem = line(Math.max(4, Math.round(count / 12)), [-0.98, 0.04], [-0.86, 0.5]);
    const leaves = [0.16, 0.3, 0.44].flatMap((y, i) => {
        const side = i % 2 ? 1 : -1;
        return line(3, [-0.92 + 0.02 * i, y], [-0.92 + 0.02 * i + side * 0.14, y + 0.06]);
    });
    return fitParts({ body: [...body, ...wing], eye, branch: [...stem, ...leaves] });
}

// The fish sign early Christians drew: two arcs crossing into a tail.
export function ichthys(count) {
    const arc = (bend) =>
        Array.from({ length: Math.round(count / 2) }, (_, i) => {
            const t = i / (Math.round(count / 2) - 1);
            const x = (1 - t) ** 2 * -1 + 2 * (1 - t) * t * 0 + t ** 2 * 0.85;
            const y = 2 * (1 - t) * t * -0.95 * bend + t ** 2 * 0.4 * bend;
            return [x, y];
        });
    return fitParts({ fish: [...arc(1), ...arc(-1)] });
}

// The star over Bethlehem: four long rays and four short ones, the lowest ray reaching down.
export function bethlehem(count) {
    const reach = [0.45, 0.2, 1, 0.2, 0.45, 0.2, 0.5, 0.2]; // right, then clockwise
    const rays = reach.flatMap((length, k) => {
        const angle = (k / reach.length) * TAU;
        const along = Math.max(3, Math.round((count / 7) * length));
        return line(along, [0, 0], [Math.cos(angle) * length, Math.sin(angle) * length]).slice(1);
    });
    return fitParts({ rays: moved(rays, 0, -0.25), heart: moved(scaled(ring(8, 1, 0), 0.07), 0, -0.25) });
}

// A king's crown with five points and a jewel on each.
export function crown(count) {
    const tips = [-0.9, -0.45, 0, 0.45, 0.9].map((x, i) => [x, [-0.55, -0.72, -0.88, -0.72, -0.55][i]]);
    const valleys = [-0.67, -0.22, 0.22, 0.67].map((x) => [x, -0.05]);
    const top = tips.flatMap((tip, i) => (i < valleys.length ? [tip, valleys[i]] : [tip]));
    const band = polyline(count, [[-0.8, 0.55], [0.8, 0.55], [0.8, 0.25], ...top.reverse(), [-0.8, 0.25]]);
    const jewels = tips.flatMap(([x, y]) => moved(scaled(ring(4, 1, 0), 0.05), x, y - 0.08));
    const rim = line(Math.max(5, Math.round(count / 6)), [-0.8, 0.25], [0.8, 0.25]);
    return fitParts({ band: [...band, ...rim], jewels });
}

// A little church: walls, roof, a steeple with a cross, an arched door and a round window.
export function church(count) {
    const walls = polyline(count, [
        [-0.6, 0.95],
        [0.6, 0.95],
        [0.6, 0.2],
        [0.1, -0.22],
        [0.1, -0.5],
        [0, -0.76],
        [-0.1, -0.5],
        [-0.1, -0.22],
        [-0.6, 0.2],
    ]);
    const door = Array.from({ length: 9 }, (_, i) => {
        const angle = Math.PI + (i / 8) * Math.PI;
        return [Math.cos(angle) * 0.15, 0.68 + Math.sin(angle) * 0.15];
    });
    const sides = [...line(3, [-0.15, 0.95], [-0.15, 0.72]), ...line(3, [0.15, 0.95], [0.15, 0.72])];
    const rose = moved(scaled(ring(8, 1, 0), 0.1), 0, 0.22);
    const top = [...line(4, [0, -0.8], [0, -1]), [-0.08, -0.93], [0.08, -0.93]];
    return fitParts({ walls: [...walls, ...door, ...sides], window: rose, cross: top });
}
