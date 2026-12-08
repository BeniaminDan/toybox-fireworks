import { MOST_LETTERS, cleanWords } from "./letters.js";
import { useButton } from "./menu-parts.js";

const STYLESHEET = new URL("../menus.css", import.meta.url);

// A toolbar box for typing the words a "Your words" shell writes, and a button to use them.
export function wordsInput(item, api, use) {
    const wrap = document.createElement("div");
    wrap.className = "words";
    const field = document.createElement("label");
    field.className = "words-field";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STYLESHEET;
    const label = document.createElement("span");
    label.textContent = item.label;
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = MOST_LETTERS;
    input.placeholder = "Hello";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.addEventListener("input", () => api.set(input.value));
    const button = useButton(api, use);
    // Enter uses them and puts the box away, so the next tap goes to the sky.
    input.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        input.blur();
        button.click();
    });
    input.addEventListener("change", () => (input.value = cleanWords(input.value)));
    field.append(label, input);
    wrap.append(link, field, button);
    return {
        el: wrap,
        show(value) {
            if (document.activeElement !== input && input.getRootNode().activeElement !== input) {
                input.value = typeof value === "string" ? value : "";
            }
        },
    };
}
