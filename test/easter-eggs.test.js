import { test } from "node:test";
import assert from "node:assert/strict";
import { drewCross, easterSunday, feast, wordEgg } from "../public/src/easter-eggs.js";
import { kindById } from "../public/src/kinds.js";

const spots = (from, to, count = 5) =>
    Array.from({ length: count }, (_, i) => ({
        x: from[0] + ((to[0] - from[0]) * i) / (count - 1),
        y: from[1] + ((to[1] - from[1]) * i) / (count - 1),
    }));

test("Easter falls on the right Sunday", () => {
    assert.equal(easterSunday(2025).toDateString(), new Date(2025, 3, 20).toDateString());
    assert.equal(easterSunday(2026).toDateString(), new Date(2026, 3, 5).toDateString());
    assert.equal(easterSunday(2027).toDateString(), new Date(2027, 2, 28).toDateString());
});

test("Christmas and Easter end the Big show with something extra, other days don't", () => {
    assert.equal(feast(new Date(2026, 11, 25, 20)).kind, "bethlehem");
    assert.equal(feast(new Date(2026, 3, 5, 20)).words, "He is risen");
    assert.equal(feast(new Date(2026, 11, 8, 20)), null);
});

test("special words are found however they're typed, and point at real kinds", () => {
    assert.equal(wordEgg("  jesus ").kind, "cross");
    assert.equal(wordEgg("John 3:16").kind, "heart");
    assert.equal(wordEgg("Hello"), null);
    for (const text of ["Jesus", "Emmanuel", "Peace", "Amen", "Hallelujah", "King of kings", "He is risen", "Light"]) {
        const egg = wordEgg(text);
        assert.equal(kindById(egg.kind).id, egg.kind, text);
        assert.equal(egg.verse.length, 2, text);
    }
});

test("two lines make a cross only when one stands, one lies, and they meet", () => {
    const upright = spots([200, 100], [200, 400]);
    const flat = spots([100, 200], [300, 200]);
    assert.deepEqual(drewCross(upright, flat), { x: 200, y: 200 });
    assert.deepEqual(drewCross(flat, upright), { x: 200, y: 200 });
    assert.equal(drewCross(upright, spots([300, 200], [500, 200])), null); // don't meet
    assert.equal(drewCross(upright, spots([100, 100], [300, 400])), null); // slanted
    assert.equal(drewCross(upright, spots([100, 200], [300, 200], 2)), null); // too short
});
