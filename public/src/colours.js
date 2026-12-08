// The colours a firework can be, by number. Each look paints them in its own shades,
// so switching looks recolours everything already in the sky.
export const COLOURS = ["red", "orange", "gold", "lime", "teal", "blue", "violet", "pink", "white"];

export const C = Object.fromEntries(COLOURS.map((name, i) => [name, i]));

// The bright ones, in rainbow order. White is left out so pairs always show colour.
export const RAINBOW = [C.red, C.orange, C.gold, C.lime, C.teal, C.blue, C.violet, C.pink];
