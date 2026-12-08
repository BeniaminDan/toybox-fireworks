import { MIXABLE, READY_MADE } from "./kinds.js";

const KEY = "fireworks:mix";
const USUAL = MIXABLE.map((kind) => kind.id);

// The ids you chose for Mix, kept only if they still name ready-made kinds.
// Nothing chosen, or anything broken, means the usual Mix.
export function mixIds(saved) {
    if (!Array.isArray(saved)) return USUAL;
    const ids = READY_MADE.filter((kind) => saved.includes(kind.id)).map((kind) => kind.id);
    return ids.length ? ids : USUAL;
}

export const isUsualMix = (ids) => ids.length === USUAL.length && USUAL.every((id) => ids.includes(id));

export function loadMix() {
    try {
        return mixIds(JSON.parse(localStorage.getItem(KEY)));
    } catch {
        return USUAL;
    }
}

export function saveMix(ids) {
    try {
        if (isUsualMix(ids)) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
        // private windows may refuse; the Mix still works until the page closes
    }
}
