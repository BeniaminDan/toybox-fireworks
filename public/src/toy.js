import { offscreen } from "./canvas.js";
import { C, RAINBOW } from "./colours.js";
import { designed } from "./design.js";
import { Flashes } from "./flashes.js";
import { Fountains } from "./fountains.js";
import { kindById } from "./kinds.js";
import { lookById } from "./looks.js";
import { loadMix } from "./mix.js";
import { clamp } from "./maths.js";
import { KIND_IDS } from "./picker.js";
import { Fingers } from "./fingers.js";
import { makeBar } from "./toy-bar.js";
import { Pointer } from "./pointer.js";
import { Previews } from "./previews.js";
import { freshSeed, seeded } from "./random.js";
import { Rockets } from "./rockets.js";
import { paintScenery } from "./scenery.js";
import { drawBeam, drawReflection } from "./scenery-motion.js";
import { Show, bigShow } from "./show.js";
import { Smoke } from "./smoke.js";
import { FireworkSound } from "./sound.js";
import { makeShell } from "./shell.js";
import { Sparks } from "./sparks.js";
import { Surprises } from "./surprises.js";
import { Verse } from "./verse.js";

const BASE_SIZE = 520; // px; on a screen this size things are drawn at their natural size
const GRAVITY = 60; // px per second per second, on a screen of BASE_SIZE
const WIND = 45; // px per second per second of sideways push at full wind
const IDLE = 6; // seconds without a tap before a show starts by itself
const SLOW = 0.4; // how fast time runs in slow motion
const POP_GAP = 0.05; // seconds between pop sounds of one kind
const BUZZ = 12; // ms of phone buzz when your own firework bursts
const CHEERS = ["Tamaya!", "Kagiya!"]; // what crowds shout at a great shell in Japan

// The toy: a sky, the land under it, and everything you send up into it.
// Sizes are in CSS pixels; S scales distances to the screen.
export class FireworksToy {
    constructor(host, canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.rng = seeded(freshSeed());
        this.sceneSeed = freshSeed();
        this.W = this.H = this.S = this.thickness = 1;
        this.time = 0;
        this.idle = IDLE - 1.5; // the first show starts soon after opening
        this.nextAuto = 0;
        this.later = [];
        this.lastPop = {};
        this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

        const { rng } = this;
        this.sound = new FireworkSound();
        this.sparks = new Sparks({ rng, onPop: (pop, x) => this.#popSound(pop, x) });
        this.rockets = new Rockets(this.sparks, rng);
        this.fountains = new Fountains(this.sparks, rng);
        this.flashes = new Flashes();
        this.flashes.wash = !this.calm;
        this.smoke = new Smoke(rng);
        this.show = new Show();
        this.previews = new Previews();
        this.verse = new Verse(host);
        this.surprises = new Surprises(this);

        this.mix = loadMix();
        this.bar = makeBar(this, host);
        this.setLook(this.bar.get("look"));
        this.applySettings();

        const fingers = (this.fingers = new Fingers(this));
        new Pointer(canvas, {
            press: (at) => fingers.press(at),
            drag: (at) => fingers.drag(at),
            release: (at, cancelled) => fingers.release(at, cancelled),
        });
    }

    applySettings() {
        const { wind, distance, slow } = this.bar.state();
        this.sparks.wind = (wind / 100) * WIND * this.S;
        this.smoke.breeze = (wind / 100) * 30 + 3;
        this.sound.far = distance === "far";
        this.sound.slow = slow;
    }

    setLook(id) {
        this.look = lookById(id);
        this.previews.paint(this.look.palette, this.design);
        this.sound.look = this.look.id;
        this.#paint();
    }

    get design() {
        const { shape, layers, effect, changes } = this.bar.state();
        return { shape, layers, effect, changes };
    }

    // "Use it" in Make your own: your firework or words from now on, and one straight away.
    useOwn(id, tryOne = true) {
        this.bar.set("kind", id);
        this.bar.toast(id === "words" ? "Now writing your words" : "Now sending up your own");
        if (tryOne) this.launch(id, this.W / 2, this.H * 0.3, 1, { mine: true });
    }

    resize(W, H) {
        this.W = W;
        this.H = H;
        this.S = clamp(Math.min(W, H) / BASE_SIZE, 0.65, 1.6);
        this.thickness = clamp(this.S, 0.9, 1.35);
        this.sparks.gravity = GRAVITY * this.S;
        this.applySettings();
        this.#paint();
    }

    #paint() {
        const { look, W, H, S } = this;
        this.scene = paintScenery(look, W, H, S, seeded(this.sceneSeed));
        this.layer = look.water ? offscreen(W, H) : null; // what the water reflects
    }

    // Where in the sky things may burst: not too near the top, and clear of the land.
    get #skyBottom() {
        return Math.min(this.scene.top, this.scene.ground) - 30 * this.S;
    }

    // Left-right place of a sound, from -0.8 to 0.8.
    pan(x) {
        return (x / this.W) * 1.6 - 0.8;
    }

