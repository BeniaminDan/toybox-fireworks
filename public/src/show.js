// A show is a list of cues: at `at` seconds, a `kind` of firework bursts at (x, y), given as
// shares of the sky's width and height, `size` times the usual. `from` is where along the
// ground it goes up from, if not straight below.

// Built like a Japanese summer show: an opening rush, then single big shells with time to
// enjoy each one, shapes, little-flower shells, and a "star mine" finale: rapid fans of
// shells from a few spots at once, ending in a gold curtain.
export function bigShow(rng) {
    const cues = [];
    const cue = (at, kind, x, y, size = 1, from = x) => cues.push({ at, kind, x, y, size, from });

    // A fan: shells from one spot, sweeping across.
    const fan = (at, kind, from, count, gap, width = 0.5, y = 0.42, size = 0.65) => {
        for (let i = 0; i < count; i++) {
            const share = count > 1 ? i / (count - 1) : 0.5;
            cue(at + i * gap, kind, from + (share - 0.5) * width, y - Math.sin(share * Math.PI) * 0.12, size, from);
        }
    };

    // Opening.
    fan(0, "peony", 0.3, 5, 0.12);
    fan(0, "peony", 0.7, 5, 0.12);
    fan(1.3, "chrysanthemum", 0.5, 7, 0.1, 0.7, 0.4, 0.6);
    cue(2.6, "layers", 0.5, 0.2, 1.5);

    // Big round shells, one at a time.
    cue(5.6, "stages", 0.32, 0.25, 1.3);
    cue(8.2, "layers", 0.68, 0.22, 1.4);
    cue(10.8, "chrysanthemum", 0.5, 0.2, 1.6);

    // Shapes.
    ["heart", "cat", "smiley", "butterfly", "star"].forEach((kind, i) =>
        cue(13.6 + i * 1.25, kind, i % 2 ? 0.68 : 0.32, rng.range(0.22, 0.34)),
    );

    // Little flowers, bees and willows.
    cue(20.2, "thousand", 0.5, 0.25, 1.3);
    cue(22, "eight-way", 0.3, 0.25, 1.1);
    cue(22.6, "bees", 0.72, 0.3);
    cue(24.4, "willow", 0.25, 0.2, 1.2);
    cue(24.4, "willow", 0.75, 0.2, 1.2);

    // Star mine finale: fans from three spots, faster and faster.
    const finale = ["peony", "two-tone", "crackle", "chrysanthemum", "strobe", "colour-change"];
    for (let round = 0; round < 4; round++) {
        const at = 27.5 + round * 1.3;
        [0.2, 0.5, 0.8].forEach((from) => fan(at, rng.pick(finale), from, 4, 0.08 - round * 0.012, 0.3, 0.4));
    }
    fan(33, "crackle", 0.5, 9, 0.05, 0.9, 0.38, 0.7);
    [0.15, 0.32, 0.5, 0.68, 0.85].forEach((x, i) => cue(34 + i * 0.06, "crown", x, 0.18, 1.4));
    cue(34.6, "waterfall", 0.5, 0.3, 1.6);
    return cues.sort((a, b) => a.at - b.at);
}

// Plays a list of cues in time. `onEnd` runs after the last one.
export class Show {
    constructor() {
        this.cues = [];
        this.time = 0;
    }

    get playing() {
        return this.cues.length > 0;
    }

    play(cues) {
        this.cues = [...cues];
        this.time = 0;
    }

    stop() {
        this.cues = [];
    }

    update(dt, fire) {
        if (!this.playing) return false;
        this.time += dt;
        while (this.cues.length && this.cues[0].at <= this.time) fire(this.cues.shift());
        return !this.playing; // true on the frame the show finishes
    }
}
