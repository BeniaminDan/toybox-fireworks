import assert from "node:assert/strict";
import test from "node:test";
import { SETTINGS, barItems } from "../public/src/controls.js";

const flat = (items) => items.flatMap((item) => (item.type === "menu" ? flat(item.items) : [item]));
const items = flat(barItems());

test("every setting that Reset puts back is in the toolbar with the same usual value", () => {
    for (const [id, value] of Object.entries(SETTINGS)) {
        assert.equal(items.find((item) => item.id === id)?.value, value, id);
    }
});

test("sliders show a word for every value they can reach", () => {
    for (const slider of items.filter((item) => item.type === "slider")) {
        for (let value = slider.min; value <= slider.max; value += slider.step) {
            const word = slider.format(value);
            assert.ok(typeof word === "string" && word.length > 0, `${slider.id} ${value}`);
        }
    }
});

test("choices start on one of their own options", () => {
    for (const choice of items.filter((item) => item.type === "choice")) {
        assert.ok(
            choice.options.some((option) => option.value === choice.value),
            choice.id,
        );
    }
});
