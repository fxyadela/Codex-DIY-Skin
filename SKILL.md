---
name: codex-diy-skin
description: Install, update, enable, customize, verify, repair, pause, or remove Codex DIY Skin and its persistent in-app skin button on macOS. Use when someone wants a reversible full-window wallpaper in the official Codex desktop app, wants to switch or add saved themes, adjust the 65%-100% content-glass opacity from inside Codex, or needs safe CDP troubleshooting without modifying the signed app bundle.
---

# Codex DIY Skin

Install a reversible macOS skin plus an authenticated in-app **皮肤** button. Keep the official Codex app bundle, `app.asar`, signature, accounts, tasks, plugins, and provider settings unchanged.

## Important boundaries

- Installing this Skill and applying the live skin are separate actions. Skill installation copies an auditable capability; it does not silently change a running Codex app.
- A first live apply may require Codex to restart with a verified loopback CDP port. Obtain explicit permission before closing or restarting an already-running app.
- The controller remains available after **暂停皮肤** while its verified control watcher and Codex session remain alive. A normal app relaunch without that local connection requires the Codex DIY Skin launcher again.
- User-supplied wallpaper files stay local. Possession is not redistribution permission; never add them to a public repository or theme feed without verified rights.
- The public Skill bundles only the authorized Green Mountains wallpaper. Its default asset and clean-install preset are byte-identical; do not reintroduce retired wallpapers during an update.
- Content-glass opacity is an independent local preference from 65% through 100%. Never put it in a theme package, lower text/icon opacity, or accept an out-of-range value.
- This Skill targets macOS and the official signed Codex desktop app with its bundled Node.js 20-or-newer runtime.
- Existing installations continue to use the historical `~/.codex/codex-dream-skin-studio` engine path, `CodexDreamSkinStudio` state directory, and process labels. Preserve those compatibility identifiers so an update reuses themes and replaces the existing engine instead of creating a second installation.

## Resolve the Skill root

Use the absolute directory containing this `SKILL.md` as the Skill root. Do not assume the current working directory. GitHub ZIP installation can strip executable bits, so invoke the first installer explicitly with `/bin/bash`; do not directly execute source-tree `.command` or `.sh` files before deployment.

## Install or update

1. Read current status without printing `~/.codex/config.toml` or any secrets:

   ```bash
   /bin/bash "/absolute/skill/root/scripts/status-dream-skin-macos.sh" --json
   ```

2. If Codex is open, explain that the engine installer requires it to be closed so the app cannot race its own config save. Obtain permission before closing it.
3. Deploy the engine without starting or restarting Codex:

   ```bash
   /bin/bash "/absolute/skill/root/scripts/install-dream-skin-macos.sh" --no-launch
   ```

4. After deployment, use only scripts under `~/.codex/codex-dream-skin-studio/`. With restart permission, start through the guarded prompt:

   ```bash
   /bin/bash "$HOME/.codex/codex-dream-skin-studio/scripts/start-dream-skin-macos.sh" --prompt-restart
   ```

5. Do not claim completion until both the exact active theme and the visible, non-overlapping **皮肤** launcher pass verification.

## Verify

Run the combined skin-and-controller check:

```bash
/bin/bash "$HOME/.codex/codex-dream-skin-studio/scripts/verify-dream-skin-macos.sh" \
  --screenshot "$HOME/Desktop/Codex DIY Skin Verification.png"
```

Inspect the screenshot. Require a visible **皮肤** button that does not cover native header controls, plus the real native sidebar, task content, project selector, and composer. Open the compact panel and confirm that the **内容玻璃层** slider is visible, bounded to 65%–100%, and changes content surfaces without fading text or icons. Require no horizontal overflow. A copied file, successful process launch, or core wallpaper check alone is not proof that the button works.

## Use the in-app button

The button provides these bounded actions:

- Refresh and list saved themes.
- Switch themes through the current lock, stable staging, content-fingerprint, Safe CSS, payload, and visible-renderer verification chain.
- Add a local PNG, JPEG, WebP, HEIC, HEIF, or TIFF image up to 50 MB. The bridge accepts image bytes and a display name only; it never accepts a renderer-supplied filesystem path, URL, or command.
- Generate a local solid-color wallpaper as a small PNG through the same bounded image path; no unsupported theme-schema fields are added.
- Preview and save **内容玻璃层** opacity from 65% through 100%. The exact `{ value }` action persists to the private `controller-preferences.json` file with mode `0600`; it does not mutate or republish the active theme package.
- Pause and resume the skin without inventing a fake “native” theme.
- Move a non-active, non-bundled theme into the private recoverable `deleted-themes` directory. Active themes and bundled presets cannot be deleted from the button.

The retired token-usage panel, arbitrary local command bridge, theme-package mutation, and automatic app-restart loop are intentionally not part of this Skill.

## Repair or customize from the installed engine

- Add an image from Finder: `Customize Codex Dream Skin.command` or `scripts/customize-theme-macos.sh`.
- Add a validated `.zip`: use the native menu app. New official packs require `manifest.json`, non-empty `theme.json`, validated non-empty `theme.css`, and exactly one registered background. Import only into saved themes; do not silently apply.
- Reapply a selected theme without a restart when the verified controller is alive: `scripts/resume-dream-skin-macos.sh`.
- Diagnose: `scripts/doctor-macos.sh`. Keep signed-runtime, Team ID, loopback listener ownership, target identity, payload, and native-window checks enabled.

## Restore or uninstall

Pause only:

```bash
/bin/bash "$HOME/.codex/codex-dream-skin-studio/scripts/pause-dream-skin-macos.sh"
```

Restore official appearance and restart only with explicit permission:

```bash
/bin/bash "$HOME/.codex/codex-dream-skin-studio/scripts/restore-dream-skin-macos.sh" \
  --restore-base-theme --restart-codex
```

Add `--uninstall` only when the user explicitly asks to remove the managed engine and launchers. Stop an injector only when its saved PID, executable, command line, start time, and port all match. Never modify the official `.app`, disable platform security, or weaken a failed validation to force success.
