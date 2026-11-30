/**
 * Looks for paths whose measures (see tools/paths-lib.ts) leave exactly one answer.
 *   npx tsx tools/find-measured.ts <w> <h> <measures, e.g. rows+cols> <how many> [seed] [minLen] [seen fraction]
 * Prints candidate paths (W = well) — and, with a seen fraction, a mask of cells hidden ('?').
 */
import { puzzle } from '../src/puzzle/board';
import { solvePaths } from '../src/puzzle/pathsolver';
import { measureOf, type Measure } from './paths-lib';

const [W, H] = process.argv.slice(2, 4).map(Number);
const ms = process.argv[4].split('+') as Measure[];
const want = Number(process.argv[5] ?? 5);
let seed = Number(process.argv[6] ?? 1);
const minLen = Number(process.argv[7] ?? Math.round(W * H * 0.45));
const hideFrac = Number(process.argv[8] ?? 0);
// 'm': the visible cells show only the measures (neighbour counts hidden where flooded), not the path
const onlyMeasures = process.argv[9] === 'm';
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

function randomPath(): number[] | null {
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
  return path.length >= minLen ? path : null;
}

const found: string[] = [];
for (let tries = 0; found.length < want && tries < 4000; tries++) {
  const path = randomPath();
  if (!path) continue;
  const wells = [path[0], path[path.length - 1]];
  // the two wells must say which way round the field is read
  const T = [(r: number, c: number) => [c, H - 1 - r], (r: number, c: number) => [H - 1 - r, W - 1 - c], (r: number, c: number) => [W - 1 - c, r], (r: number, c: number) => [r, W - 1 - c], (r: number, c: number) => [H - 1 - r, c], (r: number, c: number) => [c, r], (r: number, c: number) => [W - 1 - c, H - 1 - r]];
  const wk = new Set(wells);
  if (T.some((t, ti) => (W === H || [1, 3, 4].includes(ti)) && wells.every((i) => { const [r, c] = t(Math.floor(i / W), i % W); return wk.has(r * W + c); }))) continue;
  const lit = new Uint8Array(W * H);
  path.forEach((i) => (lit[i] = 1));
  // a hidden part, if asked: a random block of cells off the wells
  let seen = '';
  if (hideFrac > 0) {
    const m = Array(W * H).fill('.');
    let k = 0;
    while (k < Math.round(W * H * hideFrac)) { const i = Math.floor(rnd() * W * H); if (m[i] === '.' && !wells.includes(i)) { m[i] = '?'; k++; } }
    seen = Array.from({ length: H }, (_, r) => m.slice(r * W, r * W + W).join('')).join('/');
  }
  const grid = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => (wells.includes(r * W + c) ? 'wa' : '.')).join(' ')).join('\n');
  const target = seen && !onlyMeasures ? Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => { const i = r * W + c; return seen.replace(/\//g, '')[i] === '?' ? '?' : String(lit[i]); }).join('')).join('/') : undefined;
  const free = puzzle('find', { grid, ...(target ? { target, targetDisplay: 'world' as const } : {}), difficulty: 1 });
  const all = solvePaths(free, 400000, 60_000_000, 60_000);
  if (!all.complete) continue;
  const fw = Math.min(...wells);
  const mk = seen.replace(/\//g, '');
  const sig = (l: Uint8Array | number[]) => ms.map((m) => { const t = measureOf(l, W, H, m, fw); return m === 'neighbours' && onlyMeasures ? t.split('').map((ch, j) => (mk[j] === '?' ? '?' : ch)).join('') : t; }).join('|');
  const s0 = sig(lit);
  const same = all.solutions.filter((x) => sig(x) === s0).length;
  if (same !== 1) continue;
  const rows = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => { const i = r * W + c; return wells.includes(i) ? 'W' : lit[i] ? '1' : '0'; }).join('')).join('/');
  found.push(`${rows}${seen ? '  seen ' + seen : ''}   (${all.solutions.length} paths)  ${s0}`);
}
console.log(found.join('\n') || 'none');
