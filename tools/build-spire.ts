/**
 * Writes src/data/puzzles/spire.ts — the Sky Spire (secret, the hardest): on landings high up the tower,
 * each panel puts three or four of the island's ways together (cards and the lamps' trail too), each
 * showing only a part, on the island's biggest grids; only all together decide (no two do).
 * (Built on the Citadel's generator.)
 *
 * (was: the Citadel: every language at once.) It teaches nothing: each
 * panel puts two of the island's ways together (three in the crown), each one showing only a part of
 * the drawing — sand over the sun's floor, leaves heaped, paddies flooded, sockets filled with rubble,
 * urns over the parterre, mist before the lens's wall, folds in the cloth, cracks in the ice — and only
 * together do they leave one answer (checked). Where the Resonant Hollow's crystals stand, the cave
 * answers what is still missing.
 *   npx tsx tools/build-citadel.ts
 */
import { writeArea, type Spec } from './paths-lib';
import { solve } from '../src/puzzle/solver';
import { solvePaths } from '../src/puzzle/pathsolver';
import { puzzle } from '../src/puzzle/board';

/** the island's ways that can show part of a drawing */
type Way = 'sun' | 'leaves' | 'paddies' | 'sockets' | 'parterre' | 'lens' | 'cloth' | 'ice' | 'cards' | 'trail' | 'echo';
const rand = (seed: number) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const parse = (path: string) => { const rows = path.split('/'); return { w: rows[0].length, h: rows.length, flat: rows.join('') }; };
const rowsOf = (s: string, w: number) => s.match(new RegExp(`.{${w}}`, 'g'))!.join('/');
const gridOf = (path: string) => { const { w, h, flat } = parse(path); return Array.from({ length: h }, (_, r) => [...flat.slice(r * w, r * w + w)].map((c) => (c === 'W' ? 'wa' : '.')).join(' ')).join('\n'); };
const answers = (path: string, known: Set<number>) => {
  const { w, flat } = parse(path);
  const t = [...flat].map((c, i) => (known.has(i) || c === 'W' ? (c === '0' ? '0' : '1') : '?')).join('');
  return solve(puzzle('t', { grid: gridOf(path), target: rowsOf(t, w), targetDisplay: 'world', difficulty: 1 }), { maxSolutions: 2 }).solutions.length;
};

/**
 * Masks for n ways ('.' shown, '?' hidden in that way): each way shows `share` of the cells; no way
 * alone leaves one answer, all together do (or, with the cave's echo, need not).
 */
function masks(path: string, n: number, share: number, seed: number, echo = false, rowsFor: boolean[] = [], pairs = false): string[] {
  const { w, flat } = parse(path);
  const cells = [...flat].map((_, i) => i).filter((i) => flat[i] !== 'W');
  for (let s = seed; s < seed + 8000; s++) {
    const rnd = rand(s);
    const shown: Set<number>[] = Array.from({ length: n }, () => new Set<number>());
    // every cell is shown by at least one way (unless the cave is to tell it), each way a share of them
    for (const i of cells) {
      const k = Math.floor(rnd() * n);
      if (!echo || rnd() < 0.8) shown[k].add(i);
      for (let j = 0; j < n; j++) if (j !== k && rnd() < share - 1 / n) shown[j].add(i);
    }
    // (cards and the trail show whole rows: a row is shown if most of it was)
    rowsFor.forEach((byRow, j) => {
      if (!byRow) return;
      const { h } = parse(path);
      for (let r = 0; r < h; r++) {
        const row = cells.filter((i) => Math.floor(i / w) === r);
        const n2 = row.filter((i) => shown[j].has(i)).length;
        row.forEach((i) => (n2 * 2 >= row.length ? shown[j].add(i) : shown[j].delete(i)));
      }
    });
    if (shown.some((sh) => answers(path, sh) === 1)) continue;
    if (pairs && shown.some((a1, x) => shown.some((b1, y) => y > x && answers(path, new Set([...a1, ...b1])) === 1))) continue;
    const all = new Set(shown.flatMap((sh) => [...sh]));
    if (!echo && answers(path, all) !== 1) continue;
    if (echo && answers(path, all) === 1) continue;
    return shown.map((sh) => rowsOf([...flat].map((c, i) => (c === 'W' || sh.has(i) ? '.' : '?')).join(''), w));
  }
  throw new Error('no masks for ' + path);
}

