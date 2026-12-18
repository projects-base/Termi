// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { SHORTCUTS, registerShortcuts, shouldHandleShortcut } from "./shortcuts.js";

function el(html) {
    const host = document.createElement("div");
    host.innerHTML = html;
    document.body.appendChild(host);
    return host.firstElementChild;
}

function ctrlL(target) {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: "l", ctrlKey: true, bubbles: true, cancelable: true }));
}

afterEach(() => {
    document.body.innerHTML = "";
});

describe("shouldHandleShortcut", () => {
    it("handles keys with no target or on an ordinary element", () => {
        expect(shouldHandleShortcut(null)).toBe(true);
        expect(shouldHandleShortcut(el("<div></div>"))).toBe(true);
    });

    it("stands aside for a field marked data-shortcuts=off", () => {
        expect(shouldHandleShortcut(el('<input data-shortcuts="off">'))).toBe(false);
    });

    it("stands aside for anything inside a data-shortcuts=off container", () => {
        const box = el('<div data-shortcuts="off"><span></span></div>');
        expect(shouldHandleShortcut(box.querySelector("span"))).toBe(false);
    });
});

describe("renameTab shortcut", () => {
    it("is Ctrl+Shift+F2 in the Tabs group", () => {
        const entry = SHORTCUTS.find((s) => s.id === "renameTab");
        expect(entry).toMatchObject({ group: "Tabs", keys: "Ctrl+Shift+F2" });
        expect(entry.manual).toBeFalsy();
    });
});

describe("registerShortcuts", () => {
    it("does not run a shortcut typed into a field marked data-shortcuts=off", () => {
        const clearTerminal = vi.fn();
        const unbind = registerShortcuts({ clearTerminal });
        try {
            ctrlL(el('<input data-shortcuts="off">'));
            expect(clearTerminal).not.toHaveBeenCalled();
            ctrlL(document.body);
            expect(clearTerminal).toHaveBeenCalledTimes(1);
        } finally {
            unbind();
        }
    });

    it("does not jump tabs on Alt+1 typed into a field marked data-shortcuts=off", () => {
        const switchTab = vi.fn();
        const unbind = registerShortcuts({ switchTab });
        try {
            const input = el('<input data-shortcuts="off">');
            input.dispatchEvent(new KeyboardEvent("keydown", { key: "1", altKey: true, bubbles: true }));
            expect(switchTab).not.toHaveBeenCalled();
        } finally {
            unbind();
        }
    });
});
