import { BANGS, bangFor } from "./bangs.js";
import { seeded, freshSeed } from "./random.js";

const FILES = [...BANGS, "crackle", "launch", "whistle", "sparkler", "bees", "crowd"];
const QUIET = 0.0001; // fades go down to this, never to 0, which audio ramps can't reach
const MOST_VOICES = 28; // sounds at once; past this the oldest makes way
const MOST_OF_EACH = { bang: 10, crackle: 4, pops: 6, launch: 6, whistle: 3, bees: 2, crowd: 1 };
const LET_GO = 0.04; // seconds to fade out a sound that has to make way
const FAR = { delay: 0.55, cutoff: 1300, level: 0.75 }; // how a show a long way off sounds

// Plays the toy's recorded sounds (public/sounds). Each bang is one recording played back:
// cheap, so a hundred taps a second can't choke it. A limiter on the way out keeps a busy
// finale from crackling.
export class FireworkSound {
    #audio = null;
    #master = null;
    #near = null;
    #far = null;
    #bank = new Map();
    #voices = [];
    #rng = seeded(freshSeed());
    on = false;
    far = false;
    slow = false;
    look = "harbour";

    set(on) {
        this.on = on;
        if (on) this.wake();
        else this.#master?.gain.setTargetAtTime(QUIET, this.#audio.currentTime, 0.15);
    }

    // Browsers only start audio after a tap, so every tap tries to wake it up.
    wake() {
        if (!this.on) return;
        try {
            if (!this.#audio) this.#build();
            this.#audio.resume();
            this.#master.gain.setTargetAtTime(0.8, this.#audio.currentTime, 0.1);
        } catch {
            this.#audio = null; // no audio here: the toy works silently
        }
    }

    #build() {
        const audio = (this.#audio = new AudioContext());
        const limiter = audio.createDynamicsCompressor();
        limiter.threshold.value = -10;
        limiter.knee.value = 6;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.25;
        this.#master = audio.createGain();
        this.#master.gain.value = QUIET;
        this.#master.connect(limiter).connect(audio.destination);

        this.#near = audio.createGain();
        this.#near.connect(this.#master);
        const dull = audio.createBiquadFilter();
        dull.type = "lowpass";
        dull.frequency.value = FAR.cutoff;
        this.#far = audio.createGain();
        this.#far.gain.value = FAR.level;
        this.#far.connect(dull).connect(this.#master);

        for (const name of FILES) this.#load(name);
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) audio.suspend();
            else if (this.on) audio.resume();
        });
    }

    async #load(name) {
        try {
            const bytes = await (await fetch(new URL(`../sounds/${name}.mp3`, import.meta.url))).arrayBuffer();
            // The callback form still works on older Safari.
            const buffer = await new Promise((ok, fail) => this.#audio.decodeAudioData(bytes, ok, fail));
            this.#bank.set(name, buffer);
        } catch {
            // That one sound stays silent.
        }
    }

    get #ready() {
        return this.on && this.#audio?.state === "running";
    }

    // Plays one recording, `pan` from -1 (left) to 1 (right), after `delay` seconds.
    // `group` is what counts toward the limit of each kind of sound.
    #play(name, { group = name, pan = 0, level = 1, delay = 0, rate = 1, loop = false } = {}) {
        const buffer = this.#bank.get(name);
        if (!this.#ready || !buffer) return null;
        const audio = this.#audio;
        const start = audio.currentTime + delay + (this.far && !loop ? FAR.delay : 0);
        this.#makeRoom(group);

        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = rate * (this.slow ? 0.6 : 1);
        source.loop = loop;
        const gain = audio.createGain();
        gain.gain.value = level;
        const out = this.far ? this.#far : this.#near;
        const place = audio.createStereoPanner?.();
        if (place) {
            place.pan.value = Math.max(-1, Math.min(1, pan));
            source.connect(gain).connect(place).connect(out);
        } else source.connect(gain).connect(out);
        source.start(start);

        const voice = {
            group,
            source,
            gain,
            ends: loop ? Infinity : start + buffer.duration / source.playbackRate.value,
        };
        this.#voices.push(voice);
        source.onended = () => (this.#voices = this.#voices.filter((v) => v !== voice));
        return voice;
    }

    #makeRoom(group) {
        const now = this.#audio.currentTime;
        this.#voices = this.#voices.filter((v) => v.ends > now);
        const same = this.#voices.filter((v) => v.group === group);
        if (same.length >= (MOST_OF_EACH[group] ?? 4)) this.#stop(same[0]);
        else if (this.#voices.length >= MOST_VOICES) this.#stop(this.#voices.find((v) => v.ends !== Infinity));
    }

    #stop(voice) {
        if (!voice) return;
        const now = this.#audio.currentTime;
        voice.gain.gain.setTargetAtTime(QUIET, now, LET_GO / 3);
        try {
            voice.source.stop(now + LET_GO);
        } catch {
            // Already stopped.
        }
        voice.ends = now; // counts as gone straight away
    }

    // How busy it is right now: lots of bangs together each get a little quieter.
    get #crowd() {
        const now = this.#audio?.currentTime ?? 0;
        return this.#voices.filter((v) => v.ends > now && v.group === "bang").length;
    }

    launch(pan, seconds, whistle) {
        this.#play("launch", { pan, level: 0.55, rate: this.#rng.range(0.9, 1.1) });
        if (!whistle) return;
        const voice = this.#play("whistle", { pan, level: 0.4, rate: this.#rng.range(0.9, 1.1) });
        voice?.gain.gain.setTargetAtTime(QUIET, this.#audio.currentTime + seconds * 0.9, 0.04);
    }

    // A burst. The sound comes a moment after the light, more for big ones.
    boom(pan, size, kind) {
        const name = bangFor(kind, size, this.look, this.#rng.next());
        const level = 0.9 / Math.sqrt(1 + this.#crowd * 0.25);
        this.#play(name, { group: "bang", pan, level, delay: 0.05 + size * 0.06, rate: this.#rng.range(0.93, 1.06) });
    }

    crackle(pan, delay = 0) {
        this.#play("crackle", { pan, level: 0.6, delay, rate: this.#rng.range(0.95, 1.05) });
    }

    pops(pan) {
        this.#play("bang-close-small", { group: "pops", pan, level: 0.35, rate: this.#rng.range(1.05, 1.3) });
    }

    bees(pan) {
        this.#play("bees", { pan, level: 0.5, delay: 0.1 });
    }

    // Clapping once the Big show is over.
    cheer() {
        this.#play("crowd", { level: 0.8 });
    }

    // A fizzing loop that runs until stopped. Returns a function that stops it.
    fizz(pan, level = 0.4) {
        const voice = this.#play("sparkler", { group: "fizz", pan, level, loop: true });
        if (!voice) return () => {};
        voice.gain.gain.setValueAtTime(QUIET, this.#audio.currentTime);
        voice.gain.gain.setTargetAtTime(level, this.#audio.currentTime, 0.08);
        return () => this.#stop(voice);
    }
}
