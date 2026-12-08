import { GROUPS } from "./kinds.js";

const STYLESHEET = new URL("../picker.css", import.meta.url);
const MIX = { id: "mix", name: "Mix", note: "A different one each time" };
const READY = [MIX, ...GROUPS.flatMap((group) => group.kinds)];
const OWN = [
    { id: "yours", name: "Your firework" },
    { id: "words", name: "Your words" },
];
const nameOf = (id) => [...READY, ...OWN].find((choice) => choice.id === id)?.name ?? "Mix";

export const KIND_IDS = [...READY, ...OWN].map((choice) => choice.id);

function make(tag, className, attributes = {}) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
}

function picture(size) {
    const canvas = make("canvas", "kind-picture", { "aria-hidden": "true" });
    canvas.width = canvas.height = size * 2;
    return canvas;
}

function textButton(label, onClick) {
    const button = make("button", "kind-link", { type: "button" });
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
}

// A toolbar control for choosing a ready-made kind of firework. In the bar it's a pill
// showing the chosen one, which opens all of them in groups; in the phone sheet, the
// groups themselves. "Choose what's in Mix" turns the cells into switches for your Mix.
// Your own firework and words are made and chosen in Make your own instead.
export function kindPicker(item, api, previews, mix) {
    const wrap = make("div", "kind-picker");
    wrap.append(make("link", "", { rel: "stylesheet", href: STYLESHEET }));
    const list = make("div", "kind-list", { role: "group", "aria-label": item.label ?? "Kind" });
    let choosing = null; // the ids in Mix while you choose them

    const cells = new Map();
    const cellFor = (choice) => {
        const title = choice.note ?? (choice.jp ? `${choice.name} (${choice.jp})` : choice.name);
        const button = make("button", "kind-cell", { type: "button", title });
        const label = make("span");
        label.textContent = choice.name;
        button.append(picture(40), label);
        if (choice.tool) button.classList.add("kind-tool"); // a sparkler can't go in Mix
        button.addEventListener("click", () => (choosing ? flip(choice.id) : pick(choice)));
        cells.set(choice.id, button);
        return button;
    };
    const section = (heading, choices, ...extras) => {
        const top = make("div", "kind-top");
        const title = make("p", "kind-heading");
        title.textContent = heading;
        top.append(title, ...extras);
        const grid = make("div", "kind-grid");
        grid.append(...choices.map(cellFor));
        list.append(top, grid);
        return top;
    };

    const count = make("p", "kind-count");
    const choose = textButton("Choose what's in Mix", () => startChoosing());
    const all = textButton("All", () => keep(READY.slice(1).map((choice) => choice.id)));
    const none = textButton("None", () => keep([]));
    const done = textButton("Done", () => stopChoosing());
    done.classList.add("strong");
    section("Mix", [MIX], choose, count, all, none, done);
    cells.get("mix").classList.add("kind-mix");
    for (const group of GROUPS) section(group.name, group.kinds);

    function pick(choice) {
        api.set(choice.id);
        api.tick();
        api.closePopovers();
        if (choice.jp) api.toast(`${choice.name}: “${choice.jp}” in Japan`);
    }

    function startChoosing() {
        choosing = [...mix.get()];
        list.classList.add("choosing");
        showChoosing();
    }

    function flip(id) {
        if (id === "mix" || cells.get(id).classList.contains("kind-tool")) return;
        keep(choosing.includes(id) ? choosing.filter((other) => other !== id) : [...choosing, id]);
        api.tick();
    }

    // Every change is kept straight away, so closing the panel loses nothing.
    function keep(ids) {
        choosing = ids;
        if (ids.length) mix.set(ids);
        showChoosing();
    }

    function showChoosing() {
        for (const [id, button] of cells) button.setAttribute("aria-pressed", String(choosing.includes(id)));
        count.textContent = choosing.length ? `${choosing.length} in your Mix` : "Tap the ones you want";
        done.disabled = choosing.length === 0;
    }

    function stopChoosing() {
        choosing = null;
        list.classList.remove("choosing");
        api.set("mix");
        show(api.get());
        api.closePopovers();
        api.toast(`Mix has ${mix.get().length} kinds`);
    }

    let pill = null;
    if (api.where === "bar") {
        pill = make("button", "pill kind-pill", { type: "button", "aria-haspopup": "true", "aria-expanded": "false" });
        pill.append(picture(22), make("span"));
        const panel = make("div", "popover panel kind-panel", { role: "dialog", "aria-label": "Kinds of firework" });
        panel.append(list);
        api.addPopover(panel);
        pill.addEventListener("click", () => api.togglePopover(pill, panel));
        wrap.append(pill);
    } else {
        wrap.append(list);
    }

    const redraw = () => {
        for (const [id, button] of cells) previews.drawInto(button.querySelector("canvas"), id);
        if (pill) previews.drawInto(pill.querySelector("canvas"), api.get());
    };
    api.onCleanup(previews.listen(redraw));
    redraw();

    function show(value) {
        if (choosing) return;
        for (const [id, button] of cells) button.setAttribute("aria-pressed", String(id === value));
        if (!pill) return;
        pill.querySelector("span").textContent = nameOf(value);
        pill.setAttribute("aria-label", `Kind of firework: ${nameOf(value)}`);
        previews.drawInto(pill.querySelector("canvas"), value);
    }

    return { el: wrap, show };
}