/** the parterre's two copies: flowers a b c, the second differing on the path; urns ('?') where the mask hides */
function twins(path: string, mask: string, seed: number): string {
  const { w, flat } = parse(path);
  const m = mask.replace(/\//g, '');
  const rnd = rand(seed);
  const C = 'abc';
  const A = [...flat].map((c) => (c === 'W' ? 'W' : C[Math.floor(rnd() * 3)]));
  const B = A.map((c, i) => (c === 'W' ? 'W' : flat[i] === '1' ? C.replace(c, '')[Math.floor(rnd() * 2)] : c));
  // the urns stand on one copy or the other
  const a2 = A.map((c, i) => (m[i] === '?' && rnd() < 0.5 ? '?' : c)), b2 = B.map((c, i) => (m[i] === '?' && a2[i] !== '?' ? '?' : c));
  return rowsOf(a2.join(''), w) + ';' + rowsOf(b2.join(''), w);
}
/** the ice's shallower layers: other paths between the same wells */
function layers(path: string, n: number, seed: number): string[] {
  const { w, flat } = parse(path);
  const all = solvePaths(puzzle('d', { grid: gridOf(path), difficulty: 1 }), 3000, 20_000_000, 30_000);
  const rnd = rand(seed);
  const cands = all.solutions.filter((s) => s.some((v, i) => (v ? 1 : 0) !== (flat[i] === '0' ? 0 : 1)));
  return Array.from({ length: n }, () => { const p = cands[Math.floor(rnd() * cands.length)]; return rowsOf([...flat].map((c, i) => (c === 'W' ? 'W' : p[i] ? '1' : '0')).join(''), w); });
}

const spec = (path: string, ways: Way[], difficulty: number, note: string, seed: number, share = 0.62, pairs = true): Spec => {
  const echo = ways.includes('echo');
  const shownBy = ways.filter((x) => x !== 'echo');
  const ms = masks(path, shownBy.length, share, seed, echo, shownBy.map((x) => x === 'cards' || x === 'trail'), pairs);
  const extra: Record<string, unknown> = {};
  shownBy.forEach((wy, k) => {
    if (wy === 'parterre') extra.parterre = twins(path, ms[k], seed + 7);
    if (wy === 'ice') extra.layers = layers(path, 3, seed + 9);
  });
  return { path, difficulty, note, layout: JSON.stringify({ ways: shownBy, masks: ms, echo, ...extra }) };
};

const G: Record<string, Spec[]> = {
  ascent: [
    spec('1W01111/1001001/1001011/1001010/1011011/1010W01/1110111', ['cards', 'ice', 'sun'], 10, 'Subida: os cartões, o gelo e o sol — cada um uma parte; nenhum par basta.', 51, 0.5),
    spec('1110111/1010101/1010101/10W0101/1001101/1101001/01110W1', ['trail', 'cloth', 'leaves'], 10, 'Subida: o rastro das lâmpadas, o pano e as folhas.', 52, 0.5),
    spec('W000111/1110101/0011101/1W00001/1011101/1010101/1110111', ['parterre', 'lens', 'cards'], 10, 'Subida: os canteiros, o lampejo e os cartões.', 53, 0.5),
    spec('1110111/1010101/1011101/1000011/10W1110/110000W/0111111', ['sockets', 'paddies', 'trail'], 10, 'Subida: os encaixes, o arrozal e o rastro.', 54, 0.5),
  ],
  heights: [
    spec('11111111/10000001/101W0111/10100100/10110111/11011001/01001011/011110W0', ['sun', 'cloth', 'ice'], 10, 'Alturas: oito por oito — o sol, o pano e o gelo.', 61, 0.5),
    spec('11101111/10111001/10000001/10000011/10111010/10101110/1011000W/1W011111', ['cards', 'parterre', 'leaves'], 10, 'Alturas: os cartões, os canteiros e as folhas.', 62, 0.5),
    spec('00111111/11100001/10011101/100W0101/10001101/10111001/10100001/1110W111', ['lens', 'sockets', 'trail'], 10, 'Alturas: o lampejo, os encaixes e o rastro.', 63, 0.5),
    spec('1111W01W/10000010/10000010/10111011/10101101/10110101/10010101/11110111', ['paddies', 'ice', 'cards', 'echo'], 10, 'Alturas: o arrozal, o gelo, os cartões — e a caverna para o resto.', 64, 0.42),
  ],
  sky: [
    spec('001W0111/01101101/01011001/01010011/1101W010/10000011/10111101/11100111', ['sun', 'leaves', 'cloth', 'trail'], 10, 'Céu: quatro jeitos, cada um um pedaço.', 71, 0.4),
    spec('1W01110/1011011/1010001/1011011/1001010/1001011/111100W', ['parterre', 'ice', 'lens', 'sockets'], 10, 'Céu: os canteiros, o gelo, o lampejo e os encaixes.', 72, 0.4),
    spec('1111110/1000011/1110001/0010111/1110W00/100001W/1111110', ['cards', 'paddies', 'sun', 'echo'], 10, 'Céu: os cartões, o arrozal, o sol — e a caverna.', 73, 0.38),
  ],
  apex: [
    spec('11111111/10000001/101W0111/10100100/10110111/11011001/01001011/011110W0', ['sun', 'leaves', 'parterre', 'ice', 'cards'], 10, 'O ápice: cinco jeitos da ilha, cada um com o seu pedaço.', 81, 0.34),
    spec('11101111/10111001/10000001/10000011/10111010/10101110/1011000W/1W011111', ['lens', 'cloth', 'sockets', 'trail', 'paddies', 'echo'], 10, 'O ápice: tudo — e a caverna responde o que nenhum mostra.', 82, 0.3),
  ],
};
writeArea('spire', 'A Torre do Céu — secreta, a mais difícil. Cada painel é um caminho de luz entre os seus dois poços; nos\npatamares da torre, cada um junta três, quatro ou cinco jeitos da ilha, cada um com só um pedaço; só\ntodos juntos decidem. (gerado por tools/build-spire.ts)', G, 'SPIRE_SEEN');
