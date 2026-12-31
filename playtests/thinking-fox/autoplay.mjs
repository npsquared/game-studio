// Plays every World 1 level of Thinking Fox from start to camp, the way a child would: by tapping
// logs, rivers, apples, Ellie, friends and the camp fire with one finger (through the game's own
// finger code), and walking with its path finder. It records time, hearts lost, wrong answers,
// stars and any place it got stuck, with screenshots.
//
// Usage: node autoplay.mjs TEST_PAGE.html OUT_DIR [WIDTHxHEIGHT] [--clumsy] [--cpu 4] [--levels 0,1,2]
//   TEST_PAGE  made by make-test-page.py (it puts the game's insides on window.T)
//   --clumsy   try one wrong log or apple count on each question first, to see the hints
//   --cpu N    slow the page down N times, like a cheap tablet
// Limits: the beaver's cut point is set directly rather than slid with a finger, and the
// hidden hats are not looked for.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = createRequire(path.resolve('x.cjs'))('playwright'); // the copy installed where you run it, or globally

const args = process.argv.slice(2);
const [page0, out] = args;
const size = (args.find((a) => /^\d+x\d+$/.test(a)) || '480x590').split('x').map(Number);
const clumsy = args.includes('--clumsy');
const ti = args.indexOf('--cpu'), cpu = ti > -1 ? Number(args[ti + 1]) : 1; // e.g. --cpu 4 runs the page 4 times slower, like a cheap tablet
const li = args.indexOf('--levels');
const only = li > -1 ? args[li + 1].split(',').map(Number) : [0, 1, 2, 3, 4, 5, 6];
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
if (cpu > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu }); }
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('file://' + path.resolve(page0));
await page.waitForFunction(() => window.T && window.T.mode === 'title');

