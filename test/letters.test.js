import { test } from "node:test";
import assert from "node:assert/strict";
import { LETTERS, MOST_LETTERS, cleanWords, writing } from "../public/src/letters.js";
import { greeting, newYear } from "../public/src/kinds-words.js";

test("typed words are cleaned to what the font can write", () => {
    assert.equal(cleanWords("  Ștefan & Ana!! "), "STEFAN ANA!!");
    assert.equal(cleanWords("i ❤️ you"), "I ♥ YOU");
    assert.equal(cleanWords(42), "42");
    assert.equal(cleanWords(null), "");
    assert.equal(cleanWords("x".repeat(40)).length, MOST_LETTERS);
});

test("every sign can be written", () => {
    for (const sign of LETTERS) assert.ok(sign === " " || writing(sign).length > 0, sign);
});

test("writing stays inside its box, centred", () => {
    for (const text of ["12:45", "Good afternoon", "Happy new year", "2027", "I", "W".repeat(MOST_LETTERS)]) {
        const points = writing(text);
        const xs = points.map(([x]) => x);
        const ys = points.map(([, y]) => y);
        assert.ok(Math.max(...xs.map(Math.abs)) <= 1.3 + 1e-9, text);
        assert.ok(Math.max(...ys.map(Math.abs)) <= 0.8 + 1e-9, text);
        assert.ok(Math.abs(Math.max(...xs) + Math.min(...xs)) < 0.2, text);
    }
    assert.deepEqual(writing("   "), []);
});

test("the year to celebrate and the greeting follow the clock", () => {
    assert.equal(newYear(new Date(2026, 11, 8)), 2027);
    assert.equal(newYear(new Date(2027, 0, 1)), 2027);
    assert.equal(greeting(new Date(2026, 11, 8, 8)), "Good morning");
    assert.equal(greeting(new Date(2026, 11, 8, 15)), "Good afternoon");
    assert.equal(greeting(new Date(2026, 11, 8, 20)), "Good evening");
    assert.equal(greeting(new Date(2026, 11, 8, 2)), "Good night");
});
