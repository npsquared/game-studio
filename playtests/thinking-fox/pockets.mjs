// Finds the places on each World 1 map where Fip could stand but could never walk to (with every
// bridge built): small pockets between bushes, rocks and the shore. A fox pushed into one used to
// be stuck; the game now squeezes Fip out, but a new map should keep pockets few and small.
// Usage: node pockets.mjs TEST_PAGE.html   (TEST_PAGE made by make-test-page.py)
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(path.resolve('x.cjs'))('playwright');
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 960, height: 535 } })).newPage();
await p.goto('file://' + path.resolve(process.argv[2])); await p.waitForFunction(() => window.T && T.mode === 'title');
for (let lv = 0; lv < 7; lv++) {
  const r = await p.evaluate((lv) => {
    T.save.guided = true; T.startLevel(lv); const L = T.L, M = T.M; for (const c of L.ch) c.full = true;
    const hard = M.plants.filter((q) => q.solid).map((q) => [q.x, q.y - 6, q.solid]);
    for (const t of M.tasks) if (t.beaver) hard.push([t.beaver.x, t.beaver.y, 40]);
    const Tn = M.tent; hard.push([Tn.x - 70, Tn.y - 30, 62], [Tn.x, Tn.y - 40, 66], [Tn.x + 70, Tn.y - 30, 62], [M.fire.x, M.fire.y - 6, 30]); for (const l of M.lamps) hard.push([l.x, l.y - 4, 12]);
    const C = 10, is = Object.values(T.ISLES), x0 = Math.min(...is.map((i) => i.x)), y0 = Math.min(...is.map((i) => i.y)), w = Math.ceil((Math.max(...is.map((i) => i.x + i.w)) - x0) / C), h = Math.ceil((Math.max(...is.map((i) => i.y + i.h)) - y0) / C);
    const stand = (x, y) => T.dry(x, y) && hard.every(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 >= (r + 13) ** 2); // where the fox's feet may be
    const ok = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) ok[j * w + i] = stand(x0 + i * C, y0 + j * C) ? 1 : 0;
    const seen = new Uint8Array(w * h), q = [], s = M.start, si = Math.round((s.y - y0) / C) * w + Math.round((s.x - x0) / C); seen[si] = 1; q.push(si);
    for (let k = 0; k < q.length; k++) { const n = q[k], x = n % w, y = (n - x) / w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, m = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && ok[m] && !seen[m]) { seen[m] = 1; q.push(m); } } }
    // group the cells the fox could stand on but never walk to
    const lost = []; const done = new Uint8Array(w * h);
    for (let n = 0; n < w * h; n++) if (ok[n] && !seen[n] && !done[n]) { const g = [n]; done[n] = 1; for (let k = 0; k < g.length; k++) { const m = g[k], x = m % w, y = (m - x) / w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, o = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && ok[o] && !seen[o] && !done[o]) { done[o] = 1; g.push(o); } } } const c = g[0]; lost.push([Math.round(x0 + (c % w) * C), Math.round(y0 + Math.floor(c / w) * C), g.length, T.isleOf(x0 + (c % w) * C, y0 + Math.floor(c / w) * C)]); }
    return { reach: q.length, lost };
  }, lv);
  console.log('L' + (lv + 1), 'reachable cells', r.reach, 'pockets', r.lost.length, JSON.stringify(r.lost.slice(0, 12)));
}
await b.close();
