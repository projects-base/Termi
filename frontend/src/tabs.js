/** The longest name a tab can have, in characters. Longer names are cut, and the tab bar ellipsises what does not fit. */
export const MAX_TAB_NAME = 30;

/**
 * Turn what the user typed into a tab name: one line, trimmed, at most MAX_TAB_NAME characters.
 * An empty result gives the tab back its default name ("Terminal N").
 *
 * @param {string | null | undefined} input what was typed or pasted
 * @param {string} fallback the tab's default name
 * @returns {string}
 */
export function normalizeTabName(input, fallback) {
    const name = (input ?? "").replace(/\s+/g, " ").trim();
    if (!name) return fallback;
    // Array.from splits by code point, so a cut never leaves half of an emoji behind.
    return Array.from(name).slice(0, MAX_TAB_NAME).join("");
}
