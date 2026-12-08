import { C } from "./colours.js";
import { ring } from "./shapes.js";
import { bethlehem, church, crown, cross, dove, ichthys } from "./shapes-faith.js";
import { spread } from "./burst.js";

// Christian pictures. Each has a verse (King James Version) that shows the first time you send one up.
const HOLD = { fall: 0.35, life: 2.4 }; // pictures hang a little longer than round shells

export const FAITH = [
    {
        id: "cross",
        name: "Cross",
        verse: ["God forbid that I should glory, save in the cross of our Lord Jesus Christ.", "Galatians 6:14"],
        burst(s) {
            spread(s, cross(s.many(70)).beam, { colour: s.tint(C.gold), ...HOLD, size: 2.8 });
            spread(s, ring(s.many(40), 1, 0), { colour: s.tint(C.white), ...HOLD, size: 1.4, strobe: 8 });
        },
    },
    {
        id: "dove",
        name: "Dove",
        verse: ["The Spirit of God descending like a dove.", "Matthew 3:16"],
        burst(s) {
            const { body, eye, branch } = dove(s.many(80));
            spread(s, [...body, ...eye], { colour: s.tint(C.white), ...HOLD });
            spread(s, branch, { colour: s.tint(C.lime), ...HOLD, size: 2 });
        },
    },
    {
        id: "ichthys",
        name: "Jesus fish",
        verse: ["Follow me, and I will make you fishers of men.", "Matthew 4:19"],
        burst: (s) => spread(s, ichthys(s.many(70)).fish, { colour: s.tint(s.main), ...HOLD }),
    },
    {
        id: "bethlehem",
        name: "Bethlehem star",
        verse: ["When they saw the star, they rejoiced with exceeding great joy.", "Matthew 2:10"],
        burst(s) {
            const { rays, heart } = bethlehem(s.many(70));
            spread(s, rays, { colour: s.tint(C.gold), ...HOLD, life: 3, strobe: 6 });
            spread(s, heart, { colour: s.tint(C.white), ...HOLD, life: 3, size: 3.4 });
        },
    },
    {
        id: "kings-crown",
        name: "King's crown",
        verse: ["KING OF KINGS, AND LORD OF LORDS.", "Revelation 19:16"],
        burst(s) {
            const { band, jewels } = crown(s.many(80));
            spread(s, band, { colour: s.tint(C.gold), ...HOLD });
            spread(s, jewels, { colour: s.tint(s.rng.chance(0.5) ? C.red : C.blue), ...HOLD, size: 3 });
        },
    },
    {
        id: "church",
        name: "Church",
        verse: ["Upon this rock I will build my church.", "Matthew 16:18"],
        burst(s) {
            const { walls, window: rose, cross: top } = church(s.many(80));
            spread(s, walls, { colour: s.tint(s.main), ...HOLD });
            spread(s, rose, { colour: s.tint(C.gold), ...HOLD, size: 2 });
            spread(s, top, { colour: s.tint(C.gold), ...HOLD });
        },
    },
];
