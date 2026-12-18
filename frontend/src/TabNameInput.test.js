// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import TabNameInput from "./TabNameInput.svelte";

let component;
let host;

function mount(value = "Terminal 1") {
    host = document.createElement("div");
    document.body.appendChild(host);
    component = new TabNameInput({ target: host, props: { value } });
    return host.querySelector("input");
}

function paste(input, text) {
    const e = new Event("paste", { bubbles: true, cancelable: true });
    e.clipboardData = { getData: () => text };
    input.dispatchEvent(e);
    return e;
}

afterEach(() => {
    component?.$destroy();
    document.body.innerHTML = "";
});

describe("TabNameInput", () => {
    it("opens focused with the old name selected and shortcuts off", () => {
        const input = mount("api");
        expect(document.activeElement).toBe(input);
        expect(input.value.slice(input.selectionStart, input.selectionEnd)).toBe("api");
        expect(input.dataset.shortcuts).toBe("off");
    });

    it("pastes several lines as one line with the words kept apart", () => {
        const input = mount("");
        const e = paste(input, "npm run dev\r\nnpm test");
        expect(e.defaultPrevented).toBe(true);
        expect(input.value).toBe("npm run dev npm test");
    });

    it("cuts what is typed or pasted to 30 characters, counting an emoji as one", () => {
        const input = mount("");
        input.value = "🚀".repeat(31);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        expect(Array.from(input.value)).toHaveLength(30);
    });

    it("commits the typed value on Enter and on blur, and cancels on Escape", () => {
        const input = mount("old");
        const commit = vi.fn();
        const cancel = vi.fn();
        component.$on("commit", (e) => commit(e.detail));
        component.$on("cancel", cancel);

        input.value = "new";
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        input.dispatchEvent(new Event("blur"));
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

        expect(commit.mock.calls).toEqual([[{ value: "new", viaKey: true }], [{ value: "new", viaKey: false }]]);
        expect(cancel).toHaveBeenCalledTimes(1);
    });

    it("keeps right-click inside the box, so the tab's own menu does not replace the edit menu", () => {
        const input = mount();
        const onTabMenu = vi.fn();
        host.addEventListener("contextmenu", onTabMenu);
        const e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
        input.dispatchEvent(e);
        expect(onTabMenu).not.toHaveBeenCalled();
        expect(e.defaultPrevented).toBe(false);
    });
});
