import { RAINBOW } from "./colours.js";
import { stepColour } from "./sparks.js";

const REACH = 120; // px a usual burst spreads, on a screen of 520 px

// A shell is everything a kind needs to burst: where, how big, its two colours, and
// add(star) / many(n) / tint(colour), which follow the settings (sparks, trails, colour).
export function makeShell({ kind, x, y, size, mine, words, settings, chosen, rng, S, sparks }) {
    const main = chosen ?? rng.pick(RAINBOW);
    let second = chosen === null ? rng.pick(RAINBOW) : stepColour(chosen, 3);
    if (second === main) second = stepColour(main, 4);
    const density = settings.sparks / 100;
    const trails = settings.trails / 100;
    size *= settings.size / 100;

    return {
        kind,
        x,
        y,
        size,
        reach: REACH * S * size,
        main,
        second,
        mine,
        rng,
        now: new Date(),
        words,
        many: (n) => Math.max(3, Math.round(n * density * (size > 1.8 ? 1.25 : 1))),
        tint: (colour) => chosen ?? colour,
        add: (star) => {
            if (star.trail) {
                star.trail *= Math.min(1.6, trails);
                star.trailLife = (star.trailLife ?? 0.5) * Math.max(0.3, trails);
            }
            return sparks.add(star);
        },
    };
}
