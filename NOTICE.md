# Notices

Codex DIY Skin is an **unofficial** customization project and is **not affiliated with, endorsed by, or sponsored by OpenAI**. It is derived from [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin); the original license, contributor notices, and upstream history are retained.

## Software license

The MIT License in `LICENSE` applies to the **software source code** in this repository (scripts, CSS, injectors, and documentation that describes the software).

It does **not** grant rights to:

- OpenAI or Codex trademarks, product names, logos, or trade dress
- Official Codex / ChatGPT application binaries, `.app` bundles, or `app.asar`
- Any user-supplied images or third-party artwork you drop into a theme
- Character likenesses, franchise art, or celebrity imagery

## Green Mountains artwork

`assets/green-mountains.jpg` and
`presets/preset-green-mountains/background.jpg` are byte-identical copies of
the single wallpaper intentionally bundled with this Skill. On 2026-08-05 the
maintainer confirmed that they either created/generated this image or obtained
public redistribution permission, and explicitly authorized publishing it in
this GitHub repository. That statement is the redistribution basis recorded by
this project; the repository does not claim which of those two provenance paths
applies.

The image and README previews made from it are not automatically relicensed as
MIT software merely because they are stored beside MIT-licensed code. OpenAI/
Codex UI, product names, and trademarks visible in documentation remain the
property of their respective owners.

## Unverified reference material

Other user-supplied or third-party artwork is not part of this installable Skill
and is not covered by its MIT software license. Do not add it to a source
installer, release bundle, or theme feed without a separate redistribution-
rights review.

## Runtime

- The macOS package does not redistribute Node.js. It validates and uses the
  Node.js executable already signed and bundled inside the user's official
  Codex desktop application.
- The Windows Setup.exe redistributes only `node.exe` and `LICENSE` from the
  pinned official Node.js v22.23.1 win-x64 archive after verifying its published
  SHA-256. Node.js is distributed under its own license; that license is kept
  beside the bundled executable in `runtime/node/LICENSE`.

## Inno Setup Simplified Chinese messages

The Windows installer is compiled with Inno Setup. Its Simplified Chinese
messages file is vendored unchanged from the official Inno Setup source tag
`is-6_7_1` at
`windows/installer/languages/ChineseSimplified.isl`, maintained by Zhenghan
Yang and distributed under the Inno Setup License. The full license is retained
at `windows/installer/languages/Inno-Setup-License.txt`.

## Security model

Themes are applied through Chromium DevTools Protocol on **loopback only**. While a themed session is running, treat the local debugging port as sensitive: do not run untrusted local software that could attach to it. Use the Restore launcher to tear down the themed session and debugging port.
