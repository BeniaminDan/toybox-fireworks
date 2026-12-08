import { C } from "./colours.js";
import { spread } from "./burst.js";
import { butterfly, flower, heart, ring, scaled, sphere, star, tilted } from "./shapes.js";
import { stepColour } from "./sparks.js";

// Your own firework, put together from a shape, layers inside it, an effect and colour changes.
export const SHAPES = [
    { value: "ball", label: "Ball", points: (s, n) => sphere(n, s.rng) },
    { value: "ring", label: "Ring", points: (s, n) => ring(n, s.rng.range(0.35, 1), s.rng.range(-0.6, 0.6)) },
    { value: "heart", label: "Heart", points: (s, n) => tilted(heart(n), s.rng) },
    { value: "star", label: "Star", points: (s, n) => tilted(star(n), s.rng) },
    { value: "flower", label: "Flower", points: (s, n) => tilted(flower(n), s.rng) },
    { value: "butterfly", label: "Butterfly", points: (s, n) => tilted(butterfly(n), s.rng) },
];

export const EFFECTS = [
    { value: "plain", label: "Fade", star: () => ({}) },
    { value: "trails", label: "Trails", star: () => ({ size: 2, trail: 26, trailLife: 0.45 }) },
    {
        value: "glitter",
        label: "Twinkle",
        star: (s) => ({ drag: 3, life: 2.8, fall: 0.4, strobe: s.rng.range(9, 13) }),
    },
    {
        value: "crackle",
        label: "Crackle",
        star: (s) => ({
            pop: "crackle",
            popAt: s.rng.range(0.8, 1.2),
            popColour: s.tint(C.white),
            popSpeed: s.reach * 0.6,
        }),
    },
    {
        value: "droop",
        label: "Droop",
        star: () => ({ drag: 3.2, life: 3.4, fall: 1.4, size: 1.8, trail: 26, trailLife: 1.1 }),
    },
];

export const LAYERS = [
    { value: 1, label: "None" },
    { value: 2, label: "One" },
    { value: 3, label: "Two" },
    { value: 4, label: "Three" },
];

export const CHANGES = [
    { value: 0, label: "None" },
    { value: 1, label: "Once" },
    { value: 2, label: "Twice" },
    { value: 3, label: "Three times" },
];

export const DESIGN = { shape: "ball", layers: 2, effect: "plain", changes: 1 };

const STARS = { ball: 80, ring: 54, heart: 56, star: 60, flower: 72, butterfly: 90 };

export function designed(design = DESIGN) {
    const { shape, layers, effect, changes } = { ...DESIGN, ...design };
    const shapeOf = SHAPES.find((s) => s.value === shape) ?? SHAPES[0];
    const effectOf = EFFECTS.find((e) => e.value === effect) ?? EFFECTS[0];
    return {
        id: "yours",
        name: "Yours",
        burst(s) {
            const base = shapeOf.points(s, s.many(STARS[shapeOf.value]));
            for (let layer = 0; layer < layers; layer++) {
                const far = 1 - layer * (0.7 / Math.max(1, layers));
                const colour = layer === 0 ? s.main : layer % 2 ? s.second : s.tint(C.gold);
                const every = Math.max(1, Math.round(1 / far));
                const points = scaled(
                    base.filter((_, i) => i % every === 0),
                    far,
                );
                const look = effectOf.star(s);
                const changing =
                    changes && !look.pop
                        ? { pop: "change", popAt: 0.55, popColour: stepColour(colour, 3), changes, changeGap: 0.42 }
                        : {};
                spread(s, points, { colour, fall: shape === "ball" ? 1 : 0.5, ...look, ...changing });
            }
        },
    };
}
