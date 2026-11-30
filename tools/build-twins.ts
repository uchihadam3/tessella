/**
 * Writes src/data/puzzles/twins.ts — the Mirror Lake: "the still water keeps it". Three readings:
 *   bottom  stones on the lake's bottom where the path runs: still water shows its bottom only to
 *           someone looking down from high above (lower, it mirrors the sky); mud clouds some ('?')
 *   ice     blocks of lake ice from the ice house, with bubbles caught at several depths, each layer a
 *           drawing; the path is the deepest layer (the one level with the lines cut in the block's
 *           floor) — tell the layers apart by moving the head; cracks hide some cells ('?')
 *   nets    the twin fishermen's two nets: the great fish swam from one float to the other through
 *           both, tearing them; other holes are each net's own wear. The path is torn in both; a
 *           mended cell can no longer tell ('m').
 * Each checked to leave one answer.
 *   npx tsx tools/build-twins.ts
 */
import { writeArea, type Spec } from './paths-lib';
import { solve } from '../src/puzzle/solver';
import { solvePaths } from '../src/puzzle/pathsolver';
import { puzzle } from '../src/puzzle/board';

const rand = (seed: number) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const parse = (path: string) => {
  const rows = path.split('/');
  const h = rows.length, w = rows[0].length, flat = rows.join('');
  return { w, h, flat };
};
const rowsOf = (s: string, w: number) => s.match(new RegExp(`.{${w}}`, 'g'))!.join('/');
const gridOf = (path: string) => { const { w, h, flat } = parse(path); return Array.from({ length: h }, (_, r) => [...flat.slice(r * w, r * w + w)].map((c) => (c === 'W' ? 'wa' : '.')).join(' ')).join('\n'); };
const unique = (path: string, target: string) => solve(puzzle('t', { grid: gridOf(path), target, targetDisplay: 'world', difficulty: 1 }), { maxSolutions: 2 }).solutions.length === 1;

/** mud over n cells that still leaves one answer */
function mud(path: string, n: number, seed: number): string {
  const { w, flat } = parse(path);
  for (let s = seed; s < seed + 5000; s++) {
    const rnd = rand(s);
    const cells = [...flat].map((_, i) => i).filter((i) => flat[i] !== 'W');
    const pick = new Set<number>();
    while (pick.size < n) pick.add(cells[Math.floor(rnd() * cells.length)]);
    const t = [...flat].map((c, i) => (pick.has(i) ? '?' : c === '0' ? '0' : '1')).join('');
    if (unique(path, rowsOf(t, w))) return rowsOf([...flat].map((_, i) => (pick.has(i) ? '?' : '.')).join(''), w);
  }
  throw new Error('no mud for ' + path);
}

/** other paths between the same wells (the shallower layers of bubbles), as drawings */
function layers(path: string, n: number, seed: number): string[] {
  const { w, flat } = parse(path);
  const all = solvePaths(puzzle('d', { grid: gridOf(path), difficulty: 1 }), 4000, 20_000_000, 30_000);
  const len = [...flat].filter((c) => c !== '0').length;
  const rnd = rand(seed);
  const cands = all.solutions.filter((s) => s.some((v, i) => (v ? 1 : 0) !== (flat[i] === '0' ? 0 : 1)) && Math.abs(s.reduce((x, y) => x + y, 0) - len) <= 4);
  const out: string[] = [];
  for (let k = 0; k < n; k++) {
    const pick = cands[Math.floor(rnd() * cands.length)];
    out.push(rowsOf([...flat].map((c, i) => (c === 'W' ? 'W' : pick[i] ? '1' : '0')).join(''), w));
  }
  return out;
}

/**
 * The two nets: each torn on the path and on its own other cells (never the same ones); some cells
 * mended ('m') in one net or the other. Returns 'net1;net2' (rows) and what can be told ('?').
 */
