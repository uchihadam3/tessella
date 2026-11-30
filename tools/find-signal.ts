/**
 * Looks for paths whose signal in time (tools/paths-lib.ts signalOf) leaves one answer.
 *   npx tsx tools/find-signal.ts <w> <h> <count> <seed> <minLen> <steps|runs> [broken N|E|S|W]
 */
import { signalOf, signalPaths, orderOf, type SignalKind } from './paths-lib';

const [W, H, want, seed0, minLen] = process.argv.slice(2, 7).map(Number);
const kind = process.argv[7] as SignalKind;
const broken = process.argv[8] ?? '';
let seed = seed0;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const found: string[] = [];
for (let tries = 0; found.length < want && tries < 200000; tries++) {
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
    // (go on straight a little more often: long stretches)
    const r0 = Math.floor(i / W) - (path.length > 1 ? Math.floor(path[path.length - 2] / W) : 0);
    void r0;
    const j = nb[Math.floor(rnd() * nb.length)];
    path.push(j);
    set.add(j);
  }
  if (path.length < minLen) continue;
  const wells: [number, number] = [Math.min(path[0], path[path.length - 1]), Math.max(path[0], path[path.length - 1])];
  const lit = new Uint8Array(W * H);
  path.forEach((i) => (lit[i] = 1));
  const seq = signalOf(orderOf(lit, W, H, wells[0]), W, kind, broken);
  if (signalPaths(W, H, wells, seq, kind, broken, undefined, 2) !== 1) continue;
  const rows = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, c) => { const i = r * W + c; return wells.includes(i) ? 'W' : lit[i] ? '1' : '0'; }).join('')).join('/');
  if (!found.includes(rows)) found.push(rows + '  ' + seq);
}
console.log(found.join('\n') || 'none');