    #kindFor(id) {
        if (id === "yours") return designed(this.design);
        if (id === "mix" || !KIND_IDS.includes(id) || kindById(id).tool) return kindById(this.rng.pick(this.mix));
        return kindById(id);
    }

    // Sends one firework up to burst at (x, y). `from` is where along the ground it starts.
    launch(kindId, x, y, size = 1, { mine = false, from = null, words } = {}) {
        const shell = this.#makeShell(kindId, x, y, size, mine, words);
        const seconds = this.rockets.launch(shell, this.scene.ground, this.H, from);
        this.sound.launch(this.pan(from ?? x), seconds, shell.size > 1.6 || this.rng.chance(0.3));
    }

    // Bursts a firework at (x, y) straight away, with no rocket.
    burstAt(kindId, x, y, size = 1) {
        this.#burst(this.#makeShell(kindId, x, y, size, false));
    }

    #makeShell(kindId, x, y, size, mine, words = this.bar.get("words")) {
        return makeShell({
            kind: this.#kindFor(kindId),
            x,
            y: clamp(y, 40 * this.S, this.#skyBottom),
            size,
            mine,
            words,
            settings: this.bar.state(),
            chosen: this.colourOr(null),
            rng: this.rng,
            S: this.S,
            sparks: this.sparks,
        });
    }

    #burst(shell) {
        const { x, y, reach, size } = shell;
        shell.kind.burst(shell);
        this.flashes.add(x, y, reach, shell.main, Math.min(1.4, size));
        this.smoke.add(x, y, reach * 0.7);
        this.sound.boom(this.pan(x), size, shell.kind.id);
        for (const [wait, bang] of shell.kind.booms ?? []) {
            this.later.push({
                wait,
                run: () => {
                    this.flashes.add(x, y, reach * bang, shell.main, bang);
                    this.sound.boom(this.pan(x), bang, shell.kind.id);
                },
            });
        }
        if (shell.kind.sound === "bees") this.sound.bees(this.pan(x));
        if (shell.mine) {
            navigator.vibrate?.(size > 1.8 ? [20, 30, 40] : BUZZ);
            if (size >= 2.2 && this.rng.chance(0.6)) this.later.push({ wait: 1.2, run: () => this.#cheer() });
            this.surprises.burst(shell);
        }
    }

    #cheer() {
        this.bar.toast(this.rng.pick(CHEERS));
    }

    // Crackles and little bursts are many at once, so only one sound per moment.
    #popSound(pop, x) {
        const last = this.lastPop[pop] ?? -1;
        if (this.time - last < POP_GAP) return;
        this.lastPop[pop] = this.time;
        if (pop === "crackle") this.sound.crackle(this.pan(x));
        else if (pop === "bloom" || pop === "split") this.sound.pops(this.pan(x));
    }

    bigShow() {
        this.idle = 0;
        this.bar.hint("");
        this.show.play(this.surprises.showCues(bigShow(this.rng)));
        this.sound.wake();
    }

    // A random firework somewhere in the sky, for shows that run by themselves.
    #surprise() {
        const { rng, W } = this;
        const top = 60 * this.S;
        this.launch("mix", W * rng.range(0.15, 0.85), rng.range(top, top + (this.#skyBottom - top) * 0.7));
    }

    // The colour picked in Settings, or `fallback` when it's on Mixed.
    colourOr(fallback) {
        const { colour } = this.bar.state();
        return colour in C ? C[colour] : fallback;
    }

    fountain(x) {
        const colour = this.colourOr(this.rng.pick(RAINBOW));
        this.fountains.start(x, this.scene.ground, colour, 140 * this.S);
        const stop = this.sound.fizz(this.pan(x), 0.5);
        this.later.push({ wait: 3, run: stop });
    }

    frame(dt) {
        const slow = this.bar.get("slow");
        this.#update(slow ? dt * SLOW : dt);
        this.#draw();
    }

    #update(dt) {
        this.time += dt;
        this.idle += dt;
        const tune = this.bar.state();
        if (this.idle > IDLE && tune.auto && !this.show.playing && !this.calm && !this.fingers.busy) {
            this.nextAuto -= dt;
            if (this.nextAuto <= 0) {
                this.nextAuto = this.rng.range(0.9, 1.9);
                this.#surprise();
            }
        }
        const top = 60 * this.S;
        const finished = this.show.update(dt, (cue) =>
            this.launch(cue.kind, cue.x * this.W, top + cue.y * (this.#skyBottom - top), cue.size, {
                from: cue.from * this.W,
                words: cue.words,
            }),
        );
        if (finished) {
            this.later.push({ wait: 2.2, run: () => this.sound.cheer() });
            this.later.push({ wait: 3.2, run: () => this.surprises.showEnded() || this.#cheer() });
        }
        this.later = this.later.filter((job) => {
            job.wait -= dt;
            if (job.wait > 0) return true;
            job.run();
            return false;
        });
        this.fingers.update(dt);

        this.rockets.update(dt, (shell) => this.#burst(shell));
        this.fountains.update(dt);
        this.sparks.update(dt);
        this.flashes.update(dt);
        this.smoke.update(dt);
    }

    #draw() {
        const { ctx, W, H, look, scene, layer } = this;
        ctx.drawImage(scene.back, 0, 0, W, H);
        this.smoke.draw(ctx, look.smoke);

        const sky = layer ? layer.ctx : ctx;
        if (layer) sky.clearRect(0, 0, W, H);
        this.flashes.draw(sky, look.palette, W, H);
        this.sparks.draw(sky, look.palette, this.thickness);
        this.rockets.draw(sky, look.palette);
        if (layer) ctx.drawImage(layer.canvas, 0, 0, W, H);

        const r = scene.front.width / W;
        ctx.drawImage(scene.front, 0, scene.top * r, W * r, (H - scene.top) * r, 0, scene.top, W, H - scene.top);
        if (scene.lamp) drawBeam(ctx, scene.lamp, look, W, this.S, this.time);
        if (layer) drawReflection(ctx, layer.canvas, scene.ground, W, H, this.time);
        this.fingers.draw(ctx);
    }
}
