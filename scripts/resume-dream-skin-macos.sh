#!/bin/bash

# Resume a paused protocol-3 watcher without restarting Codex. This is the
# narrow path used by the authenticated in-app controller.

set -euo pipefail
. "$(cd "$(dirname "$0")" && pwd -P)/common-macos.sh"

ensure_state_root
discover_codex_app
require_signed_node_runtime

PORT=9341
if [ -f "$STATE_PATH" ]; then
  saved_port="$(state_field port 2>/dev/null || true)"
  [ -z "$saved_port" ] || PORT="$saved_port"
fi

verified_cdp_endpoint "$PORT" \
  || fail "Codex is not connected to the verified local Dream Skin controller; use the normal launcher to repair it."

hot_reapply_theme "$PORT" 12000 \
  || fail "The retained controller could not resume and verify the selected theme."

printf 'ChatGPT Dream Skin resumed through the verified controller on port %s.\n' "$PORT"
