/**
 * Looks for paths whose pieces (the path cut into a few stone pieces) fit only one way.
 *   npx tsx tools/find-pieces.ts <w> <h> <how many> [seed] [minLen] [min piece] [max piece]
 */
import { puzzle } from '../src/puzzle/board';
import { solvePaths } from '../src/puzzle/pathsolver';
import { orderOf, piecesOf, cutsInto } from './paths-lib';

const [W, H, want] = process.argv.slice(2, 5).map(Number);
let seed = Number(process.argv[5] ?? 1);
const minLen = Number(process.argv[6] ?? Math.round(W * H * 0.45));
const pmin = Number(process.argv[7] ?? 2), pmax = Number(process.argv[8] ?? 5);
// with a 9th argument 'miss': one piece (the last) is missing — any shape of its size
const miss = process.argv[9] === 'miss';
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const T = [(r: number, c: number) => [c, H - 1 - r], (r: number, c: number) => [H - 1 - r, W - 1 - c], (r: number, c: number) => [W - 1 - c, r], (r: number, c: number) => [r, W - 1 - c], (r: number, c: number) => [H - 1 - r, c], (r: number, c: number) => [c, r], (r: number, c: number) => [W - 1 - c, H - 1 - r]];
const found: string[] = [];
for (let tries = 0; found.length < want && tries < 3000; tries++) {
  const start = Math.floor(rnd() * W * H);
  const path = [start];
  const set = new Set(path);
  for (;;) {
    const i = path[path.length - 1], r = Math.floor(i / W), c = i % W;
    const nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && a < H && b >= 0 && b < W).map(([a, b]) => a * W + b).filter((j) => {
      if (set.has(j)) return false;
      const jr = Math.floor(j / W), jc = j % W;
      return [[jr - 1, jc], [jr + 1, jc], [jr, jc - 1], [jr, jc + 1]].every(([a, b]) => { const k = a * W + b; return a < 0 || a >= H || b < 0 || b >= W || k === i || !set.has(k); });
    });
    if (!nb.length) break;
    const j = nb[Math.floor(rnd() * nb.length)];
    path.push(j);
    set.add(j);
  }
  if (path.length < minLen) continue;
  const wells = [path[0], path[path.length - 1]];
  const wk = new Set(wells);
  if (T.some((t, ti) => (W === H || [1, 3, 4].includes(ti)) && wells.every((i) => { const [r, c] = t(Math.floor(i / W), i % W); return wk.has(r * W + c); }))) continue;
  // cut it into pieces
  const sizes: number[] = [];
  let left = path.length;
  while (left > 0) { let n = pmin + Math.floor(rnd() * (pmax - pmin + 1)); if (left - n < pmin && left - n !== 0) n = left; n = Math.min(n, left); sizes.push(n); left -= n; }
  const lit = new Uint8Array(W * H);
  path.forEach((i) => (lit[i] = 1));
  const first = Math.min(...wells);
  const ord = orderOf(lit, W, H, first);
  const fs = ord[0] === path[0] ? sizes : [...sizes].reverse();
  let pcs = piecesOf(ord, W, fs);
  let wild = 0;
  if (miss) { const lastShape = piecesOf(ord.slice(ord.length - fs[fs.length - 1]), W, [fs[fs.length - 1]])[0]; pcs = [...pcs]; pcs.splice(pcs.indexOf(lastShape), 1); wild = fs[fs.length - 1]; }
  const grid = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => (wk.has(r * W + c) ? 'wa' : '.')).join(' ')).join('\n');
  const all = solvePaths(puzzle('f', { grid, difficulty: 1 }), 400000, 60_000_000, 60_000);
  if (!all.complete) continue;
  const same = all.solutions.filter((s) => s.reduce((x, y) => x + y, 0) === path.length && cutsInto(orderOf(s, W, H, first), W, pcs, wild)).length;
  if (same !== 1) continue;
  const rows = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => { const i = r * W + c; return wk.has(i) ? 'W' : lit[i] ? '1' : '0'; }).join('')).join('/');
  // sizes in order from the first well (reading order)
  found.push(`${rows}  pieces [${fs.join(',')}]${miss ? ' missing ' + (fs.length - 1) : ''}  (${all.solutions.length} paths)`);
}
console.log(found.join('\n') || 'none');
