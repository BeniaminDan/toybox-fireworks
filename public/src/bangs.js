// Which bang to play: the place sets the echo, the kind and size set the punch.
const PLACE = { harbour: "water", seaside: "water", river: "city", hills: "hills", snow: "hills", paper: "close" };
const SHARP = new Set(["thousand", "eight-way", "crossette", "crackle", "strobe", "stages", "fish", "bees", "spiral"]);
const HEAVY = new Set(["willow", "crown", "waterfall", "palm", "layers"]);
const PLAIN = new Set(["peony", "chrysanthemum", "two-tone", "colour-change", "rainbow"]);

export const BANGS = ["close", "water", "hills", "city", "deep"].flatMap((place) =>
    ["small", "medium", "big"].map((weight) => `bang-${place}-${weight}`),
);
BANGS.push("bang-crackly");

// `roll` is a random number 0-1, so plain shells sometimes get the crackly bang.
export function bangFor(kind, size, look, roll) {
    const weight = size < 0.75 ? "small" : size > 1.5 ? "big" : "medium";
    if (size > 1.5 || HEAVY.has(kind)) return `bang-deep-${weight}`;
    if (SHARP.has(kind)) return look === "river" ? `bang-city-${weight}` : `bang-close-${weight}`;
    if (PLAIN.has(kind) && weight === "medium" && roll < 0.25) return "bang-crackly";
    return `bang-${PLACE[look] ?? "water"}-${weight}`;
}
