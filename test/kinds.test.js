import { test } from "node:test";
import assert from "node:assert/strict";
import { KINDS, SHELLS, kindById } from "../public/src/kinds.js";
import { DESIGN, EFFECTS, SHAPES, designed } from "../public/src/design.js";
import { COLOURS } from "../public/src/colours.js";
import { seeded } from "../public/src/random.js";

function burst(kind, seed = 1, density = 1) {
    const stars = [];
    kind.burst({
        x: 0,
        y: 0,
        reach: 100,
        size: 1,
        main: 0,
        second: 5,
        rng: seeded(seed),
        now: new Date(2026, 11, 31, 23, 59, 50),
        words: "Hi Dan",
        add: (star) => stars.push(star),
        many: (n) => Math.max(3, Math.round(n * density)),
        tint: (colour) => colour,
    });
    return stars;
}

const everyDesign = SHAPES.flatMap((shape) =>
    EFFECTS.map((effect) => designed({ shape: shape.value, effect: effect.value, layers: 3, changes: 2 })),
);

test("every kind has its own id and a name", () => {
    const ids = KINDS.map((kind) => kind.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const kind of KINDS) assert.ok(kind.name.length > 1, kind.id);
});

test("there are plenty of kinds", () => {
    assert.ok(SHELLS.length >= 27);
});

test("every shell sends out a sensible number of stars, with real colours and speeds", () => {
    for (const kind of [...SHELLS, ...everyDesign]) {
        const stars = burst(kind);
        assert.ok(stars.length >= 10 && stars.length <= 260, `${kind.id}: ${stars.length} stars`);
        for (const star of stars) {
            assert.ok(Number.isInteger(star.colour) && star.colour >= 0 && star.colour < COLOURS.length, kind.id);
            assert.ok(Number.isFinite(star.vx) && Number.isFinite(star.vy), kind.id);
        }
    }
});

test("no star flies much past the shell's reach", () => {
    for (const kind of [...SHELLS, ...everyDesign]) {
        const most = kind.special ? 1.6 : 1.06; // writing is wider than a round burst, to stay readable
        for (const star of burst(kind)) {
            assert.ok(Math.hypot(star.vx, star.vy) / star.drag <= 100 * most, kind.id);
        }
    }
});

test("the sparks setting changes how many stars a shell has", () => {
    for (const kind of SHELLS) {
        assert.ok(burst(kind, 1, 2).length >= burst(kind, 1, 0.5).length, kind.id);
    }
    assert.ok(burst(kindById("peony"), 1, 2).length > burst(kindById("peony"), 1, 1).length);
});

test("the same seed gives the same burst", () => {
    for (const kind of SHELLS) assert.deepEqual(burst(kind, 9), burst(kind, 9));
});

test("more layers in your own design mean more stars", () => {
    const one = burst(designed({ ...DESIGN, layers: 1 })).length;
    const four = burst(designed({ ...DESIGN, layers: 4 })).length;
    assert.ok(four > one);
});

test("an unknown id falls back to the first kind", () => {
    assert.equal(kindById("nope"), KINDS[0]);
    assert.equal(kindById("heart").name, "Heart");
});
