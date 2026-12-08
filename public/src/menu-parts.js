const STYLESHEET = new URL("../menus.css", import.meta.url);

function make(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
}

function withStyles(node) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STYLESHEET;
    node.prepend(link);
    return node;
}

// A title that splits a menu into parts. On phones, where every menu sits in one sheet,
// the titles say which menu each part came from.
export function menuHeading(item) {
    const heading = make("p", "menu-heading", item.label);
    return { el: withStyles(heading), show() {} };
}

// The picture of your own firework, which follows every change, and a button to use it.
export function yoursPreview(item, api, previews, use) {
    const wrap = make("div", "yours");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 104;
    canvas.setAttribute("aria-hidden", "true");
    const note = make("p", "", item.label);
    wrap.append(canvas, note, useButton(api, use));

    const redraw = () => previews.drawInto(canvas, "yours");
    redraw();
    api.onCleanup(previews.listen(redraw));
    return { el: withStyles(wrap), show() {} };
}

// "Use it" for something made in Make your own. In the laptop menu it also sends one up
// straight away; the phone sheet covers the sky, so there it only switches.
export function useButton(api, use) {
    const button = make("button", "pill action-outline", "Use it");
    button.type = "button";
    button.addEventListener("click", () => {
        api.closePopovers();
        use(api.where !== "sheet");
    });
    return button;
}
