#!/bin/bash

set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd -P)"
NODE="${NODE:-$(command -v node || true)}"
[ -n "$NODE" ] && [ -x "$NODE" ] \
  || { printf 'Node.js 20 or newer is required for the standalone test suite.\n' >&2; exit 1; }

while IFS= read -r file; do /bin/bash -n "$file"; done < <(
  /usr/bin/find "$ROOT" -type f \( -name '*.sh' -o -name '*.command' \) \
    ! -path '*/.git/*' ! -path '*/.build/*' ! -path '*/release/*' -print
)
while IFS= read -r file; do "$NODE" --check "$file" >/dev/null; done < <(
  /usr/bin/find "$ROOT/scripts" "$ROOT/assets" "$ROOT/presets" "$ROOT/tools" \
    -type f \( -name '*.mjs' -o -name '*.js' \) -print
)

"$NODE" "$ROOT/tests/shell-braced-vars-before-cjk.test.mjs"
"$NODE" --test \
  "$ROOT/tests/skill-package.test.mjs" \
  "$ROOT/tests/skin-controller.test.mjs" \
  "$ROOT/tests/payload-template-integrity.test.mjs"
"$NODE" "$ROOT/tests/image-metadata.test.mjs"
"$NODE" "$ROOT/tests/injector-bootstrap.test.mjs"
"$NODE" "$ROOT/tests/window-readiness.test.mjs"
"$NODE" "$ROOT/tests/theme-config.test.mjs"

PRESET_CHECK="$("$NODE" "$ROOT/scripts/injector.mjs" \
  --check-payload --theme-dir "$ROOT/presets/preset-green-mountains")"
"$NODE" -e '
  const value = JSON.parse(process.argv[1]);
  if (!value.pass || value.themeId !== "preset-green-mountains") process.exit(1);
  if (value.artMetadata?.width !== 2400 || value.artMetadata?.height !== 1350) process.exit(1);
' "$PRESET_CHECK"

DEFAULT_HASH="$(/usr/bin/shasum -a 256 "$ROOT/assets/green-mountains.jpg" | /usr/bin/awk '{print $1}')"
PRESET_HASH="$(/usr/bin/shasum -a 256 "$ROOT/presets/preset-green-mountains/background.jpg" | /usr/bin/awk '{print $1}')"
[ "$DEFAULT_HASH" = "b2dcb290f22f405d1ddcb76c55706aadb9f3544e65a01db97b3492dde1c28021" ]
[ "$PRESET_HASH" = "$DEFAULT_HASH" ]
[ ! -e "$ROOT/assets/portal-hero.png" ]
[ ! -e "$ROOT/presets/preset-gothic-void-crusade" ]

if /usr/bin/xcrun --sdk macosx --show-sdk-platform-path >/dev/null 2>&1; then
  /usr/bin/swift test --package-path "$ROOT/menubar-app"
else
  printf 'SKIP: native Swift tests require a full matching Xcode macOS platform.\n'
fi

printf 'PASS: standalone Codex DIY Skin checks completed.\n'
