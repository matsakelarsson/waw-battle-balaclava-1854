// The three roads as drawn in battle.yaml: OpenStreetMap ways chained end to
// end, simplified to 5 m, plus the two routed stretches of the Traktir road.
// Needs ../downloads/roads.json (fetch.sh). Writes new_<road>.json here.
import { readFileSync, writeFileSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url).pathname;
const ways = new Map(JSON.parse(readFileSync(here('../downloads/roads.json'), 'utf8')).elements.map((w) => [w.id, w.geometry.map((g) => [g.lon, g.lat])]));
const kx = 79300, ky = 111000, dist = (a, b) => Math.hypot((a[0] - b[0]) * kx, (a[1] - b[1]) * ky);
function chain(ids) {
  let out = [];
  for (const id of ids) {
    let g = ways.get(id); if (!g) throw new Error('no way ' + id);
    if (out.length) {
      const end = out.at(-1);
      if (dist(g.at(-1), end) < dist(g[0], end)) g = [...g].reverse();
      if (dist(g[0], end) > 25) console.error(`gap ${Math.round(dist(g[0], end))} m before ${id}`);
      out.push(...g.slice(1));
    } else {
      // The first way runs towards the second.
      const nx = ways.get(ids[1]); const near = (q) => Math.min(dist(q, nx[0]), dist(q, nx.at(-1)));
      out = near(g[0]) < near(g.at(-1)) ? [...g].reverse() : [...g];
    }
  }
  return out;
}
// Douglas–Peucker in metres.
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)]; let best = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], ax = (b[0] - a[0]) * kx, ay = (b[1] - a[1]) * ky, px = (p[0] - a[0]) * kx, py = (p[1] - a[1]) * ky;
    const L = ax * ax + ay * ay, t = L ? Math.max(0, Math.min(1, (px * ax + py * ay) / L)) : 0;
    const d = Math.hypot(px - t * ax, py - t * ay); if (d > best) { best = d; k = i; }
  }
  return best > tol ? [...simplify(pts.slice(0, k + 1), tol).slice(0, -1), ...simplify(pts.slice(k), tol)] : [a, b];
}
const fmt = (pts) => '[' + pts.map(([x, y]) => `[${x.toFixed(5)}, ${y.toFixed(5)}]`).join(', ') + ']';
const woronzoff = chain([821158540, 1308594735, 1308827567, 33899362, 368304634, 368304635, 38169216, 1308827568, 129767261, 311828500, 637537448, 1312957010, 106626300, 523179662, 106626272, 744318696, 963013586, 236358554, 824880570, 824880571, 637537215, 963013587]);
// From the north end of the climb, cut where the old line began (44.552).
const w0 = woronzoff.findIndex((p) => p[1] <= 44.5521);
// Today's roundabout at the foot of the Sapouné is not the old road: one point at its middle.
const RING = [33.59415, 44.54205];
{ const i = woronzoff.findIndex((p) => dist(p, RING) < 45), j = woronzoff.findLastIndex((p) => dist(p, RING) < 45); woronzoff.splice(i, j - i + 1, RING); }
const col = chain([8164053, 100604110, 702030040, 748560837, 744318698, 611656877, 611656878, 709615315, 709615314, 709615251, 709614923, 709613979]);
// Out of Kadikoi north-east (both period maps), along the ground to today's Krestovskogo Street,
// which climbs to the Causeway Heights; then across it just east of No. 4.
const south = [...JSON.parse(readFileSync(here('trak_south.json'), 'utf8')), ...chain([823848347, 700570888, 700570889, 700705038, 823848349]).slice(1)];
const north = JSON.parse(readFileSync(here('trak_route.json'), 'utf8'));
const traktir = [...south, ...north];
const T = 5;
for (const [name, pts] of [['woronzoff', woronzoff.slice(w0)], ['col', col], ['traktir', traktir]]) {
  const s = simplify(pts, T);
  const L = pts.slice(1).reduce((a, p, i) => a + dist(p, pts[i]), 0);
  console.log(`${name}: ${pts.length} -> ${s.length} points, ${Math.round(L)} m`);
  console.log(fmt(s));
  writeFileSync(here(`new_${name}.json`), JSON.stringify(s));
}
