// Today's elevation (Copernicus GLO-30) round the field: at(lon, lat, r) is the mean over (2r+1)² cells.
// The tile is the one tools/terrain.mjs caches; run it first.
import { fromFile } from 'geotiff';
const tiff = await fromFile(new URL('../../.terrain-cache/Copernicus_DSM_COG_10_N44_00_E033_00_DEM.tif', import.meta.url).pathname);
const img = await tiff.getImage(); const [ox, oy] = img.getOrigin(); const [rx, ry] = img.getResolution();
const W = [33.55, 44.48, 33.72, 44.57];
const x0 = Math.floor((W[0] - ox) / rx), x1 = Math.ceil((W[2] - ox) / rx), y0 = Math.floor((W[3] - oy) / ry), y1 = Math.ceil((W[1] - oy) / ry);
const [d] = await img.readRasters({ window: [x0, y0, x1, y1] }); const w = x1 - x0;
export const at = (lon, lat, r = 2) => { const x = Math.round((lon - ox) / rx) - x0, y = Math.round((lat - oy) / ry) - y0; let s = 0, n = 0; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { s += d[(y + j) * w + x + i]; n++; } return s / n; };
// node grid.mjs grid lon0 lon1 step lat0 lat1 step: a table of heights.
if (process.argv[2] === 'grid') {
  const [lo0, lo1, ls, la0, la1, las] = process.argv.slice(3).map(Number);
  let head = '       '; for (let lo = lo0; lo <= lo1 + 1e-9; lo += ls) head += lo.toFixed(3).slice(3).padStart(5); console.log(head);
  for (let la = la1; la >= la0 - 1e-9; la -= las) { let row = la.toFixed(3) + ' '; for (let lo = lo0; lo <= lo1 + 1e-9; lo += ls) row += String(Math.round(at(lo, la))).padStart(5); console.log(row); }
}
