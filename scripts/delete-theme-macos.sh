#!/bin/bash

# Recoverably remove one non-active, non-bundled saved theme. The active theme
# and every preset are deliberately immutable from the in-app controller.

set -euo pipefail
. "$(cd "$(dirname "$0")" && pwd -P)/common-macos.sh"
. "$SCRIPT_DIR/theme-switch-lock-macos.sh"

THEME_ID=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --id) THEME_ID="${2:-}"; shift 2 ;;
    *) fail "Unknown delete-theme argument: $1" ;;
  esac
done

case "$THEME_ID" in
  ''|.*|*[!A-Za-z0-9._-]*) fail "Theme id must start with a letter or number and contain only letters, numbers, dots, underscores, and hyphens." ;;
esac
[ "${#THEME_ID}" -le 80 ] || fail "Theme id is too long."
case "$THEME_ID" in preset-*) fail "Bundled presets cannot be deleted." ;; esac

ensure_state_root
ensure_node_runtime
THEMES_ROOT="$STATE_ROOT/themes"
DELETED_ROOT="$STATE_ROOT/deleted-themes"
[ -d "$THEMES_ROOT" ] && [ ! -L "$THEMES_ROOT" ] || fail "Saved theme library is missing or redirected."

acquire_theme_switch_lock "$(new_operation_token)"
trap 'release_theme_switch_lock' EXIT

TARGET="$THEMES_ROOT/$THEME_ID"
[ -d "$TARGET" ] && [ ! -L "$TARGET" ] || fail "Saved theme was not found or is redirected."
themes_real="$(cd "$THEMES_ROOT" && pwd -P)"
target_real="$(cd "$TARGET" && pwd -P)"
case "$target_real/" in "$themes_real/"*) ;; *) fail "Saved theme escapes the private theme library." ;; esac

VALIDATION="$("$NODE" "$INJECTOR" --check-payload --theme-dir "$target_real")" \
  || fail "Saved theme failed current payload validation and was not moved."
TARGET_CONTENT_ID="$("$NODE" -e '
const value = JSON.parse(process.argv[1]);
const id = String(value.themeId || "");
if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(id)) process.exit(1);
process.stdout.write(id);
' "$VALIDATION")" || fail "Saved theme identity is invalid."
case "$TARGET_CONTENT_ID" in preset-*) fail "Bundled presets cannot be deleted." ;; esac

ACTIVE_CONTENT_ID="$("$NODE" -e '
const fs = require("node:fs");
const file = process.argv[1];
const stat = fs.lstatSync(file);
if (!stat.isFile() || stat.isSymbolicLink() || stat.size < 1 || stat.size > 1048576) process.exit(1);
const id = String(JSON.parse(fs.readFileSync(file, "utf8")).id || "");
if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(id)) process.exit(1);
process.stdout.write(id);
' "$THEME_DIR/theme.json")" || fail "Active theme identity could not be verified."
[ "$TARGET_CONTENT_ID" != "$ACTIVE_CONTENT_ID" ] || fail "The active theme cannot be deleted; switch to another theme first."

if [ -e "$DELETED_ROOT" ]; then
  [ -d "$DELETED_ROOT" ] && [ ! -L "$DELETED_ROOT" ] \
    || fail "Recoverable theme directory is redirected."
else
  /bin/mkdir "$DELETED_ROOT"
  /bin/chmod 700 "$DELETED_ROOT"
fi

STAMP="$(/bin/date -u '+%Y%m%dT%H%M%SZ')"
DESTINATION="$DELETED_ROOT/${THEME_ID}-${STAMP}-$$"
[ ! -e "$DESTINATION" ] && [ ! -L "$DESTINATION" ] \
  || fail "Could not reserve a recoverable destination for this theme."
/bin/mv "$target_real" "$DESTINATION" \
  || fail "Theme could not be moved; the original directory was preserved."

printf 'Moved saved theme %s to the private recoverable deleted-themes directory.\n' "$THEME_ID"
