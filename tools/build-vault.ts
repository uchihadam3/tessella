/**
 * Writes src/data/puzzles/hub.ts — the Hidden Vault's panel (opened by the constellations): a 9x9 path.
 * The vault's star map shows part of it (a star on a cell of the path, a faint ring off it, a cloud
 * where nothing can be told) — not enough alone (checked); the Resonant Hollow's crystals, counting,
 * answer the rest.
 *   npx tsx tools/build-vault.ts
 */
import { writeArea, type Spec } from './paths-lib';
import { solve } from '../src/puzzle/solver';
import { puzzle } from '../src/puzzle/board';

const path = '111W01111/100011001/100010001/110010001/011010011/001110110/W00001100/100111000/111100000';
const rows = path.split('/'), w = rows[0].length, h = rows.length, flat = rows.join('');
const grid = Array.from({ length: h }, (_, r) => [...flat.slice(r * w, r * w + w)].map((c) => (c === 'W' ? 'wa' : '.')).join(' ')).join('\n');
let s = 4242;
const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
let mask = '';
for (let t = 0; t < 4000 && !mask; t++) {
  const seen = [...flat].map((c) => (c === 'W' || rnd() < 0.55 ? '.' : '?')).join('');
  const target = [...flat].map((c, i) => (seen[i] === '?' ? '?' : c === '0' ? '0' : '1')).join('');
  const n = solve(puzzle('v', { grid, target: target.match(/.{9}/g)!.join('/'), targetDisplay: 'world', difficulty: 1 }), { maxSolutions: 2 }).solutions.length;
  if (n > 1) mask = seen.match(/.{9}/g)!.join('/');
}
const G: Record<string, Spec[]> = {
  vault: [{ path, difficulty: 10, seen: mask, seenAlone: false, note: 'O Cofre Escondido: o mapa de estrelas do teto mostra parte do caminho (estrela onde ele passa, um anel apagado onde não, nuvem onde não se sabe); os cristais da caverna contam o resto.' }],
};
writeArea('hub', 'O Pátio das Nove Luzes — o Cofre Escondido, aberto pelas constelações. (gerado por tools/build-vault.ts)', G, 'VAULT_SEEN');
// (the game knows this panel as 'hub.vault')
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'src/data/puzzles/hub.ts';
writeFileSync(f, readFileSync(f, 'utf8').replace(/hub\.vault\.1/g, 'hub.vault'));
