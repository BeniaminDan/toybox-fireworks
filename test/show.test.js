import { test } from "node:test";
import assert from "node:assert/strict";
import { Show, bigShow } from "../public/src/show.js";
import { KINDS } from "../public/src/kinds.js";
import { seeded } from "../public/src/random.js";

test("the big show only uses real kinds, inside the sky, in time order", () => {
    const cues = bigShow(seeded(4));
    const ids = new Set(KINDS.map((kind) => kind.id));
    cues.forEach((cue, i) => {
        assert.ok(ids.has(cue.kind), cue.kind);
        assert.ok(cue.x >= 0 && cue.x <= 1 && cue.y >= 0 && cue.y <= 1);
        if (i) assert.ok(cue.at >= cues[i - 1].at);
    });
    assert.ok(cues.at(-1).at < 35, "the show stays short");
});

test("a show fires each cue once, when its time comes", () => {
    const show = new Show();
    const fired = [];
    show.play([
        { at: 0, kind: "peony" },
        { at: 1, kind: "ring" },
    ]);
    show.update(0.5, (cue) => fired.push(cue.kind));
    assert.deepEqual(fired, ["peony"]);
    show.update(0.6, (cue) => fired.push(cue.kind));
    assert.deepEqual(fired, ["peony", "ring"]);
    assert.equal(show.playing, false);
});
