import { test } from "node:test";
import assert from "node:assert/strict";
import { Sparks } from "../public/src/sparks.js";
import { seeded } from "../public/src/random.js";

const sky = (options = {}) => new Sparks({ rng: seeded(3), ...options });
const run = (sparks, seconds, dt = 1 / 60) => {
    for (let t = 0; t < seconds; t += dt) sparks.update(dt);
};

test("a star with no gravity slows to a stop near its reach", () => {
    const sparks = sky({ gravity: 0 });
    const star = sparks.add({ vx: 100 * 2.2, vy: 0, drag: 2.2, life: 10 });
    run(sparks, 6);
    assert.ok(Math.abs(star.x - 100) < 2, `stopped at ${star.x}`);
});

test("gravity pulls stars down", () => {
    const sparks = sky({ gravity: 60 });
    const star = sparks.add({ life: 10 });
    run(sparks, 1);
    assert.ok(star.y > 10);
});

test("stars go away at the end of their life, and are reused", () => {
    const sparks = sky();
    const first = sparks.add({ life: 0.5 });
    run(sparks, 0.6);
    assert.equal(sparks.count, 0);
    assert.equal(sparks.add({}), first);
});

test("the sky never holds more than its limit", () => {
    const sparks = sky({ limit: 50 });
    for (let i = 0; i < 80; i++) sparks.add({ trail: 100, life: 5 });
    run(sparks, 0.5);
    assert.ok(sparks.count <= 50);
});

test("a crossette star splits into four", () => {
    const pops = [];
    const sparks = sky({ gravity: 0, onPop: (pop) => pops.push(pop) });
    sparks.add({ vx: 50, pop: "split", popAt: 0.2, popColour: 3, popSpeed: 40, life: 2 });
    run(sparks, 0.25);
    assert.deepEqual(pops, ["split"]);
    assert.equal(sparks.list.filter((star) => star.colour === 3).length, 4);
});

test("a crackle star pops into small sparks and tells the sound", () => {
    const pops = [];
    const sparks = sky({ onPop: (pop) => pops.push(pop) });
    sparks.add({ pop: "crackle", popAt: 0.1, popColour: 8, popSpeed: 30, life: 2 });
    run(sparks, 0.15);
    assert.deepEqual(pops, ["crackle"]);
    assert.ok(sparks.list.every((star) => star.colour === 8));
});

test("a chameleon star changes colour and keeps flying", () => {
    const sparks = sky();
    const star = sparks.add({ colour: 0, pop: "change", popAt: 0.1, popColour: 5, life: 2 });
    run(sparks, 0.2);
    assert.equal(star.colour, 5);
    assert.equal(sparks.count, 1);
});
