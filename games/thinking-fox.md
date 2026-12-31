# Thinking Fox

A cosy 16-bit pixel art school adventure that teaches math to children from kindergarten to
grade 2 (Ontario curriculum), with a parents' corner for their grown-ups. Fip the fox walks the
halls of Maple Hollow School and fixes each room with math. Reading comes later, in the Library.

The game's design lives in its own repository: [docs/GDD.md](https://github.com/npsquared/thinking-fox/blob/main/docs/GDD.md)
(pillars, features, milestones, decisions) and [docs/math-map.md](https://github.com/npsquared/thinking-fox/blob/main/docs/math-map.md).
Change those, not this brief, when the design changes; this page keeps only what the studio needs.

- Repository: [npsquared/thinking-fox](https://github.com/npsquared/thinking-fox)
- Live: https://thinkingfox.npsquared.online/ (GitHub Pages with a custom domain; `CNAME` sets it, DNS is in Cloudflare). Any merge to `main` goes live.
- Visitor counting (GoatCounter + Cloudflare Web Analytics, cookie-free) runs only on that address, in the "counting visits" block of `source/head.html`.

## Pillars

Full wording in the GDD. In short: the math is the play (cubes, rods, snacks, coins, never a quiz
bolted on); a school kids recognise, with original characters; kind to small players (every line
spoken, hints after a wrong answer, no timers); finger first on touch; parents trust it (no
sign-up, saves stay in the browser under the key `foxmetic`, which must never be renamed);
top-down, never a platformer.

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

The story is *The 100th Day Mystery*: marbles keep vanishing from the class Counting Jar, the clues
lead room to room, and a tiny fallen star needs 100 marbles' worth of glow to get home. It replaces
the jungle story of the first version (decision D-006 and D-010 in the GDD).

| Milestone | What | Status |
| --- | --- | --- |
| Jungle Islands (first version) | Seven adding levels with number logs | Live; retired when the school opens |
| M1, test slice | School map, Block Corner (counting), Snack Time (taking away), parents' corner | Designed |
| M2, the school opens | Classroom (adding with number rods), story pages, printables | Planned |
| M3, the 100th day | Gym, School Store, Art Room, finale | Planned |