function nets(path: string, wear: number, mended: number, seed: number) {
  const { w, flat } = parse(path);
  for (let s = seed; s < seed + 5000; s++) {
    const rnd = rand(s);
    const off = [...flat].map((_, i) => i).filter((i) => flat[i] === '0');
    const n1 = new Set<number>(), n2 = new Set<number>();
    for (const i of off) { const r = rnd(); if (r < wear) n1.add(i); else if (r < 2 * wear) n2.add(i); }
    const m1 = new Set<number>(), m2 = new Set<number>();
    const cells = [...flat].map((_, i) => i).filter((i) => flat[i] !== 'W');
    while (m1.size < mended) m1.add(cells[Math.floor(rnd() * cells.length)]);
    while (m2.size < mended) m2.add(cells[Math.floor(rnd() * cells.length)]);
    const torn1 = (i: number) => flat[i] !== '0' || n1.has(i), torn2 = (i: number) => flat[i] !== '0' || n2.has(i);
    const show = (i: number, torn: (i: number) => boolean, m: Set<number>) => (flat[i] === 'W' ? 'W' : m.has(i) ? 'm' : torn(i) ? '1' : '0');
    const net1 = [...flat].map((_, i) => show(i, torn1, m1)).join(''), net2 = [...flat].map((_, i) => show(i, torn2, m2)).join('');
    // what the two together tell: torn in both → on; whole in either → off; else unknown
    const tell = [...flat].map((c, i) => (c === 'W' ? '1' : net1[i] === '0' || net2[i] === '0' ? '0' : net1[i] === '1' && net2[i] === '1' ? '1' : '?')).join('');
    if (!unique(path, rowsOf(tell, w))) continue;
    // (and neither net alone is enough)
    const alone = (net: string) => [...flat].map((c, i) => (c === 'W' ? '1' : net[i] === '0' ? '0' : '?')).join('');
    if (unique(path, rowsOf(alone(net1), w)) || unique(path, rowsOf(alone(net2), w))) continue;
    return { layout: rowsOf(net1, w) + ';' + rowsOf(net2, w), tell: rowsOf(tell, w) };
  }
  throw new Error('no nets for ' + path);
}
/** what the two nets tell, as a seen mask ('?' where they cannot tell) */
const seenOf = (tell: string) => tell.replace(/[01]/g, '.');

const N2 = nets('W0W1/1001/1101/0111', 0.25, 0, 23);
const N6 = nets('00W11/0W001/11001/10111/11100', 0.3, 2, 63);
const N9 = nets('0001W/11110/1000W/11011/01110', 0.35, 4, 93);
const N12 = nets('011100/110111/10000W/110W10/011010/001110', 0.35, 5, 123);
const N17 = nets('0000111/1111101/1000011/10W0110/101110W/1100011/0111110', 0.4, 9, 173);
const L3 = layers('0111/1101/1011/W0W0', 1, 33);
const L5 = layers('00111/11101/10011/10010/1W01W', 2, 53);
const L8 = layers('1111W/10000/1001W/10110/11100', 2, 83);
const L11 = layers('111000/1010W0/10W011/110001/010011/011110', 3, 113);
const L14 = layers('001111/011001/110111/10W100/110000/011W00', 3, 143);
const L16 = layers('0001111/0111001/1100111/1000100/100W10W/1000011/1111110', 4, 163);

