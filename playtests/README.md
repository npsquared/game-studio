# Playtests

Each folder holds plans for the `web-game-playtest` skill's runner
(`.agents/skills/web-game-playtest/scripts/playtest.mjs`) and a `run.sh` that builds a test copy
of the game, serves it on 127.0.0.1 and runs every plan. Needs Node 22+ and Playwright with
Chromium.

A plan passes only when every check holds and the browser logged no errors. Always open the
screenshots too: a pass can't show that the picture looks right.
