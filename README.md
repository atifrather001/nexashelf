# NexaShelf

One window for all the Nexa apps on Mac and Windows. It shows which ones you have, opens them, and tells you when a newer version is out.

## What works

- The list of 13 desktop apps and 3 browser games, with search, tabs, and a grid or table view.
- It finds the apps already installed on this computer and their versions. This only reads.
- **Check for Updates** asks GitHub for each app's published releases. It also looks by itself each time it opens and every 6 hours after that, unless you change that in Settings. Before it updates an app, it always looks again.
- New apps show up by themselves. NexaShelf reads its app list from this repository when it checks for updates, and keeps a copy for when there's no internet.
- An app is only called up to date if GitHub was asked since NexaShelf was opened. If GitHub can't be reached, it says when it last could.
- **Install**, **Update** and **Update All**. Each file is checked against the SHA-256 checksum GitHub has for it before it is used.
- **Versions** lists every release. Going back to an older one keeps the app on it until you allow updates again.

## How installing works

- Only downloads from the app's own repository under this GitHub account are used, one at a time.
- **NexaShelf itself** updates the same way, from the bar at the top or **About**. It closes for a moment and opens again. When it opens and a newer NexaShelf is out, it asks first: **Update now** or **Later**. **Update All** does it last, and leaves it for later if an app still needs you.
- If NexaShelf's own update goes wrong, the version you had stays or is put back, and says what happened. Versions before 0.4.0 can't update themselves, so 0.4.0 has to be installed by hand once.
- An app that is running is never replaced. NexaShelf says what is using it, such as Claude with NexaJot, and offers **Close and Update**. Nothing is closed unless you press that button.
- **Close and Update** asks an app with a window to quit, so it can still ask you about unsaved work. It's never forced. Copies without a window that another program started are ended. So is an app on Windows that stays near the clock after its window has closed.
- **Mac:** the app is taken from the DMG or ZIP and copied to Applications. The old copy is removed only once the new one is in place. If macOS doesn't allow the change, turn on the launcher under System Settings > Privacy & Security > App Management. The apps aren't notarized by Apple. macOS doesn't ask about that for apps the launcher installs, because it only asks for files that a browser downloaded.
- **Windows:** the app's own setup runs quietly for your user, without administrator rights. An app that's already installed for everyone on the PC is updated where it is, and Windows asks for an administrator's OK first. If you say no, nothing changes.
- There are no scripts, and nothing runs in the background after you close the launcher.

## Run it

You need [Rust](https://rustup.rs) and [Tauri's system requirements](https://tauri.app/start/prerequisites/).

```bash
cd src-tauri
cargo test
cargo run
```

The **Check** workflow also installs real releases on throwaway Windows machines, clicks through the launcher, and has it update itself. On a Mac, run `scripts/test_on_mac.sh` and `scripts/test_self_update_on_mac.sh`. They leave the apps in Applications alone. The Mac jobs in **Check** replace real apps, so they only run on throwaway machines, when named.

To make a release:

1. Raise the version in `src-tauri/tauri.conf.json` and `src-tauri/Cargo.toml`, and write `docs/release-notes/<version>.md`.
2. Run **Draft release** under Actions. It adds the Windows installer to a draft.
3. On a NexaSecure Mac, run `bash scripts/release_macos.sh`. It adds the Mac app.
4. Check the draft, then publish it.

## Add or change an app

Edit `src-tauri/catalog.json` and put its icon in `ui/img/<id>.webp`. In a download's name, `*` stands for the version. A Windows setup must be made with NSIS.

1. Set the app's `logo` to the first 16 characters of the icon's SHA-256 checksum.
2. Raise `revision` by one. NexaShelf ignores a list with a lower number than the one it has.
3. Run **Check** on a branch before it goes to `main`. The list on `main` is live for everyone who has NexaShelf 0.3.0 or later.

NexaShelf only takes apps from this GitHub account, and leaves out any entry it can't use.

To change the launcher's name, edit `productName` and the window title in `src-tauri/tauri.conf.json`. To change its icon, replace `icon.png` and `ui/img/launcher.webp`, then make the icon files with `npx @tauri-apps/cli@2 icon icon.png`.

## License

MIT. © 2026 NexaSecure Cloud and AI Inc.