// heart 1: the bottom under mud, and the nets over the muddy part — only together
function bottomAndNets(path: string, seed: number) {
  const { w, flat } = parse(path);
  for (let s = seed; s < seed + 3000; s++) {
    const rnd = rand(s);
    const pick = new Set<number>();
    while (pick.size < 14) { const i = Math.floor(rnd() * flat.length); if (flat[i] !== 'W') pick.add(i); }
    const t = [...flat].map((c, i) => (pick.has(i) ? '?' : c === '0' ? '0' : '1')).join('');
    if (unique(path, rowsOf(t, w))) continue;
    const n = nets(path, 0.35, 6, s);
    // the nets tell their part; where they cannot, the bottom might
    const both = [...flat].map((c, i) => { const nt = n.tell.replace(/\//g, '')[i]; return nt !== '?' ? nt : pick.has(i) ? '?' : c === '0' ? '0' : '1'; }).join('');
    if (!unique(path, rowsOf(both, w))) continue;
    return { mud: rowsOf([...flat].map((_, i) => (pick.has(i) ? '?' : '.')).join(''), w), nets: n.layout };
  }
  throw new Error('bottom and nets');
}
const H1 = bottomAndNets('01110W1/0101101/1100101/100W101/1000001/1100011/0111110', 201);

const G: Record<string, Spec[]> = {
  pier: [
    { path: '011W/1100/100W/1111', difficulty: 3, note: 'Da ponta do píer, olhando para baixo, a água parada mostra o fundo: as pedras do caminho. De longe, ela só espelha o céu.' },
    { path: 'W0W1/1001/1101/0111', difficulty: 4, seen: seenOf(N2.tell), layout: N2.layout, note: 'As duas redes dos pescadores gêmeos: o peixe grande atravessou as duas. O caminho está rasgado nas duas.' },
    { path: '0111/1101/1011/W0W0', difficulty: 4, layout: L3.join(';'), note: 'Um bloco de gelo da casa do gelo, com bolhas presas em duas alturas: o caminho é a camada funda.' },
  ],
  shore: [
    { path: '00111/01101/1100W/10000/1111W', difficulty: 5, note: 'O fundo, longe dos píeres: só do alto se vê.' },
    { path: '00111/11101/10011/10010/1W01W', difficulty: 6, layout: L5.join(';'), note: 'Três camadas de bolhas no gelo: mexer a cabeça para ver qual é a mais funda.' },
    { path: '00W11/0W001/11001/10111/11100', difficulty: 6, seen: seenOf(N6.tell), layout: N6.layout, note: 'Redes com remendos: onde uma foi remendada, já não diz nada.' },
    { path: '11100/W0111/0W001/01011/01110', difficulty: 7, seen: mud('11100/W0111/0W001/01011/01110', 5, 74), note: 'O fundo, com lodo em cima de algumas pedras: deduzir.' },
    { path: '1111W/10000/1001W/10110/11100', difficulty: 7, layout: L8.join(';'), seen: mud('1111W/10000/1001W/10110/11100', 3, 84), note: 'O gelo rachado: as rachaduras escondem partes; e as camadas mentem.' },
    { path: '0001W/11110/1000W/11011/01110', difficulty: 7, seen: seenOf(N9.tell), layout: N9.layout, note: 'Uma rede no varal, a outra no fundo do barco do outro gêmeo.' },
  ],
  ice: [
    { path: '111100/100100/10W10W/110011/011010/001110', difficulty: 8, seen: mud('111100/100100/10W10W/110011/011010/001110', 6, 104), note: 'O fundo no meio do lago, só visto do alto da torre da ilha, com lodo.' },
    { path: '111000/1010W0/10W011/110001/010011/011110', difficulty: 8, layout: L11.join(';'), note: 'Quatro camadas de bolhas num bloco grande.' },
    { path: '011100/110111/10000W/110W10/011010/001110', difficulty: 8, seen: seenOf(N12.tell), layout: N12.layout, note: 'As redes grandes, muito gastas e muito remendadas.' },
    { path: '001111/011001/110111/10W100/110000/011W00', difficulty: 9, layout: L14.join(';'), seen: mud('001111/011001/110111/10W100/110000/011W00', 5, 144), note: 'O bloco maior, rachado.' },
    { path: '011111/110001/W00001/01W001/010001/011111', difficulty: 9, seen: mud('011111/110001/W00001/01W001/010001/011111', 9, 154), note: 'O fundo debaixo da ponte, quase todo no lodo.' },
  ],
  heart: [
    { path: '01110W1/0101101/1100101/100W101/1000001/1100011/0111110', difficulty: 10, seen: H1.mud, seenAlone: false, layout: H1.nets, note: 'Coração: o fundo com lodo, e as redes por cima — só os dois juntos.' },
    { path: '0001111/0111001/1100111/1000100/100W10W/1000011/1111110', difficulty: 10, layout: L16.join(';'), seen: mud('0001111/0111001/1100111/1000100/100W10W/1000011/1111110', 6, 164), note: 'Coração: cinco camadas de bolhas, e o gelo rachado.' },
    { path: '0000111/1111101/1000011/10W0110/101110W/1100011/0111110', difficulty: 10, seen: seenOf(N17.tell), layout: N17.layout, note: 'Coração: as redes mais gastas e remendadas, uma em cada margem.' },
    { path: '1110000/W011000/0001100/1110110/1011011/1001101/11W0111', difficulty: 10, seen: mud('1110000/W011000/0001100/1110110/1011011/1001101/11W0111', 12, 184), note: 'Coração: o fundo inteiro, longe de tudo, quase todo no lodo.' },
    { path: 'W000111/1110101/0011101/1W00001/1011101/1010101/1110111', difficulty: 10, layout: layers('W000111/1110101/0011101/1W00001/1011101/1010101/1110111', 4, 193).join(';'), note: 'Coração: um bloco de gelo enorme, as camadas quase iguais.' },
  ],
};
writeArea('twins', 'O Lago Espelhado — a água parada guarda. Cada painel é um caminho de luz entre os seus dois poços; aqui\nele está no fundo do lago (visto só do alto), no gelo (a camada mais funda) e nas redes dos pescadores\ngêmeos (rasgadas nas duas). (gerado por tools/build-twins.ts)', G, 'LAKE_SEEN');