// The bot runs inside the page, one decision every 150 ms.
await page.evaluate((clumsy) => {
  const T = window.T, B = window.BOT = { log: [], wrongs: 0, shots: [], stuckFor: 0, last: '', clumsy, tried: new Set() };
  const toScreen = (w) => { const a = T.toWorld(0, 0), b = T.toWorld(1000, 1000); return { x: (w.x - a.x) * 1000 / (b.x - a.x), y: (w.y - a.y) * 1000 / (b.y - a.y) }; };
  const tap = (w, why) => { const s = toScreen(w); T.fingerDown(77, s.x, s.y); T.fingerUp(false); B.did = why; };
  const centre = (k) => { const i = T.ISLES[k]; return { x: i.x + 400, y: i.y + 340 }; };
  const left = (c) => c.full ? 0 : c.need - T.laidSum(c);
  // A set of spare logs (indexes) that adds up to n
  const subset = (logs, n) => { for (let m = 1; m < 1 << logs.length; m++) { let s = 0; for (let i = 0; i < logs.length; i++) if (m >> i & 1) s += logs[i].v; if (s === n) return logs.filter((_, i) => m >> i & 1); } return null; };
  // Pick the river to fill now and the logs for it, so the other rivers can still be filled.
  function plan(t, here) {
    const spare = T.spare(t).filter((l) => !l.off), open = t.ch.filter((c) => c.from === here && !c.full);
    let ways = t.type === 'route' ? open.map((c) => [c, t.ch.find((d) => d.from === c.to)].filter(Boolean)) : [t.ch.filter((c) => !c.full)];
    for (const way of ways) {
      const first = way.find((c) => c.from === here && !c.full); if (!first) continue;
      for (let m = 1; m < 1 << spare.length; m++) {
        const use = spare.filter((_, i) => m >> i & 1); if (use.reduce((s, l) => s + l.v, 0) !== left(first)) continue;
        if (T.canFill(spare.filter((l) => !use.includes(l)).map((l) => l.v), way.filter((c) => c !== first).map(left).filter((n) => n > 0))) return { c: first, use };
      }
    }
    return null;
  }
  // With the beaver: which log to cut, and where, so that the rivers can be filled
  function cutPlan(t) {
    const spare = T.spare(t).filter((l) => !l.off), here = T.isleOf(T.P.x, T.P.y);
    const ways = t.type === 'route' ? t.ch.filter((c) => c.from === here && !c.full).map((c) => [c, t.ch.find((d) => d.from === c.to)].filter(Boolean)) : [t.ch];
    for (const way of ways) { const need = way.map(left).filter((n) => n > 0);
      const ok = (vals, cuts) => T.canFill(vals, need) || cuts > 0 && vals.some((v, i) => { for (let k = 1; k < v; k++) if (ok([...vals.slice(0, i), ...vals.slice(i + 1), k, v - k], cuts - 1)) return true; return false; });
      for (const depth of [0, 1, 2]) for (const l of spare) for (let k = 1; k < l.v; k++) { const rest = spare.filter((x) => x !== l).map((x) => x.v); if (ok([...rest, k, l.v - k], depth)) return { l, k }; } }
    return null;
  }
  const note = (s) => { if (s !== B.last) { B.log.push(Math.round(T.L.time * 10) / 10 + 's ' + s); B.last = s; } };
  B.step = () => {
    if (T.mode !== 'play') return;
    const P = T.P, L = T.L, t = T.active;
    // a child whose fox will not move taps somewhere else nearby
    const key = Math.round(P.x / 4) + ',' + Math.round(P.y / 4) + ',' + L.tasks.filter((x) => x.solved).length + ',' + !!P.hold;
    B.still = key === B.key ? (B.still || 0) + 1 : 0; B.key = key;
    if (B.still > 40 && !T.goal) { B.still = 0; B.wedged = (B.wedged || 0) + 1; const a = Math.random() * 6.28; note('wedged at ' + Math.round(P.x) + ',' + Math.round(P.y) + ', tap beside'); return tap({ x: P.x + Math.cos(a) * 120, y: P.y + Math.sin(a) * 120 }, 'jiggle'); }
    if (T.goal || T.finger || P.stuck > 0 || L.ch.some((c) => c.anim)) return;
    const here = T.isleOf(P.x, P.y) || null;
    if (P.cut) { const k = B.cut; if (k) { P.cut.at = k; } note('cut at ' + P.cut.at + ' of ' + P.cut.l.v); T.paw(); B.cut = null; return; }
    if (t && t.q && !t.solved && here) {
      if (t.type === 'fetch') {
        const want = B.clumsy && !B.tried.has(t) ? t.q.ans + 1 : t.q.ans;
        if (t.basket < want) { const a = L.apples.filter((o) => !o.got).sort((p, q) => Math.hypot(p.x - P.x, p.y - P.y) - Math.hypot(q.x - P.x, q.y - P.y))[0]; if (a) return tap(a, 'apple'); }
        if (want !== t.q.ans) { B.tried.add(t); B.wrongs++; }
        note('feed Ellie ' + t.basket + ' (wants ' + t.q.ans + ')'); return tap({ x: t.x, y: t.y - 60 }, 'feed');
      }
      if (t.pileAt !== here && !P.hold) { // the logs follow the fox to a new island; walk back to a river of this task
        const c = t.ch.find((d) => d.from === here && !d.full); if (c) return tap(c.dock, 'to dock');
      }
      if (P.hold) {
        if (B.toBeaver && t.beaver) { B.toBeaver = false; note('take ' + P.hold.v + ' to Bucky'); return tap({ x: t.beaver.x, y: t.beaver.y }, 'beaver'); }
        if (!(t.type === 'sum' || t.type === 'gap') && t.pileAt === here) { // is this log part of a way to finish? if not, swap it at the pile
          const p = plan(t, here); if (p && !p.use.includes(P.hold)) { note('swap ' + P.hold.v + ' for ' + p.use[0].v); return tap(T.logAt(t, p.use[0]), 'swap'); }
          if (p) B.river = p.c;
        }
        const c = B.river && !B.river.full ? B.river : t.ch.find((d) => d.from === here && !d.full);
        note('lay ' + P.hold.v + ' on river ' + c.need + ' (has ' + T.laidSum(c) + ')');
        return tap({ x: c.dock.x + c.dx * 140, y: c.dock.y + c.dy * 140 }, 'river');
      }
      if (t.pileAt === here) {
        const single = t.type === 'sum' || t.type === 'gap';
        if (single) {
          const c = t.ch[0], spare = T.spare(t).filter((l) => !l.off), good = spare.find((l) => l.v === c.need - c.pre);
          const bad = spare.find((l) => l !== good);
          const l = B.clumsy && !B.tried.has(t) && bad ? (B.tried.add(t), B.wrongs++, bad) : good;
          B.river = c; note('grab ' + l.v + ' for ' + c.pre + '+?=' + c.need); return tap(T.logAt(t, l), 'log');
        }
        // a log laid by mistake? take it back
        const p = plan(t, here);
        if (p) {
          if (B.clumsy && !B.tried.has(t)) { // lay one log that spoils the plan, then take it back
            const spare = T.spare(t).filter((l) => !l.off), bad = spare.find((l) => !p.use.includes(l) && l.v < left(p.c));
            B.tried.add(t); if (bad) { B.wrongs++; B.river = p.c; note('clumsy: grab ' + bad.v); return tap(T.logAt(t, bad), 'log'); }
          }
          B.river = p.c; note('grab ' + p.use[0].v + ' for river ' + p.c.need); return tap(T.logAt(t, p.use[0]), 'log');
        }
        const laid = t.ch.find((c) => c.from === here && c.laid.length && !c.full);
        if (laid) { note('take a log back from river ' + laid.need); return tap({ x: laid.dock.x + laid.dx * 140, y: laid.dock.y + laid.dy * 140 }, 'back'); }
        if (t.beaver && t.beaver.isle === here) { const k = cutPlan(t); if (k) { B.cut = k.k; B.toBeaver = true; note('grab ' + k.l.v + ' to cut'); return tap(T.logAt(t, k.l), 'log'); } }
        // filled every river from here: cross to the next island of this task
        const over = t.ch.find((c) => c.from === here && c.full && t.ch.some((d) => d.from === c.to && !d.full));
        if (over) { note('cross to ' + over.to); return tap(centre(over.to), 'cross'); }
        if (t.goal) { const c = t.ch.find((d) => d.from === here && d.full); if (c) { note('walk to goal ' + t.goal); return tap(centre(c.to), 'goal'); } }
        note('no plan for ' + t.type + ' at ' + here);
      }
    }
    const n = T.nextStop(); if (n) { note('walk to next stop ' + Math.round(n.x) + ',' + Math.round(n.y) + ' from ' + Math.round(P.x) + ',' + Math.round(P.y)); const way = Math.hypot(n.x - P.x, n.y - P.y) > 700 ? T.findWay(P, n, true) : [n], w = way.find((q) => Math.hypot(q.x - P.x, q.y - P.y) > 130) || way[way.length - 1]; return tap(w, 'walk'); } // far away: follow the arrow, as a child would
  };
  setInterval(() => { try { B.step(); } catch (e) { B.log.push('bot error ' + e.message); } }, 150);
  // how smooth it runs, and how big the smallest log looks on screen while a pile is in view
  B.frames = []; let was = 0; const beat = (now) => { if (was && T.mode === 'play') B.frames.push(now - was); was = now; requestAnimationFrame(beat); }; requestAnimationFrame(beat);
  B.small = []; setInterval(() => { const t = T.active; if (T.mode !== 'play' || !t || !t.logs || t.pileAt !== T.isleOf(T.P.x, T.P.y)) return;
    const a = T.toWorld(0, 0), b = T.toWorld(100, 100), k = 100 / (b.x - a.x), v = Math.min(...T.spare(t).filter((l) => !l.off).map((l) => Math.max(l.v * t.q.U, 46)));
    if (isFinite(v)) B.small.push(Math.round(v * k)); }, 500);
}, clumsy);

