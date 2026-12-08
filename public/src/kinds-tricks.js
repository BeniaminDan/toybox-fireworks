import { TAU } from "./maths.js";
import { C } from "./colours.js";
import { ring, scaled, sphere } from "./shapes.js";
import { fling, randomly, spread } from "./burst.js";

// Stars that do something after the burst: split, crackle, glitter, swim, buzz or fall.
export const TRICKS = [
    {
        id: "crossette",
        name: "Crossette",
        burst: (s) =>
            spread(s, ring(Math.max(6, s.many(10)), 1, s.rng.next() * TAU), {
                colour: s.main,
                size: 3,
                trail: 22,
                trailLife: 0.4,
                pop: "split",
                popAt: s.rng.range(0.5, 0.6),
                popColour: s.second,
                popSpeed: s.reach * 1.4,
            }),
    },
    {
        id: "crackle",
        name: "Crackle",
        burst(s) {
            for (const [dx, dy] of sphere(s.many(56), s.rng)) {
                fling(s, dx, dy, {
                    colour: s.tint(C.gold),
                    size: 2,
                    trail: 12,
                    trailLife: 0.3,
                    pop: "crackle",
                    popAt: s.rng.range(0.8, 1.3),
                    popColour: s.tint(C.white),
                    popSpeed: s.reach * 0.6,
                });
            }
        },
    },
    {
        id: "strobe",
        name: "Glitter",
        burst: (s) =>
            spread(s, scaled(sphere(s.many(64), s.rng), 0.85), {
                colour: s.tint(C.white),
                drag: 3,
                life: 3,
                fall: 0.35,
                strobe: s.rng.range(9, 13),
            }),
    },
    {
        id: "fish",
        name: "Fish",
        burst: (s) =>
            spread(s, randomly(s, 26, 0.6, 1), {
                colour: s.main,
                life: 2.6,
                fall: 0.6,
                size: 2.2,
                wiggle: 5,
                trail: 26,
                trailLife: 0.5,
            }),
    },
    {
        id: "bees",
        name: "Bees",
        jp: "hachi",
        sound: "bees",
        burst(s) {
            for (const [dx, dy] of randomly(s, 34, 0.5, 1)) {
                fling(s, dx, dy, {
                    colour: s.tint(s.rng.chance(0.5) ? C.gold : C.white),
                    life: s.rng.range(1.4, 2),
                    fall: 0.3,
                    size: 1.6,
                    wiggle: 14,
                    spin: s.rng.range(-0.6, 0.6),
                    trail: 18,
                    trailLife: 0.25,
                });
            }
        },
    },
    {
        id: "spiral",
        name: "Spiral",
        burst(s) {
            const arms = 6;
            const turn = s.rng.next() * TAU;
            const along = Math.max(3, s.many(5));
            for (let i = 0; i < arms; i++) {
                for (let k = 1; k <= along; k++) {
                    const angle = turn + (i / arms) * TAU;
                    fling(s, Math.cos(angle) * (k / along), Math.sin(angle) * (k / along), {
                        colour: i % 2 ? s.main : s.second,
                        spin: 0.35,
                        fall: 0.5,
                        trail: 14,
                        trailLife: 0.4,
                    });
                }
            }
        },
    },
    {
        id: "waterfall",
        name: "Waterfall",
        burst(s) {
            const count = s.many(28);
            for (let i = 0; i < count; i++) {
                const across = (i / (count - 1)) * 2 - 1;
                fling(s, across * 0.9, -0.15, {
                    colour: s.tint(i % 3 ? C.gold : C.white),
                    drag: 1.5,
                    life: 4,
                    fall: 2.2,
                    size: 2,
                    trail: 40,
                    trailLife: 1.4,
                });
            }
        },
    },
    {
        // Not a shell: the little hand-held sparkler of a summer evening. Hold to light it.
        id: "sparkler",
        name: "Sparkler",
        jp: "senkō hanabi",
        tool: true,
    },
];
