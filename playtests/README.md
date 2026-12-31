# Playtests

Each folder holds plans for the `web-game-playtest` skill's runner
(`.agents/skills/web-game-playtest/scripts/playtest.mjs`) and a `run.sh` that builds a test copy
of the game, serves it on 127.0.0.1 and runs every plan. Needs Node 22+ and Playwright with
Chromium.

A plan passes only when every check holds and the browser logged no errors. Always open the
screenshots too: a pass can't show that the picture looks right.

## Thinking Fox autoplay

`thinking-fox/autoplay.mjs` plays all seven World 1 levels to the end by tapping like a child
(logs, rivers, apples, Ellie, friends, the camp fire), on any screen size:

```bash
python3 playtests/thinking-fox/make-test-page.py ../thinking-fox /tmp/tf/page.html
node playtests/thinking-fox/autoplay.mjs /tmp/tf/page.html /tmp/tf/phone 480x590
node playtests/thinking-fox/autoplay.mjs /tmp/tf/page.html /tmp/tf/tablet 960x535 --clumsy --cpu 4
```

`--clumsy` makes one mistake per question to bring up the hints; `--cpu 4` runs the page four
times slower, like a cheap tablet; `--levels 0,4` picks levels. Each level reports done or
stuck, time, stars, how often Fip got wedged, frame times and the smallest log's width on
screen, with a screenshot of every "Yes!" card. It sets the beaver's cut point directly and
doesn't hunt for hats.

`thinking-fox/pockets.mjs TEST_PAGE.html` lists, per level, the spots where Fip could stand but
never walk to (gaps between bushes, rocks and the shore). Run it when changing a map.
