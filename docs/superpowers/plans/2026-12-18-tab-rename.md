# Rename a Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the user rename a terminal tab in place (double-click, right-click → Rename tab, Ctrl+Shift+F2), for the
current session only.

**Architecture:** Frontend-only. Pure name rules live in a new `frontend/src/tabs.js`; the shortcut table gains a
`renameTab` entry and the global key handler learns to stand aside while a text field marked
`data-shortcuts="off"` has focus. `App.svelte` owns edit state and renders an `<input>` in place of the title.

**Tech Stack:** Svelte 3, Vite 3, xterm.js 5, Wails v2 (Go backend untouched). New dev dependency: Vitest.

**Spec:** `docs/superpowers/specs/2026-12-18-tab-rename-design.md`

## Global Constraints

- Frontend-only; no Go changes, nothing written to `settings.json`.
- Shortcut is `Ctrl+Shift+F2` (not plain F2 — PSReadLine uses it).
- Max name length 30; empty/whitespace name → the tab's default "Terminal N".
- Name must survive `RestartTerminal` (tab keeps its `key`; `name` is never derived from `id`).
- Vitest is a devDependency only; `npm run build` output must not change in kind.
- Line length 130.

## Review Focus

- Typing a name containing `l`, `k`, `f` with Ctrl/Ctrl+Shift held must not clear the terminal or open panels —
  covered by the `shouldHandleShortcut` test in Task 2.
- Pasting a multi-line string into the name box → one line, ≤ 30 chars — covered by `normalizeTabName` tests in Task 1.
- Closing the tab being edited (Ctrl+Shift+W from elsewhere / shell `exit`) must not throw — manual check in Task 3.
- Changing the shell in Settings after renaming keeps the name — manual check in Task 3.
- Blur caused by Enter must not commit twice / Escape followed by blur must not commit — handled by clearing
  `editingKey` before acting; manual check in Task 3.

---

### Task 1: Name rules + test runner

**Files:**
- Create: `frontend/src/tabs.js`
- Create: `frontend/src/tabs.test.js`
- Modify: `frontend/package.json` (add `"test": "vitest run"`, devDependency `vitest` compatible with Vite 3 — `^0.34`)

**Interfaces:**
- Produces: `export const MAX_TAB_NAME = 30;` and
  `export function normalizeTabName(input: string | null | undefined, fallback: string): string`

- [ ] **Step 1: Write failing tests** in `tabs.test.js`:
  - `normalizeTabName("  api  ", "Terminal 1") === "api"`
  - `normalizeTabName("", "Terminal 1") === "Terminal 1"`; same for `"   "`, `null`, `undefined`
  - `normalizeTabName("a\nb\tc", "T") === "a b c"` (runs of whitespace collapse to one space)
  - `normalizeTabName("x".repeat(40), "T").length === 30`
  - `normalizeTabName("é".repeat(31), "T")` has length 30 (cuts by character, not byte)
- [ ] **Step 2:** `cd frontend && npm install -D vitest@^0.34 && npm test` → FAIL, `normalizeTabName` not exported.
- [ ] **Step 3:** Implement in `tabs.js` (trim, collapse `\s+`, slice to `MAX_TAB_NAME` with `Array.from` for code points).
- [ ] **Step 4:** `npm test` → all PASS.
- [ ] **Step 5:** Commit `frontend/package.json frontend/package-lock.json frontend/src/tabs.js frontend/src/tabs.test.js`
  — "Add tab-name rules and a frontend test runner".

### Task 2: Shortcut entry + guard while typing a name

**Files:**
- Modify: `frontend/src/shortcuts.js`
- Create: `frontend/src/shortcuts.test.js`

**Interfaces:**
- Produces: `SHORTCUTS` entry `{ id: "renameTab", group: "Tabs", keys: "Ctrl+Shift+F2", label: "Rename current tab" }`;
  `export function shouldHandleShortcut(target: EventTarget | null): boolean` — false when `target` is an element whose
  `closest('[data-shortcuts="off"]')` is non-null; `registerShortcuts`' `onKeyDown` returns early when it is false
  (before the Alt+1–9 branch too).

