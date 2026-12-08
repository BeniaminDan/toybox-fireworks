import { C, COLOURS, RAINBOW } from "./colours.js";
import { CHANGES, DESIGN, EFFECTS, LAYERS, SHAPES } from "./design.js";
import { MOST_IN_LINE } from "./fingers.js";
import { LOOKS } from "./looks.js";

export const HELP = [
    "Tap the sky to send a firework up. Hold still for a bigger one, longer for a huge one.",
    `Drag across the sky to draw a line of up to ${MOST_IN_LINE} of them. Tap the ground for a fountain.`,
    "Pick the kind from the bar, or Mix for a different one each time. Sparkler turns your finger into one.",
    "Choose what's in Mix lets you pick the kinds Mix sends up.",
    "Make your own puts together your own firework or your words. Press Use it to send them up.",
    "Settings change colour, size, sparks, trails, wind, slow motion and how it sounds.",
    "Time, Clock, New year and Greeting write in the sky too.",
    "Look for the cross, the dove and other pictures of the faith. Some words hide a surprise.",
    "Big show plays a show in the style of a Japanese summer festival.",
];

const MIX_PAINT = `conic-gradient(${RAINBOW.map((c) => LOOKS[0].palette[c]).join(", ")}, ${LOOKS[0].palette[RAINBOW[0]]})`;
const title = (word) => word[0].toUpperCase() + word.slice(1);

// Words instead of numbers next to the sliders. Each list is [up to this value, word].
const wordFor = (steps) => (value) => steps.find(([most]) => value <= most)[1];
const SIZE_WORDS = wordFor([
    [75, "Small"],
    [125, "Normal"],
    [180, "Big"],
    [Infinity, "Huge"],
]);
const SPARK_WORDS = wordFor([
    [75, "Few"],
    [125, "Normal"],
    [Infinity, "Lots"],
]);
const TRAIL_WORDS = wordFor([
    [0, "None"],
    [60, "Short"],
    [140, "Normal"],
    [Infinity, "Long"],
]);
const windWord = (value) => {
    if (value === 0) return "Still";
    const strength = Math.abs(value) <= 45 ? "Breeze" : "Strong";
    return value < 0 ? `← ${strength}` : `${strength} →`;
};

// Settings and their usual values, which "Reset settings" puts back.
export const SETTINGS = { colour: "mix", size: 100, sparks: 100, trails: 100, wind: 0, slow: false, distance: "near" };

const COLOURS_ROW = {
    type: "swatches",
    id: "colour",
    label: "Colour",
    value: SETTINGS.colour,
    colours: [
        { value: "mix", label: "Mixed", paint: MIX_PAINT },
        ...COLOURS.map((name) => ({ value: name, label: title(name), paint: LOOKS[0].palette[C[name]] })),
    ],
};

const slider = (id, label, min, max, format) => ({
    type: "slider",
    id,
    label,
    min,
    max,
    step: 5,
    value: SETTINGS[id],
    format,
    showValue: true,
});

// Everything in the toolbar, in the order it shows.
export function barItems() {
    return [
        { type: "kind", id: "kind", label: "Kind", value: "mix" },
        {
            type: "menu",
            label: "Make your own",
            items: [
                { type: "heading", label: "Your firework" },
                { type: "yours", label: "Changes show here as you make them." },
                { type: "choice", id: "shape", label: "Shape", value: DESIGN.shape, options: SHAPES },
                { type: "choice", id: "layers", label: "Rings inside", value: DESIGN.layers, options: LAYERS },
                { type: "choice", id: "effect", label: "Sparks", value: DESIGN.effect, options: EFFECTS },
                { type: "choice", id: "changes", label: "Colour change", value: DESIGN.changes, options: CHANGES },
                { type: "heading", label: "Your words" },
                { type: "words", id: "words", label: "Write", value: "" },
            ],
        },
        {
            type: "menu",
            label: "Settings",
            icon: "sliders",
            items: [
                { type: "heading", label: "Every firework" },
                COLOURS_ROW,
                slider("size", "Size", 50, 250, SIZE_WORDS),
                slider("sparks", "Sparks", 40, 200, SPARK_WORDS),
                slider("trails", "Trails", 0, 200, TRAIL_WORDS),
                { type: "heading", label: "Sky" },
                slider("wind", "Wind", -100, 100, windWord),
                { type: "toggle", id: "slow", label: "Slow motion", value: SETTINGS.slow },
                { type: "toggle", id: "auto", label: "Start a show when I stop playing", value: true },
                { type: "heading", label: "Sound" },
                {
                    type: "choice",
                    id: "distance",
                    label: "Listen from",
                    value: SETTINGS.distance,
                    options: [
                        { value: "near", label: "Up close" },
                        { value: "far", label: "Far away" },
                    ],
                },
                { type: "action", id: "reset", label: "Reset settings", variant: "outline" },
            ],
        },
        { type: "action", id: "show", label: "Big show", variant: "ghost" },
        { type: "sep" },
        {
            type: "menu",
            label: "Scene",
            items: [
                { type: "heading", label: "Scene" },
                {
                    type: "choice",
                    id: "look",
                    value: LOOKS[0].id,
                    options: LOOKS.map((look) => ({ value: look.id, label: look.name })),
                },
            ],
        },
    ];
}
