/**
 * Shared by the area generators (tools/build-<area>.ts): writes an area's puzzle file from its
 * drawings, checking that every drawing is a path between its wells, that drawings lying on the
 * floor read only one way round, and that a panel seen only in part has a single answer.
 */
import { writeFileSync } from 'node:fs';
import { puzzle } from '../src/puzzle/board';
import { check } from '../src/puzzle/rules';
import { solve } from '../src/puzzle/solver';

/** path: W = well, 1 = path, 0 = dark. floor: read from any side. seen: '.' visible, '?' hidden */
export type Spec = { path: string; note: string; difficulty: number; seen?: string; floor?: boolean };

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
    if (sp.seen) {
      const m = sp.seen.replace(/\//g, '');
      const partial = target.replace(/\//g, '').split('').map((c, j) => (m[j] === '?' ? '?' : c));
      const pp = Array.from({ length: def.h }, (_, y) => partial.slice(y * w, y * w + w).join('')).join('/');
      const p2 = puzzle(id + '.seen', { grid: tok.map((r) => r.join(' ')).join('\n'), target: pp, targetDisplay: 'world', difficulty: 1 });
      const r2 = solve(p2, { maxSolutions: 2 });
      if (r2.solutions.length !== 1) throw new Error(`${id}: what can be seen allows ${r2.solutions.length} answers`);
    }
    out += `    puzzle('${id}', {\n      grid: \`\n${grid}\n      \`,\n      target: '${target}',\n      targetDisplay: 'world',\n      difficulty: ${sp.difficulty},\n      note: '${sp.note.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}',\n    }),\n`;
  });
  out += '  ],\n';
}
out += '  secret: [],\n};\n\nexport default P;\n\n/** What each panel lets you see (for the world builder): \'.\' visible, \'?\' hidden. */\nexport const ' + seenName + ': Record<string, string> = ' + JSON.stringify(Object.fromEntries(Object.entries(G).flatMap(([g, l]) => l.map((s, i) => [`${area}.${g}.${i + 1}`, s.seen ?? ''])).filter(([, v]) => v)), null, 2) + ';\n';
  writeFileSync(file, out);
  console.log('written', file);
}
