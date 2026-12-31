# Games

| Game | Repository | Play | Kind | Brief |
| --- | --- | --- | --- | --- |
| Thinking Fox | [npsquared/thinking-fox](https://github.com/npsquared/thinking-fox) | https://thinkingfox.npsquared.online/ | Top-down pixel art school math adventure, kindergarten to grade 2 | [thinking-fox.md](thinking-fox.md) |
| Pocket Snake | [npsquared/PocketSnake](https://github.com/npsquared/PocketSnake) | https://npsquared.github.io/PocketSnake/ | Snake on a retro LCD handheld screen | |
| Brick Game 9999 | [npsquared/BrickGame9999](https://github.com/npsquared/BrickGame9999) | https://npsquared.github.io/BrickGame9999/ | Falling-blocks puzzle, retro LCD | |
| Xs and Os | [npsquared/XsOs](https://github.com/npsquared/XsOs) | https://npsquared.github.io/XsOs/ | Tic-tac-toe, retro LCD | |
| Dot Rally | [npsquared/DotRally](https://github.com/npsquared/DotRally) | https://npsquared.github.io/DotRally/ | Paddle game, retro LCD | |
| Games 9999 | [npsquared/Games9999](https://github.com/npsquared/Games9999) | https://npsquared.github.io/Games9999/ | Landing page with a card for each game | |

When a game ships, add a row here and a card on the Games 9999 landing page.

## Adding a game

1. The owner creates the repository and, once there is an `index.html` on `main`, turns on
   GitHub Pages (main, root).
2. Write a brief here (`games/<name>.md`): who it is for, the pillars, how to build and test it.
3. Run `scripts/install-skills.sh <path-to-game-repo>` so the game has its own copy of the skills.
4. Add a playtest plan in `playtests/<name>/`.
