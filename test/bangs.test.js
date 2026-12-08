import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BANGS, bangFor } from "../public/src/bangs.js";
import { KINDS } from "../public/src/kinds.js";
import { LOOKS } from "../public/src/looks.js";

const file = (name) => new URL(`../public/sounds/${name}.mp3`, import.meta.url);

test("every sound the toy asks for is there", () => {
    for (const name of [...BANGS, "crackle", "launch", "whistle", "sparkler", "bees", "crowd"]) {
        assert.ok(existsSync(file(name)), name);
    }
});

test("every kind, size and look gets a bang that exists", () => {
    for (const kind of [...KINDS.map((k) => k.id), "yours"])
        for (const size of [0.5, 1, 1.4, 2, 2.6])
            for (const look of LOOKS)
                for (const roll of [0, 0.5, 0.99]) assert.ok(BANGS.includes(bangFor(kind, size, look.id, roll)));
});

test("big shells boom deep, small sharp ones crack", () => {
    assert.equal(bangFor("peony", 2.2, "harbour", 0.9), "bang-deep-big");
    assert.equal(bangFor("willow", 1, "hills", 0.9), "bang-deep-medium");
    assert.equal(bangFor("crackle", 0.6, "harbour", 0.9), "bang-close-small");
    assert.equal(bangFor("peony", 1, "hills", 0.9), "bang-hills-medium");
    assert.equal(bangFor("peony", 1, "harbour", 0.1), "bang-crackly");
});
