// A road between two points that keeps near the straight line the period maps
// draw but follows the ground: least climbing, gentle bends (dynamic programming
// over steps along the line and offsets across it).
//   node route.mjs '[lon, lat]' '[lon, lat]' [max offset in m, 350] > route.json
import { at } from './grid.mjs';
const [A, B, maxOff] = [JSON.parse(process.argv[2]), JSON.parse(process.argv[3]), Number(process.argv[4] || 350)];
const kx = 79300, ky = 111000, dx = (B[0] - A[0]) * kx, dy = (B[1] - A[1]) * ky, L = Math.hypot(dx, dy);
const nx = -dy / L, ny = dx / L, STEP = 50, LAT = 20;
const nT = Math.round(L / STEP), offs = [], M = Math.floor(maxOff / LAT) * LAT; for (let o = -M; o <= M; o += LAT) offs.push(o);
const P = (i, o) => { const t = i / nT; return [A[0] + (dx * t + nx * o) / kx, A[1] + (dy * t + ny * o) / ky]; };
const H = (i, o) => at(...P(i, o), 1);
// Ends fixed on the line; offsets taper to 0 near the ends.
let cost = offs.map((o) => (o === 0 ? 0 : Infinity)), from = [];
for (let i = 1; i <= nT; i++) {
  const next = offs.map(() => Infinity), back = offs.map(() => 0);
  const lim = Math.min(maxOff, i * 30, (nT - i) * 30);
  offs.forEach((o, j) => {
    if (Math.abs(o) > lim) return;
    const h = H(i, o);
    for (let k = Math.max(0, j - 3); k <= Math.min(offs.length - 1, j + 3); k++) {
      if (cost[k] === Infinity) continue;
      const d = Math.hypot(STEP, o - offs[k]), dh = Math.abs(h - H(i - 1, offs[k]));
      const turn = i > 1 ? Math.abs((o - offs[k]) - (offs[k] - offs[from[i - 1][k]])) : 0;
      const c = cost[k] + d + 25 * dh + 1.5 * turn + 0.15 * Math.abs(o);
      if (c < next[j]) { next[j] = c; back[j] = k; }
    }
  });
  from[i] = back; cost = next;
}
let j = offs.indexOf(0); const path = [];
for (let i = nT; i >= 0; i--) { path.push(P(i, offs[j])); if (i) j = from[i][j]; }
path.reverse();
// Smooth (3-point average twice) and thin to every other point.
let pts = path;
for (let r = 0; r < 2; r++) pts = pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p : [(pts[i - 1][0] + p[0] + pts[i + 1][0]) / 3, (pts[i - 1][1] + p[1] + pts[i + 1][1]) / 3]));
pts = pts.filter((_, i) => i % 2 === 0 || i === pts.length - 1);
console.log(JSON.stringify(pts.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)])));
const prof = pts.map((p) => Math.round(at(...p, 1)));
console.error('heights', prof.join(' '));
