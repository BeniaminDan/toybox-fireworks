import assert from "node:assert/strict";
import test from "node:test";
import { MIXABLE } from "../public/src/kinds.js";
import { isUsualMix, mixIds } from "../public/src/mix.js";

test("a chosen Mix keeps only ready-made kinds", () => {
    assert.deepEqual(mixIds(["heart", "cross", "words", "nope", "time"]).sort(), ["cross", "heart", "time"]);
});

test("nothing chosen or a broken save means the usual Mix", () => {
    for (const saved of [null, undefined, "heart", 7, {}, [], ["nope"]]) {
        assert.ok(isUsualMix(mixIds(saved)), String(saved));
    }
    assert.equal(mixIds(null).length, MIXABLE.length);
});