const report = { viewport: size, clumsy, levels: [], errors };
for (const n of only) {
  await page.evaluate((n) => { const T = window.T; T.save.guided = true; window.BOT.log = []; window.BOT.wrongs = 0; window.BOT.wedged = 0; window.BOT.frames = []; window.BOT.small = []; T.startLevel(n); }, n);
  const t0 = Date.now(); let last = '', same = 0, shot = 0, tick = 0, solvedWas = 0, result = 'timeout';
  while (Date.now() - t0 < 360000) {
    await page.waitForTimeout(500);
    const s = await page.evaluate(() => { const T = window.T; return { mode: T.mode, hearts: T.P.hearts, time: T.L.time, pals: T.L.pals.filter((p) => p.found).length, solved: T.L.tasks.filter((t) => t.solved).length, tasks: T.L.tasks.length, x: Math.round(T.P.x), y: Math.round(T.P.y), card: !document.getElementById('card').hidden }; });
    if (s.mode === 'done') { result = 'done'; break; }
    if (++tick % 10 === 0) fs.writeFileSync(`${out}/L${n + 1}-log.txt`, (await page.evaluate(() => window.BOT.log)).join('\n'));
    if (s.solved > solvedWas) { solvedWas = s.solved; await page.screenshot({ path: `${out}/L${n + 1}-solved-${s.solved}.png` }); } // the 'Yes!' card
    const key = `${s.x},${s.y},${s.solved},${s.pals}`; same = key === last ? same + 1 : 0; last = key;
    if (s.card && shot < 6 && Math.random() < .25) await page.screenshot({ path: `${out}/L${n + 1}-${String(++shot).padStart(2, '0')}.png` });
    if (same > 50) { result = 'stuck'; await page.screenshot({ path: `${out}/L${n + 1}-stuck.png` }); break; }
  }
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/L${n + 1}-end.png` });
  const r = await page.evaluate(() => { const T = window.T, L = T.L; return { time: Math.round(L.time), first: L.first, tasks: L.tasks.length, wrongs: window.BOT.wrongs, wedged: window.BOT.wedged, hearts: T.P.hearts, log: window.BOT.log, fps: (() => { const f = [...window.BOT.frames].sort((a, b) => a - b), q = (p) => Math.round(f[Math.floor(f.length * p)] * 10) / 10; return { median: q(.5), p95: q(.95), slow: f.filter((x) => x > 34).length, n: f.length }; })(), smallestLog: (() => { const s = [...window.BOT.small].sort((a, b) => a - b); return { min: s[0], median: s[Math.floor(s.length / 2)] }; })(), stars: document.getElementById('stars').getAttribute('aria-label') }; });
  report.levels.push({ level: n + 1, result, ...r });
  fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2));
  console.log(`L${n + 1} ${result} ${r.time}s tasks ${r.first}/${r.tasks} clean, ${r.stars || ''}, wedged ${r.wedged}, frame ms ${r.fps.median}/${r.fps.p95} (slow ${r.fps.slow}/${r.fps.n}), smallest log ${r.smallestLog.min}-${r.smallestLog.median}px`);
}
fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2));
await browser.close();
