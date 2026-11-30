/**
 * Shared by the area generators (tools/build-<area>.ts): writes an area's puzzle file from its
 * drawings, checking that every drawing is a path between its wells, that drawings lying on the
 * floor read only one way round, and that a panel seen only in part has a single answer.
 */
import { writeFileSync } from 'node:fs';
import { puzzle } from '../src/puzzle/board';
import { check } from '../src/puzzle/rules';
import { solve } from '../src/puzzle/solver';
import { solvePaths } from '../src/puzzle/pathsolver';

/** path: W = well, 1 = path, 0 = dark. floor: read from any side. seen: '.' visible, '?' hidden */
export type Spec = { path: string; note: string; difficulty: number; seen?: string; floor?: boolean; measure?: Measure[]; /** the path cut into pieces: how many cells each piece has, in order from the first well */ pieces?: number[]; /** which of the pieces is missing from the place (deduce it) */ missing?: number; /** what the visible cells show: whether they are on the path (default), or only the measures */ seenShows?: 'path' | 'measure'; /** what the place shows at every cell, for the world builder (exported as <seenName>_LAYOUT) */ layout?: string; /** the layout is pieces of a way (see `layoutPaths`): checked to leave one path */ pieceLayout?: boolean; /** false: what can be seen is not meant to decide alone (checked together with something else) */ seenAlone?: boolean };

/**
 * What the place gives instead of a drawing (checked to leave one answer, with `seen` if any):
 *   rows / cols   how many cells of the path in each row / column
 *   runs          how many steps each straight stretch of the path takes, in order from the first well
 *   neighbours    for every cell, how many of its four neighbours are on the path
 */
export type Measure = 'rows' | 'cols' | 'runs' | 'neighbours';

export function measureOf(lit: Uint8Array | number[], w: number, h: number, m: Measure, firstWell: number): string {
  const on = (r: number, c: number) => r >= 0 && r < h && c >= 0 && c < w && !!lit[r * w + c];
  if (m === 'rows') return Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => +on(r, c)).reduce((a, b) => a + b, 0)).join(',');
  if (m === 'cols') return Array.from({ length: w }, (_, c) => Array.from({ length: h }, (_, r) => +on(r, c)).reduce((a, b) => a + b, 0)).join(',');
  if (m === 'neighbours') return Array.from({ length: w * h }, (_, i) => { const r = Math.floor(i / w), c = i % w; return +on(r - 1, c) + +on(r + 1, c) + +on(r, c - 1) + +on(r, c + 1); }).join('');
  // runs: walk from the first well
  const order = [firstWell];
  const seen = new Set(order);
  for (;;) {
    const i = order[order.length - 1], r = Math.floor(i / w), c = i % w;
    const nx = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => on(a, b)).map(([a, b]) => a * w + b).find((j) => !seen.has(j));
    if (nx === undefined) break;
    order.push(nx);
    seen.add(nx);
  }
  // the number of steps in each straight stretch, in order
  const runs: number[] = [];
  for (let k = 1; k < order.length; k++) {
    const d = order[k] - order[k - 1];
    if (k > 1 && d === order[k - 1] - order[k - 2]) runs[runs.length - 1]++;
    else runs.push(1);
  }
  return runs.join(',');
}

