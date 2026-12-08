import { PICTURES } from "./kinds-pictures.js";
import { ROUND } from "./kinds-round.js";
import { TRICKS } from "./kinds-tricks.js";
import { WORDS } from "./kinds-words.js";
import { FAITH } from "./kinds-faith.js";

// Each kind sends out its stars when its shell bursts. A shell has x, y, reach (px), two
// colours (main and second), a random source (rng), add(star), many(n) for how many stars
// the settings ask for, and tint(colour), which swaps a kind's own colour for a chosen one.
// `jp` is the kind's name at a Japanese fireworks show, where it has one.
export const KINDS = [...ROUND, ...PICTURES, ...FAITH, ...WORDS, ...TRICKS];

// How the picker sorts the ready-made ones.
export const GROUPS = [
    { name: "Classic", kinds: ROUND },
    { name: "Pictures", kinds: PICTURES },
    { name: "Faith", kinds: FAITH },
    { name: "Words and time", kinds: WORDS },
    { name: "Effects", kinds: TRICKS },
].map((group) => ({ ...group, kinds: group.kinds.filter((kind) => !kind.own) }));

export const kindById = (id) => KINDS.find((kind) => kind.id === id) ?? KINDS[0];
export const SHELLS = KINDS.filter((kind) => !kind.tool);
export const MIXABLE = SHELLS.filter((kind) => !kind.special); // what Mix picks from, unless you choose
export const READY_MADE = SHELLS.filter((kind) => !kind.own); // what you can choose for your Mix
