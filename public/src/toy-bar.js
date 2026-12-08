import { createToybar, registerControl } from "../vendor/toybar/index.js";
import { HELP, SETTINGS, barItems } from "./controls.js";
import { menuHeading, yoursPreview } from "./menu-parts.js";
import { saveMix } from "./mix.js";
import { kindPicker } from "./picker.js";
import { wordsInput } from "./words-input.js";

const OWN = ["yours", "words"]; // kinds made in Make your own

// The toy's toolbar: our own controls, the items, and what each change does.
export function makeBar(toy, host) {
    const linked = new URLSearchParams(location.search).has("kind"); // read before the bar tidies the address
    const mix = { get: () => toy.mix, set: (ids) => saveMix((toy.mix = ids)) };
    registerControl("kind", (item, api) => kindPicker(item, api, toy.previews, mix));
    registerControl("words", (item, api) => wordsInput(item, api, (tryOne) => toy.useOwn("words", tryOne)));
    registerControl("heading", menuHeading);
    registerControl("yours", (item, api) =>
        yoursPreview(item, api, toy.previews, (tryOne) => toy.useOwn("yours", tryOne)),
    );

    const bar = createToybar(host, {
        name: "Fireworks",
        hint: "Tap the sky for **fireworks**",
        help: HELP,
        url: "https://fireworks.beniamindan.com/",
        backdrop: toy.canvas,
        remember: true,
        readAddress: true,
        system: ["home", "sound", "help", "fullscreen", "share"],
        soundOn: true,
        items: barItems(),
    });
    bar.on("look", (id) => toy.setLook(id));
    bar.on("show", () => toy.bigShow());
    bar.on("reset", () => {
        for (const [id, value] of Object.entries(SETTINGS)) bar.set(id, value);
        bar.toast("Settings are back to normal");
    });
    bar.on("sound", (on) => toy.sound.set(on));
    for (const id of ["wind", "distance", "slow"]) bar.on(id, () => toy.applySettings());
    for (const id of ["shape", "layers", "effect", "changes"]) bar.on(id, () => toy.previews.paintYours(toy.design));
    toy.sound.on = bar.get("sound") === true; // audio itself waits for the first tap

    // A visit starts on the ready-made fireworks, even if you left on your own,
    // unless a shared link asks for your own.
    if (OWN.includes(bar.get("kind")) && !linked) bar.set("kind", "mix");

    // Long choices wrap in the phone sheet once the font is in (see menus.css).
    document.fonts.ready.then(() => document.documentElement.classList.add("font-ready"));
    return bar;
}
