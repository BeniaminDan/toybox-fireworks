import { CROSS_VERSE, drewCross, feast, wordEgg } from "./easter-eggs.js";

const PAIR_GAP = 4; // seconds between the two lines of a drawn cross
const AFTER_WORDS = 2.6; // seconds after a shell writes before its surprise bursts
const EGG_LOWEST = 0.42; // share of the screen height: the surprise stays clear of the top edge

// Sets off the easter eggs: verses with the Christian pictures, special words, a drawn
// cross, and an extra end to the Big show at Christmas and Easter.
export class Surprises {
    #toy;
    #seen = new Set();
    #lastLine = null;
    #feast = null;

    constructor(toy) {
        this.#toy = toy;
    }

    // After one of your own shells bursts.
    burst(shell) {
        const toy = this.#toy;
        const { kind } = shell;
        if (kind.verse && !this.#seen.has(kind.id)) {
            this.#seen.add(kind.id);
            toy.verse.show(kind.verse);
        }
        const egg = kind.id === "words" ? wordEgg(shell.words) : null;
        if (!egg) return;
        toy.later.push({
            wait: AFTER_WORDS,
            run: () => {
                toy.burstAt(egg.kind, shell.x, Math.max(shell.y, toy.H * EGG_LOWEST), 1.3);
                toy.verse.show(egg.verse);
            },
        });
    }

    // After you draw a line of shells. Two lines crossing like a cross send up a cross.
    line(spots, gap) {
        const toy = this.#toy;
        const last = this.#lastLine;
        this.#lastLine = { spots, at: toy.time };
        if (!last || toy.time - last.at > PAIR_GAP) return;
        const meet = drewCross(last.spots, spots);
        if (!meet) return;
        this.#lastLine = null;
        toy.later.push({
            wait: spots.length * gap + 0.6,
            run: () => {
                toy.launch("cross", meet.x, meet.y, 1.8);
                toy.verse.show(CROSS_VERSE);
            },
        });
    }

    // The Big show's cues, with one more at the end on a feast day.
    showCues(cues) {
        this.#feast = feast(new Date());
        if (!this.#feast) return cues;
        const end = Math.max(...cues.map((cue) => cue.at));
        const { kind, words } = this.#feast;
        return [...cues, { at: end + 2.4, kind, words, x: 0.5, y: 0.25, size: 1.8, from: 0.5 }];
    }

    // True when the feast's verse ends the show instead of the usual cheer.
    showEnded() {
        if (!this.#feast) return false;
        this.#toy.verse.show(this.#feast.verse);
        this.#feast = null;
        return true;
    }
}
