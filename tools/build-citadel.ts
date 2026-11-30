/**
 * Writes src/data/puzzles/citadel.ts — the Citadel: every language at once. It teaches nothing: each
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
type Way = 'sun' | 'leaves' | 'paddies' | 'sockets' | 'parterre' | 'lens' | 'cloth' | 'ice' | 'echo';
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
function masks(path: string, n: number, share: number, seed: number, echo = false): string[] {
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
    if (shown.some((sh) => answers(path, sh) === 1)) continue;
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

const spec = (path: string, ways: Way[], difficulty: number, note: string, seed: number, share = 0.62): Spec => {
  const echo = ways.includes('echo');
  const shownBy = ways.filter((x) => x !== 'echo');
  const ms = masks(path, shownBy.length, share, seed, echo);
  const extra: Record<string, unknown> = {};
  shownBy.forEach((wy, k) => {
    if (wy === 'parterre') extra.parterre = twins(path, ms[k], seed + 7);
    if (wy === 'ice') extra.layers = layers(path, 3, seed + 9);
  });
  return { path, difficulty, note, layout: JSON.stringify({ ways: shownBy, masks: ms, echo, ...extra }) };
};

const G: Record<string, Spec[]> = {
  gate: [
    spec('11101W/101110/110000/010W11/010001/011111', ['sun', 'leaves'], 9, 'O sol no chão, com areia por cima; e as folhas que o vento juntou, com montes que escondem: cada um diz uma parte.', 11),
    spec('111111/W00001/00W011/111010/100110/111100', ['paddies', 'sockets'], 9, 'O arrozal colhido com arrozais alagados; e os encaixes na muralha, com entulho.', 12),
    spec('1W0111/100101/111101/000001/W10111/011100', ['parterre', 'cloth'], 9, 'Os canteiros gêmeos com vasos; e o avesso do pano, dobrado.', 13),
    spec('1110W1/101101/100101/100W01/111001/001111', ['lens', 'ice'], 9, 'O lampejo da torre no muro, com névoa; e o bloco de gelo, rachado.', 14),
  ],
  court: [
    spec('111000/101111/100001/110W01/010101/W10111', ['sun', 'cloth'], 10, 'O sol e o avesso do pano.', 21),
    spec('01110W/110101/100111/100000/11001W/011110', ['leaves', 'ice'], 10, 'As folhas e o gelo.', 22),
    spec('11W000/100111/100101/110W01/011001/001111', ['paddies', 'lens'], 10, 'O arrozal e o lampejo.', 23),
    spec('0W011W/110100/100100/100111/111001/001111', ['sockets', 'parterre'], 10, 'Os encaixes e os canteiros gêmeos.', 24),
    spec('11101W/101010/10W011/110001/011101/000111', ['sun', 'echo'], 10, 'O sol com areia; o que ele não mostra, a caverna responde.', 25),
    spec('111100/100100/100110/10W011/101101/1W0111', ['ice', 'echo'], 10, 'O gelo rachado; e os cristais da caverna respondendo.', 26),
  ],
  halls: [
    spec('111000W/1011111/1100000/0111111/W000001/1100001/0111111', ['leaves', 'paddies'], 10, 'Salões: as folhas e o arrozal.', 31, 0.6),
    spec('0000111/1110W01/1010011/1011010/1001011/1101101/01W0111', ['sockets', 'cloth'], 10, 'Salões: os encaixes e o pano.', 32, 0.6),
    spec('1W01110/1011011/1010001/1011001/110W011/0100110/0111100', ['parterre', 'lens'], 10, 'Salões: os canteiros e o lampejo.', 33, 0.6),
    spec('W101111/0101001/0101W01/0100001/1100001/1011101/1110111', ['sun', 'ice'], 10, 'Salões: o sol e o gelo.', 34, 0.6),
    spec('W000111/1110101/0011101/1W00001/1011101/1010101/1110111', ['cloth', 'echo'], 10, 'Salões: o pano dobrado, e a caverna.', 35, 0.6),
    spec('1110111/1010101/W011101/0000001/1110011/1010010/W011110', ['paddies', 'echo'], 10, 'Salões: o arrozal alagado, e a caverna.', 36, 0.6),
  ],
  crown: [
    spec('1110111/1010101/1011101/1000011/10W1110/110000W/0111111', ['sun', 'parterre', 'ice'], 10, 'Coroa: o sol, os canteiros e o gelo — só os três juntos.', 41, 0.5),
    spec('W011100/1010110/1010010/1010110/101010W/1010101/1110111', ['leaves', 'sockets', 'lens'], 10, 'Coroa: as folhas, os encaixes e o lampejo.', 42, 0.5),
    spec('1W01110/1011011/1010001/1011011/1001010/1001011/111100W', ['paddies', 'cloth', 'echo'], 10, 'Coroa: o arrozal, o pano e a caverna.', 43, 0.5),
    spec('1111110/1000011/1110001/0010111/1110W00/100001W/1111110', ['sun', 'leaves', 'parterre', 'echo'], 10, 'Coroa: o sol, as folhas, os canteiros — e a caverna para o resto.', 44, 0.45),
  ],
};
writeArea('citadel', 'A Cidadela — todas as linguagens. Cada painel é um caminho de luz entre os seus dois poços; aqui nada\nensina: cada um junta dois (ou três) jeitos da ilha, cada um mostrando só uma parte, e só juntos decidem;\nonde há cristais, a caverna responde o resto. (gerado por tools/build-citadel.ts)', G, 'CITADEL_SEEN');
