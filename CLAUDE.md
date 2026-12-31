# Game studio

For any game-development task, load the `router` skill first and follow the skill it points to.

This repository is the studio: the shared game-development skills, the house rules below, a
brief for each game, and playtests. Each game lives in its own repository (see
`games/README.md`). When a task names a game, read its brief in `games/` before changing code.

## House rules for every game

- **Original games only.** A game may share a genre or mechanic with others, but never copy a
  specific existing game's look, characters, levels or name. Thinking Fox's first version was
  rejected as a copy of a famous platformer; keep that lesson.
- **One file in the browser.** Each game ships as a single `index.html` (art, sound and voice
  inside) hosted on GitHub Pages. No build step for players, no install, works offline once
  loaded. If a game has a `source/` folder, edit that and run its build; never hand-edit the
  built `index.html`.
- **The owner creates repositories and turns on Pages.** Claude pushes code to branches and
  opens pull requests. Base every pull request on `main`, never on another branch. A merge to
  `main` goes live on Pages straight away.
- **Kids' games stay safe.** No sign-up of any kind, no cookies, no ads, no chat. Progress is
  saved only in the browser. Visitor counting, where a game has it, must be cookie-free and
  send nothing about play.
- **Phones and tablets first.** Test at a phone held upright (480x590), a landscape tablet
  (960x535) and a desktop. Touch must work without a keyboard; size things with `dvh`, not `vh`.
- **Playtest before you report.** Use the `web-game-playtest` skill with real taps and keys, look
  at the screenshots yourself, and say what was and wasn't tested (for example, sound can only
  be measured, not heard). Ready-made plans live in `playtests/<game>/`.
- **Short replies, plain words.** The owner reads results on a phone. Lead with what they can
  play or decide.

## Using the skills in a game repository

The skills live in `.agents/skills/` (installed with `npx skills add`, pinned in
`skills-lock.json`) and are linked into `.claude/skills/`. To give a game repository its own
copy, run `scripts/install-skills.sh <path-to-game-repo>` (web set) or add `--all`.

To update the studio's skills: `npx skills update -p -y`, then re-run the install script in each
game that has a copy.
