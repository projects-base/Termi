import { describe, expect, it } from "vitest";
import { MAX_TAB_NAME, normalizeTabName } from "./tabs.js";

describe("normalizeTabName", () => {
    it("trims surrounding whitespace", () => {
        expect(normalizeTabName("  api  ", "Terminal 1")).toBe("api");
    });

    it.each(["", "   ", null, undefined])("falls back to the default name for %j", (input) => {
        expect(normalizeTabName(input, "Terminal 1")).toBe("Terminal 1");
    });

    it("collapses newlines, tabs and runs of spaces into one space", () => {
        expect(normalizeTabName("a\nb\tc   d", "T")).toBe("a b c d");
    });

    it("caps the name at MAX_TAB_NAME characters", () => {
        expect(MAX_TAB_NAME).toBe(30);
        expect(normalizeTabName("x".repeat(40), "T")).toBe("x".repeat(30));
    });

    it("counts characters, not UTF-16 units, so an emoji is never split", () => {
        const name = normalizeTabName("🚀".repeat(31), "T");
        expect(Array.from(name)).toHaveLength(30);
        expect(name).toBe("🚀".repeat(30));
    });
});
