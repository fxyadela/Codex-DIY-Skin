# Notices

Codex DIY Skin is an **unofficial** customization project and is **not affiliated with, endorsed by, or sponsored by OpenAI**. It is derived from [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin); the original license, contributor notices, and upstream history are retained.

## Software license

The MIT License in `LICENSE` applies to the **software source code** in this repository (scripts, CSS, injectors, docs that describe the software, and the abstract demo asset generated for this repo).

It does **not** grant rights to:

- OpenAI or Codex trademarks, product names, logos, or trade dress
- Official Codex / ChatGPT application binaries, `.app` bundles, or `app.asar`
- Any user-supplied images or third-party artwork you drop into a theme
- Character likenesses, franchise art, or celebrity imagery

## Demo artwork

`assets/portal-hero.png` is original abstract geometric art generated for this open-source repository (no characters). Replace it with your own image before shipping a branded theme to customers.

## Gothic Void Crusade

`presets/preset-gothic-void-crusade/background.jpg` was created and contributed
by [seansong-ideogram](https://github.com/seansong-ideogram) through pull request
[#134](https://github.com/Fei-Away/Codex-Dream-Skin/pull/134) for inclusion in
this MIT-licensed project. It is the redistributable default artwork included in
the public macOS and Windows installers. Its name and artwork do not imply
OpenAI/Codex affiliation or endorsement.

`docs/readme/codex-diy-skin-gothic-preview.jpg` is an upstream documentation
screenshot of that contributed preset rendered in the official Codex app. It
is included only to document the real skin effect. OpenAI/Codex UI, product
names, and trademarks are not licensed under this repository's MIT license.

## Unverified reference material

User-supplied portrait reference art is not part of this installable macOS
subtree and is not covered by its MIT software license. Do not reintroduce it
into a Skill, source installer, DMG, or theme feed without an independent
likeness, model-output, and redistribution-rights review.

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
