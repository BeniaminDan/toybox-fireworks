import { C } from "./colours.js";
import { butterfly, cat, flower, heart, ring, scaled, smiley, sphere, star, tilted } from "./shapes.js";
import { spread } from "./burst.js";

// Shells that draw a picture or a ring in the sky.
export const PICTURES = [
    {
        id: "ring",
        name: "Ring",
        burst: (s) => spread(s, ring(s.many(54), s.rng.range(0.3, 1), s.rng.range(-0.6, 0.6)), { colour: s.main }),
    },
    {
        id: "saturn",
        name: "Saturn",
        burst(s) {
            spread(s, scaled(sphere(s.many(34), s.rng), 0.5), { colour: s.main });
            spread(s, ring(s.many(48), s.rng.range(0.22, 0.35), s.rng.range(-0.5, 0.5)), { colour: s.second });
        },
    },
    {
        id: "heart",
        name: "Heart",
        jp: "katamono",
        burst: (s) =>
            spread(s, tilted(heart(s.many(56)), s.rng), {
                colour: s.tint(s.rng.chance(0.5) ? C.pink : C.red),
                fall: 0.5,
            }),
    },
    {
        id: "star",
        name: "Star",
        jp: "katamono",
        burst: (s) => spread(s, tilted(star(s.many(60)), s.rng), { colour: s.tint(C.gold), fall: 0.5 }),
    },
    {
        id: "smiley",
        name: "Smiley",
        jp: "katamono",
        burst: (s) => spread(s, tilted(smiley(s.many(66)), s.rng), { colour: s.tint(C.gold), fall: 0.5 }),
    },
    {
        id: "cat",
        name: "Cat",
        jp: "katamono",
        burst: (s) => spread(s, tilted(cat(s.many(80)), s.rng), { colour: s.main, fall: 0.5 }),
    },
    {
        id: "butterfly",
        name: "Butterfly",
        jp: "katamono",
        burst: (s) => spread(s, tilted(butterfly(s.many(90)), s.rng), { colour: s.main, fall: 0.5 }),
    },
    {
        id: "flower",
        name: "Flower",
        burst(s) {
            const points = tilted(flower(s.many(72)), s.rng);
            spread(s, points, { colour: s.main, fall: 0.6 });
            spread(s, scaled(ring(8, 1, 0), 0.12), { colour: s.tint(C.gold), fall: 0.6 });
        },
    },
];
