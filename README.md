<p align="center">
  <img src="assets/banner.svg" alt="Termi" width="700" />
</p>

<p align="center">
  <strong>A modern, feature-rich terminal for Windows</strong> — built with Go, Svelte, and xterm.js
</p>

<p align="center">
  <a href="https://github.com/projects-base/Termi/actions/workflows/build-installer.yml"><img src="https://github.com/projects-base/Termi/actions/workflows/build-installer.yml/badge.svg" alt="Build Installer" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Windows%2010%2F11-blue?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/go-1.23-00ADD8?style=flat-square&logo=go" alt="Go" />
  <img src="https://img.shields.io/badge/svelte-3.49-FF3E00?style=flat-square&logo=svelte" alt="Svelte" />
  <img src="https://img.shields.io/badge/wails-2.12-412991?style=flat-square" alt="Wails" />
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="License" />
</p>

---

Termi replaces the classic Windows Command Prompt with a sleek, modern interface. It features **multi-tab support**, an integrated file explorer, breadcrumb navigation, command history, terminal search, auto-complete, and more.

## Download & Run

### Option 1: Download the .exe (no install needed)

1. Go to the [Releases](https://github.com/projects-base/Termi/releases) page
2. Download `termi.exe` from the latest release
3. Double-click to run — that's it

No installer, no setup, no dependencies. Just a single `.exe` file. Works on Windows 10 and 11.

> **Note:** On first launch, Windows SmartScreen may show a warning since the app isn't code-signed. Click **"More info"** then **"Run anyway"**.

### Option 2: Build from source

Requires Go 1.23+, Node.js 18+, and Wails CLI 2+.

```powershell
# Install Wails CLI (one-time)
go install github.com/wailsapp/wails/v2/cmd/wails@latest

# Clone and build
git clone https://github.com/projects-base/Termi.git
cd Termi
wails build
```

The compiled `termi.exe` is in `build/bin/`. Run it directly.

### Creating a Release (Installers)

If you want to distribute Termi to others with an official `.exe` Windows Installer:

1. **Install NSIS Compiler**: Wails generates installers using NSIS. You must install it first: `scoop install nsis` (or download it manually).
2. **Execute Automated Build Pipeline**: Run the included PowerShell pipeline script.
```powershell
.\build_release.ps1
```
This script will:
- Read your exact version configuration from `wails.json`.
- Spin up the Wails NSIS installer-compiler.
- Generate and auto-rename your binaries dynamically into `build/bin/` (e.g. `Termi-v7.6.0.exe` and `Termi-v7.6.0-setup.exe`).

### Windows SmartScreen ("Safe to Run")
Like all Windows applications downloaded from the web, end-users will be presented with a blue **"Windows protected your PC"** popup natively. To bypass this, Windows **strictly requires** you to physically cryptographically sign the `Termi-v7.6.0-setup.exe` executable using a purchased **Authenticode EV (Extended Validation) Code Signing Certificate** (from authorities like DigiCert, Sectigo, etc.).

Once you purchase a certificate, you can securely sign the installer using the Windows SDK:
```powershell
signtool sign /tr http://timestamp.digicert.com /td sha256 /fd sha256 /f mycert.pfx /p password build/bin/Termi-v7.6.0-setup.exe
```

### Building Installers on GitHub Actions

You do not have to build locally. [`.github/workflows/build-installer.yml`](.github/workflows/build-installer.yml)
runs the same `build_release.ps1` pipeline on a `windows-latest` runner, so CI and
your machine cannot drift apart.

The workflow runs in three stages, so a mistake is caught before it costs a build:

| Job | Runner | What it does |
|---|---|---|
| **Check version** | `ubuntu-latest` | Reads `info.productVersion` from `wails.json` and, on a tag, verifies the tag agrees with it |
| **Windows installer** | `windows-latest` | `go test ./...`, then `build_release.ps1`, then SHA256 checksums |
| **Publish release** | `ubuntu-latest` | Tags only — attaches the installer, the portable exe and `SHA256SUMS.txt` to a GitHub release |

| Trigger | What happens |
|---|---|
| Push or PR to `master` | Builds and tests, uploads the output as a workflow artifact (kept 30 days) |
| Push a `v*` tag | Builds, then publishes a GitHub release with both `.exe` files and checksums |
| **Run workflow** button | Same as a `master` push, on demand |

To cut a release:

1. Bump `info.productVersion` in `wails.json`, then commit.
2. Tag and push: `git tag v7.5 && git push --tags`
3. The workflow builds and publishes the release.

The installer filename is derived from `wails.json`, **not** from the tag, so the
**Check version** job verifies the two agree before anything is built. Tags are
compared on a zero-padded normal form, so the two-part `v7.5` used in this repo
matches a `productVersion` of `7.5.0`; tagging `v7.6` against `7.5.0` fails in
seconds rather than after a full Windows build. A tag carrying a suffix
(`v5.1-beta1`) is published as a prerelease.

Other things the workflow guarantees:

- The Wails CLI version is read from `go.mod`, so the CLI that regenerates the
  NSIS templates always matches the Wails the app is compiled against.
- Tag runs are never cancelled mid-publish by a later push.
- Re-running a tag updates the existing release instead of failing.
- Release notes spell out that the portable `.exe` and the installer are separate
  — running the portable build does **not** upgrade an installed copy.

To build without tagging, open the **Actions** tab, pick **Build Installer**, and
use **Run workflow** — the installer lands under the run's **Artifacts**.

### Development

```powershell
wails dev
```

Hot-reloads both Go backend and Svelte frontend on file changes.

## Usage

### Terminal

Termi runs PowerShell via Windows ConPTY. Everything you can do in a normal terminal works here.

| Action | How |
|---|---|
| Open new tab | Click **+** in the tab bar, or **Ctrl+Shift+T** |
| Close tab | Click **✕** on the tab, or **Ctrl+Shift+W** |
| Switch tabs | Click the tab title, **Ctrl+Tab** / **Ctrl+Shift+Tab**, or **Alt+1**–**Alt+9** |
| Rename tab | Double-click the tab title, right-click the tab → **Rename tab**, or **Ctrl+Shift+F2**. **Enter** saves, **Escape** cancels, an empty name goes back to *Terminal N*. Names last until Termi closes |
| Run a command | Type in the bottom command bar, press **Enter** |
| Multi-line input | **Shift+Enter** in the command bar |
| Copy selection | **Ctrl+C** (when text is selected), or Right-click > Copy |
| Auto-Copy | Highlight text in the terminal and it lands on the clipboard once the selection settles (**Copy-on-Select**) |
| Paste | **Ctrl+Shift+V** or right-click > Paste |
| Clear screen | **Ctrl+L** |
| Search output | **Ctrl+F**, then Enter/Shift+Enter to navigate matches |
| Select all | **Ctrl+Shift+A**, or right-click > Select All |
| Change shell (PowerShell / CMD / WSL) | **Ctrl+,** > Shell |
| Set the folder new terminals open in | **Ctrl+,** > Startup Folder |
| See the version / check for updates | Title bar, or **Ctrl+,** footer |
| Hear about a new version | A bar above the tabs, a few seconds after launch |
| Install a new version | **Download and install** on that bar |
| See what changed | **What's new**, on that bar or in **Ctrl+,** |
| Undo / redo in the command bar | **Ctrl+Z** / **Ctrl+Y** (or **Ctrl+Shift+Z**) |
| Put a file's path in the command | Drag it onto the command bar, or copy it and press **Ctrl+V** there |
| See every shortcut | **F1**, or the keyboard icon in the tab bar |

### File Explorer

The right panel shows the file tree for the current directory.

| Action | How |
|---|---|
| Expand/collapse folder | Single-click the folder |
| Open file in default app | Double-click the file |
| Create new folder | Click the folder+ icon in the nav bar |
| Rename file/folder | Right-click > Rename |
| Delete file/folder | Right-click > Delete |
| Copy path | Right-click > Copy Path |
| Open folder in terminal | Right-click > Open in Terminal |
| Drag file to terminal | Drag from explorer, drop on terminal to paste path |
| Filter files | Type in the filter box above the tree |

### Navigation

The nav bar at the top of the explorer provides directory navigation.

| Button | Action |
|---|---|
| **<** | Go back to previous directory |
| **>** | Go forward |
| **^** | Go up to parent directory |
| **Breadcrumb segments** | Click any segment to jump to that directory |
| **Double-click breadcrumbs** | Copy the full path to clipboard |
| **Pencil icon** | Edit the path manually |
| **Pin icon** | Toggle pin mode (see below) |
| **Clock icon** | Open the recent folders list (**Ctrl+Shift+R**) |

### Pin Mode

Pin mode is **on by default**. When pinned:

- The explorer navigates **independently** -- terminal `cd` commands don't change the explorer
- All explorer navigation (back, forward, up, breadcrumbs, new folder) works normally
- Only the terminal is unaffected by explorer actions

Click the pin icon to **unpin** -- the explorer and terminal will sync: navigating in the explorer also runs `cd` in the terminal, and `cd` in the terminal updates the explorer.

### Command History

Press **Ctrl+K** to open the history panel. It shows all previously run commands (most recent first). Click any command to paste it into the command bar. Use the filter input to search, or click "Clear" to wipe history.

### Recent Folders

Press **Ctrl+Shift+R** (or click the clock icon in the tab bar or the explorer nav)
to see every folder you have worked in, newest first, with how long ago you were
there. Click one to open it in the explorer, or use the **cd** button on the row to
change the active terminal into it. **copy** puts the path on the clipboard and
**✕** drops a single entry; **Clear** empties the list.

Folders are recorded whenever the explorer or the terminal moves into them, and
entries that no longer exist on disk are pruned automatically. The list lives in
`%APPDATA%/termi/recent.json` and holds the 50 most recent folders.

### Keyboard Shortcut Help

Press **F1** (or click the keyboard icon in the tab bar) for a searchable list of
every shortcut Termi understands, grouped by what it affects. The list is generated
from the same table that registers the shortcuts, so it is always accurate.

### Pasting Long Commands

Long or multi-line input is sent to the shell as a single ordered paste rather than
a burst of keystrokes: the backend feeds ConPTY in 512-byte chunks, serializes the
writes per tab, and — when the program in the foreground supports it — wraps the
block in a bracketed-paste sequence.

A single-line paste that ends in a newline still runs straight away. A multi-line
block drops its trailing newline, so the last line waits at the prompt for you to
look it over before pressing Enter.

### Settings

Press **Ctrl+,** or click the gear icon in the tab bar.

| Setting | Effect |
|---|---|
| **Font size** | Applies to every open terminal straight away (10–24px) |
| **Theme** | Dark or light, for both the app chrome and the terminal colours |
| **Shell** | PowerShell, CMD or WSL |
| **Startup folder** | Where new terminals open. **Browse** picks it, **Reset** goes back to your home folder |

Changing the shell restarts every tab on the new shell. Tabs keep their position
and their working directory — only the underlying session is replaced.

The panel's footer shows the running version and has a **Check for updates**
button; see [Version and updates](#version-and-updates).

### Where your data lives

Everything Termi remembers sits in `%APPDATA%\termi\`:

| File | Holds |
|---|---|
| `settings.json` | Font size, theme, shell, startup folder, update preferences |
| `history.txt` | Command history |
| `recent.json` | Recent folders |
| `attachments\` | Screenshots pasted into the command bar (see [Attaching files](#attaching-files)) |
| `updates\` | The installer for an update being applied; older ones are cleared out |

**Installing a new version does not touch any of it.** The installer only writes to
the install folder under `Program Files`, so your settings, history and recent
folders carry across an upgrade. Each setting is saved by reading the file,
changing the one value and writing it back through a rename, so a second Termi
window cannot undo a change made in the first one and an interrupted write cannot
leave a half-written file. Uninstalling clears the WebView2 cache
(`%APPDATA%\Termi.exe`) but leaves `%APPDATA%\termi\` in place, so reinstalling
later picks your settings back up.

### Attaching files

Typing a long path to check you have the right file is tedious, so you can hand
the file to Termi instead:

- **Drag** it from Explorer onto the command bar.
- **Copy** it in Explorer and press **Ctrl+V** with the command bar focused.
- **Paste a screenshot** straight from the clipboard.

Either way the file's quoted path is inserted at the cursor, so it becomes part
of whatever command you are building — `python clean.py "C:\data\sales.xlsx"`.
Drop onto the *terminal* instead and the path goes there, as before.

A chip appears above the command bar for each file. Click it to see inside:

| File | Preview |
|---|---|
| Images (png, jpg, gif, bmp, webp, svg, ico, avif) | Thumbnail |
| `.csv`, `.tsv` | First 20 rows as a table |
| `.xlsx`, `.xlsm` | First 20 rows of the first sheet, with the sheet name |
| Text, code, logs, json, xml, … | First 40 lines |
| Anything else | Name, size and date |

That is the point of the chips: to confirm the file is the one you meant before
you run anything against it. Spreadsheet dates are shown as dates rather than as
the serial numbers they are stored as, since `45000` identifies nothing.

Removing a chip removes its path from the command too, and the chips clear once
the command runs. **Ctrl+Z** undoes an insertion like any other edit.

Two details worth knowing. A file *copied* in Explorer is referenced where it
actually lives — Termi reads the real path from the Windows clipboard rather
than copying the file anywhere. A *pasted screenshot* has no file on disk at
all, so it is written to `%APPDATA%\termi\attachments\` first, as a PNG, and the
command points there; nothing deletes that folder for you. Termi asks
Windows for the bitmap rather than relying on the webview to hand it over,
because the webview does not always expose a pasted screenshot at all.

### Startup folder

Launched from the Start Menu or desktop shortcut, a Windows app inherits the
install folder as its working directory — which would drop you in
`C:\Program Files\Projects Base\Termi`. Termi ignores that and opens new
terminals in your home folder instead, or in whatever you set as the **Startup
folder** in Settings.

### Version and updates

The running version shows in two places:

- The window title bar — `Termi v7.6.0`
- **Settings** (**Ctrl+,**) — the footer, next to **Check for updates**

Both read the version from `wails.json`, which is embedded into the binary at build
time, so the title bar, the installer and the release tag can never disagree.

A few seconds after launch Termi checks GitHub for a newer release, once. It stays
silent unless there is one — being offline or rate limited is not worth a
notification.

When there is a newer version, a bar appears above the tabs naming it, the version
you are on and how long ago it was released. It is not a toast: it stays until you
act on it, because a notice that fades after five seconds is missed by anyone who
launched Termi and looked away.

| Button | What it does |
| --- | --- |
| **Download and install** | Fetches the installer, checks it, then installs it — see below |
| **What's new** | Opens the release page in your browser |
| **Skip this version** | Never mentions that release again — anything newer still gets a bar |
| **✕** | Hides it until the next launch |

#### Updating in place

**Download and install** does the whole thing from inside Termi, so there is no
browser, no Downloads folder and no hunting for the right file.

1. The installer for the new release is downloaded to `%APPDATA%\termi\updates\`,
   with progress on the bar.
2. It is hashed and compared against the `SHA256SUMS.txt` published with that
   release. A file that does not match is deleted, not run.
3. **Install and restart** closes Termi, runs the installer, and opens the new
   version.

Installing is a separate click from downloading on purpose: installing closes
Termi, and Termi is holding your shells, so when that happens is your call rather
than something that follows a download finishing mid-command.

Three things are worth knowing:

- **Windows will ask for permission.** The installer writes to `Program Files` and
  the system PATH, so it asks for elevation and Windows shows a UAC prompt. Nothing
  here suppresses that, and nothing should.
- **Termi has to close** for its own exe to be replaced. A small helper waits for it
  to exit, runs the installer, and starts the new build — and starts Termi again
  even if the install failed or you declined the prompt, so a refused update never
  leaves you without a terminal.
- **The check is integrity, not authorship.** The installer and its checksum come
  from the same release, so matching proves the download arrived intact and is the
  file the release lists. It cannot prove who built it; that needs the signed
  installer described under [Building](#building). Downloads are also pinned to
  GitHub hosts over HTTPS, including redirects.

If Termi is running as a portable exe rather than an installed copy, the bar offers
**View release** instead: updating would replace the installed copy somewhere else
and leave the one you are actually running untouched.

#### What's new

Changes are listed in [CHANGELOG.md](CHANGELOG.md), and Termi reads them to you
rather than making you go and find them:

- **The first launch after an update** shows what changed in the version you just
  got, so an update that installed itself does not land silently. Once per update,
  and never on a fresh install.
- **What's new** on the update bar shows a version's entry *before* you install
  it, fetched from the repository at that tag.
- **What's new** in Settings (**Ctrl+,**) shows this build's own entry any time.
  That one is embedded in the binary, so it works offline.

A release whose entry was never written falls back to the commit subjects for that
range, so the panel is never empty. Version bumps are left out of that list.

Turn the whole thing off with **Update notice** in Settings (**Ctrl+,**), which also
stops Termi contacting GitHub on its own; **Check for updates** in the Settings
footer still works whenever you want to look, and ignores a skipped version. The
skip is undone from the same place.

Termi does not download or install anything by itself; you pick up the new installer
from that page and run it, and your settings and history survive, as above.

### Auto-Complete

As you type in the command bar, suggestions appear from:
- Your command history
- Common commands (git, npm, go, docker, etc.)
- Files and folders in the current directory

Use **Arrow keys** to navigate, **Tab** or **Enter** to accept, **Escape** to dismiss.

### Notifications

When a command runs for longer than 10 seconds, a toast appears in the bottom-right
corner once it finishes, showing the elapsed time. Toasts also confirm a
copy-on-select and report input that could not be delivered to the shell.

If the shell exits on its own (you type `exit`), its tab closes with it, and Termi
opens a fresh one if that was the last tab.

## Keyboard Shortcuts

Press **F1** in the app for this list, searchable and always up to date.

| Shortcut | Action |
|---|---|
| **F1** | Show the keyboard shortcut list |
| **Ctrl+F** | Search in terminal output |
| **Ctrl+K** | Toggle command history panel |
| **Ctrl+Shift+R** | Toggle recent folders panel |
| **Ctrl+Shift+E** | Show / hide the file explorer |
| **Ctrl+,** | Open settings (font, theme, shell) |
| **Ctrl+L** | Clear terminal |
| **Ctrl+C** | Interrupt running process (SIGINT) *OR* Copy if text is currently highlighted |
| **Ctrl+Shift+C** | Force copy selected text |
| **Ctrl+Shift+V** | Paste from clipboard |
| **Ctrl+Shift+A** | Select all terminal output |
| **Ctrl+Shift+T** | New tab |
| **Ctrl+Shift+W** | Close the current tab |
| **Ctrl+Shift+F2** | Rename the current tab |
| **Ctrl+Tab** / **Ctrl+Shift+Tab** | Next / previous tab |
| **Alt+1** … **Alt+9** | Jump to a tab by position |
| **Ctrl+Z** | Undo an edit in the command bar |
| **Ctrl+Y** / **Ctrl+Shift+Z** | Redo an edit in the command bar |
| **Enter** | Run command / Next search match |
| **Shift+Enter** | New line in command bar / Previous search match |
| **Escape** | Close the open panel |
| **Tab** | Accept auto-complete suggestion |
| **Up** / **Down** | Move through auto-complete suggestions |

## Project Structure

```
termi/
├── .github/workflows/
│   └── build-installer.yml  # CI: builds the NSIS installer, publishes releases
├── build_release.ps1    # Local + CI installer build pipeline
├── main.go              # App entry point, Wails window config
├── app.go               # Backend: PTY, file ops, history, completions
├── version.go           # Embedded version info + GitHub update check
├── frontend/src/
│   ├── App.svelte        # Main layout: terminal + explorer
│   ├── TreeNode.svelte   # Recursive file tree component
│   ├── SearchBar.svelte  # Terminal search (Ctrl+F)
│   ├── HistoryPanel.svelte   # Command history (Ctrl+K)
│   ├── RecentPaths.svelte    # Recent folders (Ctrl+Shift+R)
│   ├── ShortcutsPanel.svelte # Keyboard shortcut list (F1)
│   ├── SettingsPanel.svelte  # Font, theme and shell settings (Ctrl+,)
│   ├── ContextMenu.svelte    # Right-click menus
│   ├── Toast.svelte      # Notification toasts
│   ├── Autocomplete.svelte   # Command auto-complete
│   ├── stores.js         # Shared Svelte state
│   ├── shortcuts.js      # Shortcut table + global key handler
│   ├── ptyWriter.js      # Ordered, chunked input queue per tab
│   └── style.css         # Global styles and theme
└── build/bin/            # Compiled output
```

## Tech Stack

- **Backend**: Go 1.23 + [Wails v2](https://wails.io) + [go-pty](https://github.com/aymanbagabas/go-pty) (Windows ConPTY)
- **Frontend**: [Svelte 3](https://svelte.dev) + [xterm.js 5](https://xtermjs.org) + [Vite 3](https://vitejs.dev)
- **Runtime**: WebView2 (Chromium-based, ships with Windows 10/11)

See [DESIGN.md](DESIGN.md) for detailed architecture, data flow, and version matrix.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes and test with `wails dev`
4. Commit: `git commit -m "Add my feature"`
5. Push: `git push origin feature/my-feature`
6. Open a Pull Request

## License

MIT License. See [LICENSE](LICENSE) for details.
