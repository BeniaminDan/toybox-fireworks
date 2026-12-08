import { TAU } from "./maths.js";
import { C, RAINBOW } from "./colours.js";
import { stepColour } from "./sparks.js";
import { ring, scaled, sphere } from "./shapes.js";
import { fling, spread } from "./burst.js";

// Round bursts: peonies, willows, crowns and the big Japanese layered shells.
export const ROUND = [
    {
        id: "peony",
        name: "Peony",
        jp: "botan",
        burst: (s) => spread(s, sphere(s.many(84), s.rng), { colour: s.main }),
    },
    {
        id: "chrysanthemum",
        name: "Trails",
        jp: "kiku",
        burst: (s) => spread(s, sphere(s.many(64), s.rng), { colour: s.main, size: 2, trail: 28, trailLife: 0.45 }),
    },
    {
        // Rings inside rings, each changing colour: what Japanese makers are proudest of.
        id: "layers",
        name: "Layers",
        jp: "yaezaki",
        burst(s) {
            const layers = [
                [1, s.main, 84],
                [0.64, s.second, 56],
                [0.34, s.tint(C.gold), 30],
            ];
            for (const [far, colour, count] of layers) {
                spread(s, scaled(sphere(s.many(count), s.rng), far), {
                    colour,
                    pop: "change",
                    popAt: s.rng.range(0.65, 0.72),
                    popColour: stepColour(colour, 3),
                    fall: 0.8,
                });
            }
        },
    },
    {
        // Changes colour three times, and the lower stars burn out first.
        id: "stages",
        name: "Stages",
        jp: "jikansa",
        burst(s) {
            for (const [dx, dy] of sphere(s.many(90), s.rng)) {
                fling(s, dx, dy, {
                    colour: s.main,
                    life: 2.1 - dy * 0.7,
                    fall: 0.6,
                    pop: "change",
                    popAt: 0.55,
                    popColour: stepColour(s.main, 2),
                    changes: 3,
                    changeGap: 0.42,
                    changeStep: 2,
                });
            }
        },
    },
    {
        id: "two-tone",
        name: "Two-tone",
        burst(s) {
            spread(s, scaled(sphere(s.many(30), s.rng), 0.45), { colour: s.second });
            spread(s, sphere(s.many(72), s.rng), { colour: s.main });
        },
    },
    {
        id: "colour-change",
        name: "Chameleon",
        burst: (s) =>
            spread(s, sphere(s.many(72), s.rng), {
                colour: s.main,
                pop: "change",
                popAt: s.rng.range(0.7, 0.8),
                popColour: s.second,
            }),
    },
    {
        id: "rainbow",
        name: "Rainbow",
        burst(s) {
            for (const [dx, dy] of sphere(s.many(96), s.rng)) {
                const share = (Math.atan2(dy, dx) + Math.PI) / TAU;
                fling(s, dx, dy, { colour: RAINBOW[Math.floor(share * RAINBOW.length) % RAINBOW.length] });
            }
        },
    },
    {
        id: "willow",
        name: "Willow",
        jp: "yanagi",
        burst: (s) =>
            spread(s, scaled(sphere(s.many(46), s.rng), 0.85), {
                colour: s.tint(C.gold),
                drag: 3.4,
                life: 3.6,
                fall: 1.5,
                size: 1.8,
                trail: 30,
                trailLife: 1.3,
            }),
    },
    {
        id: "crown",
        name: "Crown",
        jp: "kamuro",
        burst: (s) =>
            spread(s, sphere(s.many(60), s.rng), {
                colour: s.tint(C.gold),
                drag: 2.6,
                life: 3.2,
                fall: 1.1,
                size: 1.6,
                strobe: 6,
                trail: 34,
                trailColour: s.tint(C.white),
                trailLife: 0.8,
            }),
    },
    {
        id: "palm",
        name: "Palm",
        burst(s) {
            const arms = s.rng.int(7, 9);
            const turn = s.rng.next() * TAU;
            for (let i = 0; i < arms; i++) {
                const angle = turn + (i / arms) * TAU + s.rng.range(-0.15, 0.15);
                fling(s, Math.cos(angle), Math.sin(angle), {
                    colour: s.main,
                    size: 4,
                    life: 2.4,
                    fall: 1.2,
                    trail: 50,
                    trailColour: s.tint(C.gold),
                    trailLife: 0.8,
                });
            }
            spread(s, scaled(sphere(12, s.rng), 0.25), { colour: s.tint(C.white), life: 0.8 });
        },
    },
    {
        // Lots of little shells in one: a field of small flowers a moment after the burst.
        id: "thousand",
        name: "Thousand flowers",
        jp: "senrin",
        sound: "pops",
        burst(s) {
            const colours = [s.main, s.second, s.tint(C.gold)];
            for (const [dx, dy] of sphere(s.many(24), s.rng)) {
                fling(s, dx * 0.9, dy * 0.9, {
                    colour: s.tint(C.gold),
                    size: 1.6,
                    trail: 10,
                    trailLife: 0.3,
                    fall: 0.5,
                    pop: "bloom",
                    popAt: s.rng.range(0.7, 1.15),
                    popColour: s.rng.pick(colours),
                    popSpeed: s.reach * 0.22 * 3,
                });
            }
        },
    },
    {
        // Eight smaller shells thrown out from the middle, each opening in a contrasting colour.
        id: "eight-way",
        name: "Eight-way",
        jp: "happō-zaki",
        sound: "pops",
        burst(s) {
            spread(s, scaled(sphere(s.many(24), s.rng), 0.3), { colour: s.tint(C.white), life: 1.2 });
            for (const [i, [dx, dy]] of ring(8, 1, s.rng.next() * TAU).entries()) {
                fling(s, dx * 0.75, dy * 0.75, {
                    colour: s.tint(C.gold),
                    size: 2.4,
                    trail: 22,
                    trailLife: 0.35,
                    pop: "bloom",
                    popAt: 0.5,
                    popColour: i % 2 ? s.main : s.second,
                    popSpeed: s.reach * 0.3 * 3,
                });
            }
        },
    },
];
