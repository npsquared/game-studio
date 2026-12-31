#!/usr/bin/env bash
# Playtest Thinking Fox on a phone held upright and a landscape tablet, with real taps.
# Usage: playtests/thinking-fox/run.sh PATH_TO_THINKING_FOX [OUT_DIR]
# Needs Node 22+ and Playwright with Chromium. Writes screenshots and report.json per screen size.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
studio="$(cd "$here/../.." && pwd)"
game="$(cd "${1:?path to the thinking-fox repo}" && pwd)"
out="${2:-$(mktemp -d /tmp/thinking-fox-playtest.XXXX)}"
mkdir -p "$out/page"
python3 "$here/make-test-page.py" "$game" "$out/page/index.html"
port=$((8700 + RANDOM % 200))
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$out/page" >/dev/null 2>&1 &
server=$!
trap 'kill $server 2>/dev/null' EXIT
sleep 1
status=0
for plan in "$here"/*.json; do
  name="$(basename "$plan" .json)"
  if node "$studio/.agents/skills/web-game-playtest/scripts/playtest.mjs" "http://127.0.0.1:$port/index.html" \
      --plan "$plan" --out "$out/$name" --timeout-ms 15000 >/dev/null; then
    echo "PASS $name"
  else
    echo "FAIL $name (see $out/$name/report.json)"; status=1
  fi
done
echo "Screenshots: $out"
exit $status
