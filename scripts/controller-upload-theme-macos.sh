#!/bin/bash

# Serialize an authenticated controller upload against every theme switch or
# delete transaction, then delegate image normalization and visible apply to
# the existing local-image helper.

set -euo pipefail
. "$(cd "$(dirname "$0")" && pwd -P)/common-macos.sh"
. "$SCRIPT_DIR/theme-switch-lock-macos.sh"

IMAGE=""
THEME_NAME=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --file) IMAGE="${2:-}"; shift 2 ;;
    --name) THEME_NAME="${2:-}"; shift 2 ;;
    *) fail "Unknown controller upload argument: $1" ;;
  esac
done
[ -n "$IMAGE" ] && [ -n "$THEME_NAME" ] \
  || fail "Controller upload requires one private image file and a theme name."

acquire_theme_switch_lock "$(new_operation_token)"
trap 'release_theme_switch_lock' EXIT
/bin/bash "$SCRIPT_DIR/load-image-theme-macos.sh" --file "$IMAGE" --name "$THEME_NAME"
