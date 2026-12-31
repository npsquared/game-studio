# Game studio

The workshop for npsquared's small browser games. It gives a coding agent (Claude Code, Codex,
Cursor and others) 83 game-development skills, the studio's house rules, a brief for each game
and ready-made playtests.

## What's here

| Path | What it is |
| --- | --- |
| `CLAUDE.md`, `AGENTS.md` | House rules. Both tell the agent to load the `router` skill first for any game task. |
| `.agents/skills/` | The skills from [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills), installed with `npx skills add`. `.claude/skills/` links to them. |
| `skills-lock.json` | The exact version of each skill. |
| `games/` | One brief per game: pillars, how to build it, roadmap. |
| `playtests/` | Scripted playtests that tap through each game on phone and tablet screens. |
| `scripts/install-skills.sh` | Copies the skills into a game repository. |

## Working on a game

Open the studio and the game's repository together, then describe what you want, for example
"In Thinking Fox, start World 2, Frosty Hills". The agent reads the rules here, the game's
brief, and the skill the router picks (level design, game feel, UI, audio, playtesting and so
on), then works in the game's repository on a branch and opens a pull request.

Each game repository can also carry its own copy of the web skills, so it works on its own:

```bash
scripts/install-skills.sh ../thinking-fox          # web set
scripts/install-skills.sh ../thinking-fox --all    # everything
```

## Keeping the skills up to date

```bash
npx skills check            # what changed upstream
npx skills update -p -y     # update this repository's copy
```

Then re-run `scripts/install-skills.sh` for each game that has a copy.

## Credits

The skills are by Abhishek Barali and the awesome-gamedev-agent-skills contributors, under the
Apache License 2.0. See `third_party/awesome-gamedev-agent-skills/` for the licence and notice.