- [ ] **Step 1: Write failing tests** (Vitest, `// @vitest-environment jsdom`, add `jsdom` devDependency):
  - `shouldHandleShortcut(null) === true`; a plain `<div>` → true
  - `<input data-shortcuts="off">` → false; a child of `<div data-shortcuts="off">` → false
  - `SHORTCUTS.find(s => s.id === "renameTab").keys === "Ctrl+Shift+F2"`
  - `registerShortcuts({ clearTerminal: spy })`, dispatch `keydown` Ctrl+L on an `<input data-shortcuts="off">` attached
    to `document.body` → spy not called; same on `document.body` → called once. Unbind after each test.
- [ ] **Step 2:** `npm test` → FAIL (`shouldHandleShortcut` missing / no entry).
- [ ] **Step 3:** Implement the export, the guard in `onKeyDown`, and the table entry.
- [ ] **Step 4:** `npm test` → all PASS.
- [ ] **Step 5:** Commit — "Keep shortcuts away from a field that is being typed in, and add Rename tab".

### Task 3: Inline rename in the tab bar

**Files:**
- Modify: `frontend/src/App.svelte` (tab creation ~line 252, tab bar ~line 1401, shortcut handlers ~line 642, new
  `handleTabContext` next to `handleTerminalContext` ~line 1195)
- Modify: `frontend/src/style.css` (`.tab-title-input` next to `.tab-title`, both `.tab` blocks if they differ)

**Interfaces:**
- Consumes: `normalizeTabName`, `MAX_TAB_NAME` (Task 1); `renameTab` id and `data-shortcuts="off"` contract (Task 2).
- Produces (inside App.svelte): tab objects gain `defaultName: string`; state `let editingKey: string | null`;
  functions `startRename(key)`, `commitRename(key, value)`, `cancelRename()`, `handleTabContext(e, tab)`.

- [ ] **Step 1:** On creation set `defaultName` equal to the initial `name`.
- [ ] **Step 2:** In the tab bar, when `t.key === editingKey` render
  `<input class="tab-title-input" data-shortcuts="off" maxlength={MAX_TAB_NAME} value={t.name}>` (autofocus + select all
  via an action); else the existing span with `title={t.name}` and `on:dblclick={() => startRename(t.key)}`.
  Input: Enter → `commitRename`, Escape → `cancelRename`, blur → `commitRename`; stop `click`/`dblclick` propagation so
  the tab does not switch. Clear `editingKey` *before* acting so the blur after Enter/Escape is a no-op. After either,
  focus the tab's terminal.
- [ ] **Step 3:** `commitRename` sets `name = normalizeTabName(value, tab.defaultName)` and reassigns `tabs = tabs`;
  missing tab (closed meanwhile) → just clear `editingKey`.
- [ ] **Step 4:** `on:contextmenu={(e) => handleTabContext(e, t)}` on `.tab`, items: "Rename tab" (shortcut
  `Ctrl+Shift+F2`) and "Close tab" (`Ctrl+Shift+W`), reusing the existing `ContextMenu` state.
- [ ] **Step 5:** Add `renameTab: () => startRename(activeTab.key)` to the handlers passed to `registerShortcuts`;
  `switchTab` and `closeTab` clear `editingKey` (switch commits first).
- [ ] **Step 6:** `npm test` (still green) and `cd frontend && npm run build` → succeeds with no new Svelte warnings.
- [ ] **Step 7: Manual check in `wails dev`:** double-click, right-click, Ctrl+Shift+F2 each enter edit mode; Enter saves;
  Escape restores; empty → "Terminal N"; Ctrl+L while typing does not clear; long name shows "…" and full tooltip;
  rename then change shell in Settings → name kept; close the tab while editing → no console error.
- [ ] **Step 8:** Commit — "Rename a tab by double-clicking it".

### Task 4: Docs and version

**Files:** `README.md`, `CHANGELOG.md`, `wails.json` (`productVersion` → `7.6.0`)

- [ ] **Step 1:** README: add "Rename tab | Double-click the tab, right-click → Rename tab, or Ctrl+Shift+F2" to the usage
  table and the shortcuts table; note names last until Termi closes. Update `7.5.0` file names to `7.6.0`.
- [ ] **Step 2:** CHANGELOG: `## 7.6.0 — <release date>` / `### Added` / user-facing entry for tab renaming.
- [ ] **Step 3:** `go test ./...` → PASS (changelog tests parse the new heading).
- [ ] **Step 4:** Commit with the spec and plan — "Rename tabs, and bump to 7.6.0".
