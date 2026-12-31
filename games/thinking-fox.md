# Thinking Fox

A cosy 16-bit pixel art adventure that teaches maths to children aged 5 to 8 (kindergarten to
grade 2). Fip the fox explores from above and solves number puzzles to help friends.

- Repository: [npsquared/thinking-fox](https://github.com/npsquared/thinking-fox)
- Live: https://thinkingfox.npsquared.online/ (GitHub Pages with a custom domain; `CNAME` sets it, DNS is in Cloudflare). Any merge to `main` goes live.
- Visitor counting (GoatCounter + Cloudflare Web Analytics, cookie-free) runs only on that address, in the "counting visits" block of `source/head.html`.

## Pillars

1. **The maths is the play.** Number logs are as long as their number; laying the right ones
   bridges a river. No quiz screens bolted onto a different game.
2. **Top-down, not a platformer.** The side-view jumping version was rejected. No blocks to
   bump, no stomping, no coins in the air.
3. **Kind to small players.** Few words, big pictures, a cheerful storyteller voice, and a
   speaker button that reads any question. A wrong answer costs a heart, then shows a picture
   hint. Out of hearts: back to the last checkpoint with full hearts, keeping what was found.
4. **Finger first on touch.** A finger guides Fip (a 5-year-old couldn't use a joystick). The
   question card stays compact and out of the middle of the field.
5. **No sign-up, ever (for now).** Saves live in the browser under the key `foxmetic` (the
   game's old name), so don't rename it or players lose progress.

## How it's built

- Edit `source/`, then run `python3 source/build.py` to write `index.html`. Never hand-edit it.
- Pictures are drawn in code: `kit.js` (pixel kit), `sprites.js`, `land.js`, `gui.js`.
- Levels: `levels.js`; trail of stops: `trail.js`; story pages: `tale.js` and `chapters.js`;
  music: `tune.js`; hats: `wear.js`; finger guiding: `guide.js`.
- Voice: every spoken line is a recording in `source/voices.json` (Kokoro, voice `af_heart`,
  pitched up 6%). A new or changed line needs a recording, or the device's robot voice is
  used. Unpack the existing clips first, record only the missing lines, then pack
  (`source/voice/lines.py`, `record.py`, `pack.py`).
- `python3 source/build.py TEST.html` also writes a test copy with the game's insides on
  `window.T`.

## Playtest

```bash
playtests/thinking-fox/run.sh ../thinking-fox
```

Builds a test copy, serves it on 127.0.0.1 and plays from the title through the story and the
trail into level 1 with real taps, on a phone held upright and a landscape tablet. Look at the
screenshots it prints, not just PASS.

## Story and roadmap

Why does Ellie the elephant keep sneezing? Glowing fluff leads through four worlds of seven
levels each, to Dandy, a lonely dande-lion whose mane sheds fluff when Dandy sighs. No villain.

| World | Skill | Idea | Status |
| --- | --- | --- | --- |
| 1 Jungle Islands | Addition | Join logs to bridge rivers | Built and live |
| 2 Frosty Hills | Subtraction | Warm stones melt ice off logs; light 7 lanterns; Hazel the hedgehog | Not started |
| 3 Blossom Valley | Multiplication | Bundles of equal logs; build a balloon; Bea the bee | Not started |
| 4 Cloud Mountain | Division | Share equally; Cloudia the cloud sheep | Not started |

Finale: 10 star cakes for 9 friends leaves one over, so someone is missing (Dandy). Then 20
marshmallows for 10 friends, 2 each.
