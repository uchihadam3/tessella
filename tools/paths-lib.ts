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
export type Spec = { path: string; note: string; difficulty: number; seen?: string; floor?: boolean; measure?: Measure[]; /** what the visible cells show: whether they are on the path (default), or only the measures */ seenShows?: 'path' | 'measure' };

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
    if (sp.seen && !sp.measure) {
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
    out += `    puzzle('${id}', {\n      grid: \`\n${grid}\n      \`,\n      target: '${target}',\n      targetDisplay: 'world',\n      difficulty: ${sp.difficulty},\n      note: '${sp.note.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}',\n    }),\n`;
  });
  out += '  ],\n';
}
out += '  secret: [],\n};\n\nexport default P;\n\n/** What each panel lets you see (for the world builder): \'.\' visible, \'?\' hidden. */\nexport const ' + seenName + ': Record<string, string> = ' + JSON.stringify(Object.fromEntries(Object.entries(G).flatMap(([g, l]) => l.map((s, i) => [`${area}.${g}.${i + 1}`, s.seen ?? ''])).filter(([, v]) => v)), null, 2) + ';\n';
  writeFileSync(file, out);
  console.log('written', file);
}