export function writeArea(area: string, header: string, G: Record<string, Spec[]>, seenName: string, file = `src/data/puzzles/${area}.ts`) {
let out = `/**
${header.split('\n').map((l) => ' * ' + l).join('\n')}
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
`;
for (const [group, list] of Object.entries(G)) {
  out += `  ${group}: [\n`;
  list.forEach((sp, i) => {
    const id = `${area}.${group}.${i + 1}`;
    // the drawing: W = well (lit), 1 = path, 0 = dark; a row may be written with W's in it
    const rows = sp.path.split('/').map((r) => r.replace(/W/g, 'W'));
    const cells = rows.map((r) => r.split(''));
    const w = cells[0].length;
    let k = 0;
    const tok = cells.map((r) => r.map((ch) => (ch === 'W' ? (k++ < 2 ? 'wa' : 'wa') : '.')));
    const grid = tok.map((r) => '        ' + r.map((t) => t.padEnd(2)).join(' ').trimEnd()).join('\n');
    const target = cells.map((r) => r.map((ch) => (ch === '0' ? '0' : '1')).join('')).join('/');
    const def = puzzle(id, { grid: tok.map((r) => r.join(' ')).join('\n'), target, targetDisplay: 'world', difficulty: sp.difficulty });
    if (cells.some((r) => r.length !== w)) throw new Error(`${id}: ragged`);
    const st = Uint8Array.from(target.replace(/\//g, ''), (c) => (c === '1' ? 1 : 0));
    const res = check(def, st);
    if (!res.ok) throw new Error(`${id}: the drawing is not a path between the wells (${res.violations.map((v) => v.rule).join(',')})`);
    if (sp.floor) {
      // the eight ways to turn or flip a square drawing
      const h = cells.length;
      const T = [(r: number, c: number) => [r, c], (r: number, c: number) => [c, h - 1 - r], (r: number, c: number) => [h - 1 - r, w - 1 - c], (r: number, c: number) => [w - 1 - c, r], (r: number, c: number) => [r, w - 1 - c], (r: number, c: number) => [h - 1 - r, c], (r: number, c: number) => [c, r], (r: number, c: number) => [w - 1 - c, h - 1 - r]];
      const wells = new Set<string>(), lit = new Set<string>();
      cells.forEach((row, r) => row.forEach((ch, c) => { if (ch === 'W') wells.add(`${r},${c}`); if (ch !== '0') lit.add(`${r},${c}`); }));
      for (const t of T.slice(1)) {
        if (w !== h && t !== T[2] && t !== T[4] && t !== T[5]) continue;
        const mw = [...wells].map((k) => t(...(k.split(',').map(Number) as [number, number])).join(','));
        const ml = [...lit].map((k) => t(...(k.split(',').map(Number) as [number, number])).join(','));
        if (mw.every((k) => wells.has(k)) && !ml.every((k) => lit.has(k))) throw new Error(`${id}: the drawing can be read turned around`);
      }
    }
    if (sp.seen && !sp.measure && sp.seenAlone !== false) {
      const m = sp.seen.replace(/\//g, '');
      const partial = target.replace(/\//g, '').split('').map((c, j) => (m[j] === '?' ? '?' : c));
      const pp = Array.from({ length: def.h }, (_, y) => partial.slice(y * w, y * w + w).join('')).join('/');
      const p2 = puzzle(id + '.seen', { grid: tok.map((r) => r.join(' ')).join('\n'), target: pp, targetDisplay: 'world', difficulty: 1 });
      const r2 = solve(p2, { maxSolutions: 2 });
      if (r2.solutions.length !== 1) throw new Error(`${id}: what can be seen allows ${r2.solutions.length} answers`);
    }
    if (sp.measure) {
      // every path the panel allows (with what can be seen fixed): only one may give these measures
      const m = (sp.seen ?? '').replace(/\//g, '');
      const partial = sp.seen && sp.seenShows !== 'measure' ? target.replace(/\//g, '').split('').map((c, j) => (m[j] === '?' ? '?' : c)) : null;
      const pp = partial ? Array.from({ length: def.h }, (_, y) => partial.slice(y * w, y * w + w).join('')).join('/') : undefined;
      const free = puzzle(id + '.free', { grid: tok.map((r) => r.join(' ')).join('\n'), ...(pp ? { target: pp, targetDisplay: 'world' as const } : {}), difficulty: 1 });
      const all = solvePaths(free, 400000, 60_000_000, 120_000);
      if (!all.complete) throw new Error(`${id}: too many paths to check the measures`);
      const firstWell = def.cells.findIndex((c) => c.glyph?.kind === 'well');
      // (neighbour counts can only be seen in the paddies that are not flooded)
      const mask = (txt: string, ms: Measure) => (ms === 'neighbours' && sp.seen ? txt.split('').map((ch, j) => (m[j] === '?' ? '?' : ch)).join('') : txt);
      const sig = (lit: Uint8Array | number[]) => sp.measure!.map((ms) => mask(measureOf(lit, w, def.h, ms, firstWell), ms)).join('|');
      const want = sig(st);
      const same = all.solutions.filter((sol) => sig(sol) === want).length;
      if (same !== 1) throw new Error(`${id}: the measures (${sp.measure.join('+')}) allow ${same} answers among ${all.solutions.length} paths`);
    }
    if (sp.pieces) {
      // every path the panel allows: only one may be cut into these same pieces
      if (sp.pieces.reduce((x, y) => x + y, 0) !== [...target].filter((c) => c === '1').length) throw new Error(`${id}: the pieces do not add up to the path`);
      const firstWell = def.cells.findIndex((c) => c.glyph?.kind === 'well');
      const allPieces = piecesOf(orderOf(st, w, def.h, firstWell), w, sp.pieces);
      // (the missing piece's shape)
      const gone = sp.missing !== undefined ? (() => { const o = orderOf(st, w, def.h, firstWell); const k0 = sp.pieces!.slice(0, sp.missing).reduce((x, y) => x + y, 0); return piecesOf(o.slice(k0, k0 + sp.pieces![sp.missing!]), w, [sp.pieces![sp.missing!]])[0]; })() : null;
      const want = gone ? (() => { const l = [...allPieces]; l.splice(l.indexOf(gone), 1); return l; })() : allPieces;
      const wild = sp.missing !== undefined ? sp.pieces[sp.missing] : 0;
      const free = puzzle(id + '.free', { grid: tok.map((r) => r.join(' ')).join('\n'), difficulty: 1 });
      const all = solvePaths(free, 400000, 60_000_000, 120_000);
      if (!all.complete) throw new Error(`${id}: too many paths to check the pieces`);
      const same = all.solutions.filter((sol) => sol.reduce((x, y) => x + y, 0) === st.reduce((x, y) => x + y, 0) && cutsInto(orderOf(sol, w, def.h, firstWell), w, want, wild)).length;
      if (same !== 1) throw new Error(`${id}: the pieces fit ${same} paths among ${all.solutions.length}`);
    }
    if (sp.layout && sp.pieceLayout) {
      const wells = def.cells.map((c, j) => (c.glyph?.kind === 'well' ? j : -1)).filter((j) => j >= 0) as [number, number];
      const lay = sp.layout.replace(/\//g, '');
      const n = layoutPaths(w, def.h, wells, lay, 3);
      if (n !== 1) throw new Error(`${id}: the pieces shown allow ${n} paths`);
      const mine = typeOfPath(st, w, def.h, wells[0]);
      for (const [j, t] of mine) if (!allows(lay[j], t)) throw new Error(`${id}: the layout does not hold its own path at ${j} (${lay[j]} vs ${t})`);
    }
    out += `    puzzle('${id}', {\n      grid: \`\n${grid}\n      \`,\n      target: '${target}',\n      targetDisplay: 'world',\n      difficulty: ${sp.difficulty},\n      note: '${sp.note.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}',\n    }),\n`;
  });
  out += '  ],\n';
}
out += '  secret: [],\n};\n\nexport default P;\n\n/** What each panel lets you see (for the world builder): \'.\' visible, \'?\' hidden. */\nexport const ' + seenName + ': Record<string, string> = ' + JSON.stringify(Object.fromEntries(Object.entries(G).flatMap(([g, l]) => l.map((s, i) => [`${area}.${g}.${i + 1}`, s.seen ?? ''])).filter(([, v]) => v)), null, 2) + ';\n';
  if (Object.values(G).some((l) => l.some((s) => s.layout))) out += '\n/** What the place shows at every cell (for the world builder). */\nexport const ' + seenName + '_LAYOUT: Record<string, string> = ' + JSON.stringify(Object.fromEntries(Object.entries(G).flatMap(([g, l]) => l.map((s, i) => [`${area}.${g}.${i + 1}`, s.layout ?? ''])).filter(([, v]) => v)), null, 2) + ';\n';
  writeFileSync(file, out);
  console.log('written', file);
}

/** a piece's shape, the same however it is turned or flipped */
export function shapeKey(cells: [number, number][]): string {
  const forms: string[] = [];
  for (let t = 0; t < 8; t++) {
    const pts = cells.map(([r, c]) => {
      let [a, b] = [r, c];
      if (t & 1) [a, b] = [b, a];
      if (t & 2) a = -a;
      if (t & 4) b = -b;
      return [a, b] as [number, number];
    });
    const mr = Math.min(...pts.map((p) => p[0])), mc = Math.min(...pts.map((p) => p[1]));
    forms.push(pts.map(([a, b]) => `${a - mr}.${b - mc}`).sort().join(' '));
  }
  return forms.sort()[0];
}

/** the cells of a path in order from a well */
export function orderOf(lit: Uint8Array | number[], w: number, h: number, from: number): number[] {
  const on = (r: number, c: number) => r >= 0 && r < h && c >= 0 && c < w && !!lit[r * w + c];
  const order = [from];
  const seen = new Set(order);
  for (;;) {
    const i = order[order.length - 1], r = Math.floor(i / w), c = i % w;
    const nx = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => on(a, b)).map(([a, b]) => a * w + b).find((j) => !seen.has(j));
    if (nx === undefined) return order;
    order.push(nx);
    seen.add(nx);
  }
}

/** the multiset of piece shapes the path is cut into (sizes in order from `from`) */
export function piecesOf(order: number[], w: number, sizes: number[]): string[] {
  const out: string[] = [];
  let k = 0;
  for (const n of sizes) {
    out.push(shapeKey(order.slice(k, k + n).map((i) => [Math.floor(i / w), i % w])));
    k += n;
  }
  return out.sort();
}

/** can this path be cut, from either end, into exactly these pieces (in some order)? */
export function cutsInto(order: number[], w: number, want: string[], wild = 0): boolean {
  const sizes = new Map<string, number>();
  for (const key of want) sizes.set(key, key.split(' ').length);
  // (a missing piece: any shape of `wild` cells)
  if (wild > 0) { want = [...want, '*']; sizes.set('*', wild); }
  const tryFrom = (ord: number[]) => {
    const left = [...want];
    const rec = (k: number): boolean => {
      if (k === ord.length) return left.length === 0;
      const tried = new Set<string>();
      for (let j = 0; j < left.length; j++) {
        const key = left[j];
        if (tried.has(key)) continue;
        tried.add(key);
        const n = sizes.get(key)!;
        if (k + n > ord.length) continue;
        if (key !== '*' && shapeKey(ord.slice(k, k + n).map((i) => [Math.floor(i / w), i % w])) !== key) continue;
        left.splice(j, 1);
        if (rec(k + n)) return true;
        left.splice(j, 0, key);
      }
      return false;
    };
    return rec(0);
  };
  return tryFrom(order) || tryFrom([...order].reverse());
}

/**
 * Pieces of a way, one character a cell: | - (straight), L J r 7 (bends: north+east, north+west,
 * south+east, south+west), + (two ways crossing: the path goes straight either way), n s e w (a
 * dead end going that way), ? (hidden: anything), . (nothing), W (a well).
 */
export type PathType = '|' | '-' | 'L' | 'J' | 'r' | '7';
export const allows = (ch: string, t: PathType) => ch === '?' || ch === t || (ch === '+' && (t === '|' || t === '-'));
/** the type of a cell of the path from the directions to its two neighbours on the path */
export function typeOf(w: number, i: number, a: number, b: number): PathType {
  const dir = (j: number) => (j === i - w ? 'N' : j === i + w ? 'S' : j === i + 1 ? 'E' : 'W');
  const d = [dir(a), dir(b)].sort().join('');
  return ({ NS: '|', EW: '-', EN: 'L', NW: 'J', ES: 'r', SW: '7' } as Record<string, PathType>)[d];
}
/** the type of every (non-well) cell of a path */
export function typeOfPath(lit: Uint8Array | number[], w: number, h: number, from: number): [number, PathType][] {
  const o = orderOf(lit, w, h, from);
  const out: [number, PathType][] = [];
  for (let k = 1; k < o.length - 1; k++) out.push([o[k], typeOf(w, o[k], o[k - 1], o[k + 1])]);
  return out;
}
/** how many paths (up to `max`) join the wells going only through pieces that allow them */
export function layoutPaths(w: number, h: number, wells: [number, number], lay: string, max = 2): number {
  const [A, B] = wells;
  const on = new Uint8Array(w * h);
  const nb = (i: number) => { const r = Math.floor(i / w), c = i % w; const o: number[] = []; if (r > 0) o.push(i - w); if (r < h - 1) o.push(i + w); if (c > 0) o.push(i - 1); if (c < w - 1) o.push(i + 1); return o; };
  let count = 0;
  on[A] = 1;
  const go = (prev: number, i: number) => {
    if (count >= max) return;
    for (const j of nb(i)) {
      if (j === prev || on[j]) continue;
      if (i !== A && !allows(lay[i], typeOf(w, i, prev, j))) continue;
      if (j === B) {
        // the end: nothing else of the path may touch it
        if (nb(B).every((k) => k === i || !on[k])) count++;
        continue;
      }
      if (lay[j] === 'W' || lay[j] === '.' || 'nsew'.includes(lay[j])) continue;
      // nothing of the path but i may touch j, and j may not touch the end unless it goes there next
      if (nb(j).some((k) => k !== i && on[k])) continue;
      on[j] = 1;
      if (nb(j).includes(B)) {
        if (allows(lay[j], typeOf(w, j, i, B)) && nb(B).every((k) => k === j || !on[k])) count++;
      } else go(i, j);
      on[j] = 0;
    }
  };
  go(-1, A);
  return count;
}

/**
 * Signals in time (the Lighthouse Cliffs): the path told as moves from a well — N E S W, north being
 * row 0. 'steps': one flash a step; 'runs': one flash a straight stretch (where it goes, not how
 * far). `broken`: the moves that way are never shown.
 */
export type SignalKind = 'steps' | 'runs';
export function signalOf(order: number[], w: number, kind: SignalKind, broken = ''): string {
  let out = '', prev = '';
  for (let k = 1; k < order.length; k++) {
    const d = order[k] === order[k - 1] - w ? 'N' : order[k] === order[k - 1] + w ? 'S' : order[k] === order[k - 1] + 1 ? 'E' : 'W';
    if (!(kind === 'runs' && d === prev) && d !== broken) out += d;
    prev = d;
  }
  return out;
}
/** how many paths (up to max) give this signal read from either well; `known`: '1' on, '0' off, '?' */
export function signalPaths(w: number, h: number, wells: [number, number], seq: string, kind: SignalKind, broken = '', known?: string, max = 2): number {
  const found = new Set<string>();
  const step: Record<string, number> = { N: -w, S: w, E: 1, W: -1 };
  const nb = (i: number) => { const r = Math.floor(i / w), c = i % w; const o: number[] = []; if (r > 0) o.push(i - w); if (r < h - 1) o.push(i + w); if (c > 0) o.push(i - 1); if (c < w - 1) o.push(i + 1); return o; };
  for (const [A, B] of [[wells[0], wells[1]], [wells[1], wells[0]]]) {
    const on = new Uint8Array(w * h);
    on[A] = 1;
    const path = [A];
    const go = (cur: number, prev: string, idx: number) => {
      if (found.size >= max) return;
      // next to the end: the only way on is into it
      const mustEnd = cur !== A && nb(cur).includes(B);
      for (const d of 'NESW') {
        const r = Math.floor(cur / w), c = cur % w;
        if ((d === 'N' && r === 0) || (d === 'S' && r === h - 1) || (d === 'W' && c === 0) || (d === 'E' && c === w - 1)) continue;
        const j = cur + step[d];
        if (on[j]) continue;
        if (mustEnd && j !== B) continue;
        if (known && known[j] === '0') continue;
        const emit = (kind === 'runs' && d === prev) || d === broken ? '' : d;
        if (emit && seq[idx] !== emit) continue;
        const ni = idx + (emit ? 1 : 0);
        if (j === B) {
          if (ni !== seq.length) continue;
          if (nb(B).some((k) => k !== cur && on[k])) continue;
          path.push(B);
          if (!known || [...known].every((ch, i) => ch !== '1' || path.includes(i))) found.add([...path].sort((x, y) => x - y).join(','));
          path.pop();
          continue;
        }
        if (j === wells[0] || j === wells[1]) continue;
        if (nb(j).some((k) => k !== cur && on[k])) continue;
        on[j] = 1; path.push(j);
        go(j, d, ni);
        on[j] = 0; path.pop();
      }
    };
    go(A, '', 0);
  }
  return found.size;
}

/**
 * Gears (the Windmill Vale): every cell holds a gear on the front plane (a), the back plane (b), both
 * on one axle (x), none (.), or unseen (?); wells: A B X. Gears on the same plane next to each other
 * mesh: the path is a train of meshing gears from well to well.
 */
const PLANES: Record<string, string> = { a: 'a', b: 'b', x: 'ab', A: 'a', B: 'b', X: 'ab', '?': 'ab', '.': '' };
export const meshes = (p: string, q: string) => [...(PLANES[p] ?? '')].some((c) => (PLANES[q] ?? '').includes(c));
/** how many paths (up to max) join the wells stepping only between cells that mesh */
export function gearPaths(w: number, h: number, wells: [number, number], lay: string, max = 2, known?: string): number {
  const [A, B] = wells;
  const on = new Uint8Array(w * h);
  const nb = (i: number) => { const r = Math.floor(i / w), c = i % w; const o: number[] = []; if (r > 0) o.push(i - w); if (r < h - 1) o.push(i + w); if (c > 0) o.push(i - 1); if (c < w - 1) o.push(i + 1); return o; };
  let count = 0;
  on[A] = 1;
  const go = (i: number) => {
    if (count >= max) return;
    const mustEnd = i !== A && nb(i).includes(B);
    for (const j of nb(i)) {
      if (on[j] || !meshes(lay[i], lay[j])) continue;
      if (known && known[j] === '0') continue;
      if (mustEnd && j !== B) continue;
      if (j === B) { if (nb(B).every((k) => k === i || !on[k]) && (!known || [...known].every((ch, k) => ch !== '1' || on[k] || k === B))) count++; continue; }
      if ('ABX'.includes(lay[j])) continue;
      if (nb(j).some((k) => k !== i && on[k])) continue;
      on[j] = 1;
      go(j);
      on[j] = 0;
    }
  };
  go(A);
  return count;
}
