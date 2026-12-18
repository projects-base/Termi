# Rename a tab — design

Date: 2026-12-18 · Size: small change · Target: next release (7.6.0)

## Intent

Let the user give a terminal tab their own name instead of "Terminal N", so several open tabs
(a server, a build, a git shell) can be told apart at a glance.

## Goals

- Rename a tab in place, in the tab bar.
- Three ways in: double-click the tab title, right-click the tab → **Rename tab**, or a shortcut.
- Enter or clicking away saves; Escape cancels.

## Non-goals (this release)

- **Persisting names across restarts.** Tabs are not restored on launch today, so a saved name would have
  nowhere to go. Wanted later, together with tab restore.
- Auto-naming tabs after the folder or the running program.
- Tab colours or icons.

## Anti-goals

- Keys typed into the name box leaking into the shell, or triggering global shortcuts (Ctrl+L, Ctrl+K, …).
- A rename being lost when the shell restarts (changing the shell in Settings restarts every tab).

## Approaches

1. **Inline edit** — the title turns into a text box inside the tab. Familiar (VS Code, Windows Terminal),
   no extra chrome. Costs some care to keep keystrokes away from xterm and the global shortcut handler.
2. **Pop-up dialog** with a text box. Simplest isolation of keystrokes, but heavy for one word and against
   Termi's direction of removing chrome.
3. **Right-click only**, inline edit. Smallest, but undiscoverable and no keyboard path.

**Picked: 1 (inline edit)** — fastest in daily use and matches the app's lightweight UI.

## Decided

- The name lives on the tab object in `App.svelte` (`name`, already separate from the backend session `id`
  and stable across shell restarts because the tab keeps its `key`). Frontend-only; no Go changes.
- Name rules, as a pure function `normalizeTabName(input, fallback)`:
  - trim whitespace; collapse internal newlines/tabs to a space;
  - empty → the tab's original default name ("Terminal N"), which the tab keeps as `defaultName`;
  - cap at 30 characters. Display truncates with "…" via CSS; the full name shows as a tooltip.
- Right-click on a tab opens the existing `ContextMenu` with **Rename tab** and **Close tab**.
- While the name box has focus, the global shortcut handler ignores every key so typing a name
  cannot clear the terminal or open panels; Enter/Escape are handled by the box itself.
- After saving or cancelling, focus returns to that tab's terminal.
- Only one tab can be in edit mode at a time; switching tabs while editing saves the edit.

## My calls (check these)

- **Shortcut: Ctrl+Shift+F2**, not plain F2. Termi's shortcuts are captured before xterm sees the key, and
  plain F2 is PSReadLine's "switch prediction view" in PowerShell, so stealing it would break that for
  PowerShell users. Listed in the shortcut table, so F1 shows it automatically.
- 30-character cap.
- Tests: add Vitest to the frontend (dev dependency only) for `normalizeTabName` and the shortcut guard;
  the click/keyboard flow is checked by hand in `wails dev`.

## Docs

- README: tab row in the usage table and the shortcut list.
- CHANGELOG: entry under the next version, written for the user.

## Left to the builder

- Exact markup/CSS of the edit box (match `.tab-title` font and height so the tab does not jump).
- Where `normalizeTabName` lives (a small `tabs.js` module next to `ptyWriter.js` is the expected spot).
