#!/usr/bin/env bash
# Copy the studio's game-development skills into a game repository, so that the game works
# with them on its own. Also adds the router line to the game's CLAUDE.md.
#
# Usage: scripts/install-skills.sh PATH_TO_GAME_REPO [--all]
#   default  the web set: skills that fit a single-file browser game
#   --all    every skill the studio has
set -euo pipefail
studio="$(cd "$(dirname "$0")/.." && pwd)"
game="$(cd "${1:?path to the game repository}" && pwd)"
src="$studio/.agents/skills"

WEB_SET=(
  router web-game-playtest prototype-fast game-loop game-docs
  game-feel game-ui-ux game-visuals create-game-assets audio-design
  input-systems camera-systems save-systems dialogue-systems
  level-design puzzle performance-optimization
)

if [[ "${2:-}" == "--all" ]]; then
  mapfile -t skills < <(ls "$src")
else
  skills=("${WEB_SET[@]}")
fi

mkdir -p "$game/.claude/skills"
for s in "${skills[@]}"; do
  [[ -f "$src/$s/SKILL.md" ]] || { echo "missing skill: $s" >&2; exit 1; }
  rm -rf "$game/.claude/skills/$s"
  cp -R "$src/$s" "$game/.claude/skills/$s"
done

# Note where the copies came from, so they can be refreshed later.
commit="$(python3 -c "import json,sys;d=json.load(open(sys.argv[1]))['skills'];print(d['router']['commit'])" "$studio/skills-lock.json")"
cat > "$game/.claude/skills/README.md" <<EOF
# Game-development skills

Copied from the studio (npsquared/game-studio), which installs them from
[awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)
at commit \`$commit\` (Apache License 2.0). Do not edit them here: update the studio, then run
\`scripts/install-skills.sh\` from the studio again.

Skills: ${skills[*]}
EOF

line='For any game-development task, load the `router` skill first and follow the skill it points to.'
touch "$game/CLAUDE.md"
if ! grep -qF "$line" "$game/CLAUDE.md"; then
  tmp="$(mktemp)"; { printf '%s\n\n' "$line"; cat "$game/CLAUDE.md"; } > "$tmp"; mv "$tmp" "$game/CLAUDE.md"
fi
echo "Copied ${#skills[@]} skills into $game/.claude/skills"
