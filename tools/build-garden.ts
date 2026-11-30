/**
 * Writes src/data/puzzles/contour.ts — the Hedge Garden: "reading the garden". The path is in the
 * garden's own design, read three ways:
 *   pieces  every bed of the parterre holds a piece of low hedge (straight or bent): the path's own
 *           pieces join into one hedge from well to well, the others are loose (some beds grown over:
 *           deduce). Also raked into the gravel of the dry garden, around its rocks.
 *   knot    the knot garden: strands of hedge crossing one over the other; the path is the strand
 *           that runs from one well to the other (some crossings hidden under clipped balls).
 *   twins   two parterres made one like the other (mirrored or turned): the path is where they differ
 *           (urns standing on some beds of each).
 * Each is checked to leave one answer (tools/paths-lib.ts).
 *   npx tsx tools/build-garden.ts
 */
import { writeArea, type Spec, layoutPaths, typeOfPath, orderOf } from './paths-lib';
import { solve } from '../src/puzzle/solver';
import { puzzle } from '../src/puzzle/board';

const rand = (seed: number) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const parse = (path: string) => {
  const rows = path.split('/');
  const h = rows.length, w = rows[0].length;
  const flat = rows.join('');
  const lit = Uint8Array.from(flat, (c) => (c === '0' ? 0 : 1));
  const wells = [...flat].map((c, i) => (c === 'W' ? i : -1)).filter((i) => i >= 0) as [number, number];
  return { w, h, flat, lit, wells };
};
const rowsOf = (s: string, w: number) => s.match(new RegExp(`.{${w}}`, 'g'))!.join('/');
const PIECES = ['|', '-', 'L', 'J', 'r', '7'];
const STUB = ['n', 's', 'e', 'w'];

/** the path's own pieces, and loose ones (`fill` of the other beds; some dead ends) */
function pieces(path: string, seed: number, fill: number, stubs = 0): string {
  const { w, h, lit, wells } = parse(path);
  const rnd = rand(seed);
  const out = Array.from({ length: w * h }, () => '.');
  wells.forEach((i) => (out[i] = 'W'));
  for (const [i, t] of typeOfPath(lit, w, h, wells[0])) out[i] = t;
  for (let i = 0; i < w * h; i++) if (!lit[i] && rnd() < fill) out[i] = rnd() < stubs ? STUB[Math.floor(rnd() * 4)] : PIECES[Math.floor(rnd() * 6)];
  return out.join('');
}

/** the knot: the path's strand, and other strands winding over the beds, crossing where both run straight */
function knot(path: string, seed: number, strands: number, len: number): string {
  const { w, h, lit, wells } = parse(path);
  const rnd = rand(seed);
  const out = Array.from({ length: w * h }, () => '.');
  wells.forEach((i) => (out[i] = 'W'));
  for (const [i, t] of typeOfPath(lit, w, h, wells[0])) out[i] = t;
  const nb = (i: number) => { const r = Math.floor(i / w), c = i % w; const o: number[] = []; if (r > 0) o.push(i - w); if (r < h - 1) o.push(i + w); if (c > 0) o.push(i - 1); if (c < w - 1) o.push(i + 1); return o; };
  const dirOf = (a: number, b: number) => (b === a - w ? 'n' : b === a + w ? 's' : b === a + 1 ? 'e' : 'w');
  const opp: Record<string, string> = { n: 's', s: 'n', e: 'w', w: 'e' };
  const typeFrom = (d1: string, d2: string) => ({ ns: '|', ew: '-', en: 'L', nw: 'J', es: 'r', sw: '7' } as Record<string, string>)[[d1, d2].sort().join('')];
  for (let k = 0; k < strands; k++) {
    for (let tries = 0; tries < 60; tries++) {
      const s0 = Math.floor(rnd() * w * h);
      if (out[s0] !== '.') continue;
      const walk = [s0];
      const cross = new Set<number>();
      let cur = s0, last = '';
      for (let step = 0; step < len; step++) {
        const opts = nb(cur).filter((j) => {
          if (walk.includes(j) && !cross.has(j)) return false;
          if (out[j] === '.') return true;
          // cross a straight piece, going straight across it, and only then go on straight
          const d = dirOf(cur, j);
          return (out[j] === '|' && (d === 'e' || d === 'w')) || (out[j] === '-' && (d === 'n' || d === 's'));
        }).filter((j) => !walk.includes(j));
        if (!opts.length) break;
        // (prefer going on straight a little)
        const straight = opts.find((j) => dirOf(cur, j) === last);
        const j = straight && rnd() < 0.45 ? straight : opts[Math.floor(rnd() * opts.length)];
        const d = dirOf(cur, j);
        if (out[j] !== '.') {
          // the cell after the crossing must be free
          const r = Math.floor(j / w), c = j % w;
          const nxt = d === 'n' ? (r > 0 ? j - w : -1) : d === 's' ? (r < h - 1 ? j + w : -1) : d === 'e' ? (c < w - 1 ? j + 1 : -1) : c > 0 ? j - 1 : -1;
          if (nxt < 0 || out[nxt] !== '.' || walk.includes(nxt)) break;
          cross.add(j);
          walk.push(j);
          walk.push(nxt);
          cur = nxt;
        } else { walk.push(j); cur = j; }
        last = d;
      }
      if (walk.length < 4) continue;
      // write the strand: its ends are dead ends (clipped balls), its crossings +
      for (let q = 0; q < walk.length; q++) {
        const i = walk[q];
        if (cross.has(i)) { out[i] = '+'; continue; }
        const ds: string[] = [];
        if (q > 0) ds.push(dirOf(i, walk[q - 1]));
        if (q < walk.length - 1) ds.push(dirOf(i, walk[q + 1]));
        out[i] = ds.length === 1 ? ds[0] : typeFrom(ds[0], ds[1]);
      }
      void opp;
      break;
    }
  }
  return out.join('');
}

/** `n` beds grown over (shown as '?'), chosen so that the pieces still leave one path */
function overgrow(path: string, lay: string, n: number, seed: number, onPathShare = 0.7): string {
  const { w, h, wells, lit } = parse(path);
  for (let s = seed; s < seed + 4000; s++) {
    const rnd = rand(s);
    const cells = [...lay].map((_, i) => i).filter((i) => lay[i] !== 'W');
    const onP = cells.filter((i) => lit[i]), off = cells.filter((i) => !lit[i]);
    const pick = new Set<number>();
    while (pick.size < n) { const from = rnd() < onPathShare ? onP : off; pick.add(from[Math.floor(rnd() * from.length)]); }
    const l2 = [...lay].map((c, i) => (pick.has(i) ? '?' : c)).join('');
    if (layoutPaths(w, h, wells, l2, 2) === 1) return l2;
  }
  throw new Error('no way to grow over ' + n + ' beds of ' + path);
}

/** two parterres of flowers (colours a b c d), the second differing on the path; ';'-joined */
function twins(path: string, seed: number, colours: number): string {
  const { flat } = parse(path);
  const rnd = rand(seed);
  const C = 'abcd'.slice(0, colours);
  const A = [...flat].map((c) => (c === 'W' ? 'W' : C[Math.floor(rnd() * colours)]));
  const B = A.map((c, i) => (c === 'W' ? 'W' : flat[i] === '1' ? C.replace(c, '')[Math.floor(rnd() * (colours - 1))] : c));
  return A.join('') + ';' + B.join('');
}

/** urns on `n` beds of each parterre (shown as '?' in that copy), so that what is left has one answer */
function urns(path: string, tw: string, n: number, seed: number): { layout: string; seen: string } {
  const { w, h, flat } = parse(path);
  const [A, B] = tw.split(';');
  const grid = [...flat].map((c) => (c === 'W' ? 'wa' : '.'));
  const tok = Array.from({ length: h }, (_, r) => grid.slice(r * w, r * w + w).join(' ')).join('\n');
  for (let s = seed; s < seed + 4000; s++) {
    const rnd = rand(s);
    const cells = [...flat].map((_, i) => i).filter((i) => flat[i] !== 'W');
    const ua = new Set<number>(), ub = new Set<number>();
    while (ua.size < n) ua.add(cells[Math.floor(rnd() * cells.length)]);
    while (ub.size < n) ub.add(cells[Math.floor(rnd() * cells.length)]);
    const seen = [...flat].map((_, i) => (ua.has(i) || ub.has(i) ? '?' : '.')).join('');
    const target = [...flat].map((c, i) => (seen[i] === '?' ? '?' : c === '0' ? '0' : '1')).join('');
    const r = solve(puzzle('t', { grid: tok, target: rowsOf(target, w), targetDisplay: 'world', difficulty: 1 }), { maxSolutions: 2 });
    if (r.solutions.length !== 1) continue;
    const a2 = [...A].map((c, i) => (ua.has(i) ? '?' : c)).join('');
    const b2 = [...B].map((c, i) => (ub.has(i) ? '?' : c)).join('');
    return { layout: rowsOf(a2, w) + ';' + rowsOf(b2, w), seen: rowsOf(seen, w) };
  }
  throw new Error('no urns for ' + path);
}

/** two pipe beds, each with its own beds grown over: what one hides the other may show */
function pipeTwins(path: string, lay: string, n: number, seed: number) {
  const { w, h, wells } = parse(path);
  for (let s = seed; s < seed + 6000; s++) {
    const rnd = rand(s);
    const cells = [...lay].map((_, i) => i).filter((i) => lay[i] !== 'W');
    const ua = new Set<number>(), ub = new Set<number>();
    while (ua.size < n) ua.add(cells[Math.floor(rnd() * cells.length)]);
    while (ub.size < n) ub.add(cells[Math.floor(rnd() * cells.length)]);
    const both = [...lay].map((c, i) => (ua.has(i) && ub.has(i) ? '?' : c)).join('');
    if (layoutPaths(w, h, wells, both, 2) !== 1) continue;
    // and neither alone is enough
    const la = [...lay].map((c, i) => (ua.has(i) ? '?' : c)).join(''), lb = [...lay].map((c, i) => (ub.has(i) ? '?' : c)).join('');
    if (layoutPaths(w, h, wells, la, 2) === 1 || layoutPaths(w, h, wells, lb, 2) === 1) continue;
    return { check: rowsOf(both, w), layout: rowsOf(la, w) + ';' + rowsOf(lb, w) };
  }
  throw new Error('no pipe twins for ' + path);
}

const P = (path: string, seed: number, fill: number, over = 0, stubs = 0): Pick<Spec, 'layout' | 'pieceLayout'> => {
  const { w } = parse(path);
  let lay = pieces(path, seed, fill, stubs);
  if (over) lay = overgrow(path, lay, over, seed);
  return { layout: rowsOf(lay, w), pieceLayout: true };
};
const K = (path: string, seed: number, strands: number, len: number, over = 0): Pick<Spec, 'layout' | 'pieceLayout'> => {
  const { w } = parse(path);
  let lay = knot(path, seed, strands, len);
  if (over) lay = overgrow(path, lay, over, seed, 0.85);
  return { layout: rowsOf(lay, w), pieceLayout: true };
};
const T = (path: string, seed: number, colours: number, n = 0): Pick<Spec, 'layout' | 'seen'> => {
  const { w } = parse(path);
  const tw = twins(path, seed, colours);
  if (!n) return { layout: tw.split(';').map((s) => rowsOf(s, w)).join(';') };
  return urns(path, tw, n, seed);
};
/** pipe twins: the layout to check is what both together show; the world gets the two copies */
const PT = (path: string, seed: number, fill: number, n: number, stubs = 0) => {
  const { w } = parse(path);
  const lay = pieces(path, seed, fill, stubs);
  const r = pipeTwins(path, lay, n, seed);
  return { check: r.check, layout: r.layout };
};
void orderOf;

const G: Record<string, Spec[]> = {
  // shown openly: what the garden does
  beds: [
    { path: '1111/100W/10W0/1110', difficulty: 3, floor: true, ...P('1111/100W/10W0/1110', 11, 0), note: 'Num canteiro de cascalho, a sebe baixa vai de um chafariz ao outro: o desenho, às claras.' },
    { path: '1110/1011/1001/W0W1', difficulty: 4, floor: true, ...P('1110/1011/1001/W0W1', 12, 1), note: 'Agora todo canteiro tem o seu pedaço de sebe, reto ou dobrado: só uma sebe inteira liga um chafariz ao outro.' },
    { path: '0111/W101/0011/W110', difficulty: 4, floor: true, ...T('0111/W101/0011/W110', 13, 2), note: 'Dois canteiros de flores, um espelho do outro: o caminho é onde eles diferem.' },
  ],
  // hidden: on the ground of the garden
  parterre: [
    { path: 'W0111/10W01/10011/11010/01110', difficulty: 5, floor: true, ...P('W0111/10W01/10011/11010/01110', 21, 1, 5), note: 'Um canteiro de sebes em que o jardineiro deixou alguns pedaços crescerem: deduzir o que está por baixo.' },
    { path: '0011W/11100/1001W/10110/11100', difficulty: 6, floor: true, ...P('0011W/11100/1001W/10110/11100', 22, 1, 0, 0.2), note: 'O jardim seco: os pedaços estão riscados com ancinho no cascalho, quase invisíveis de cima.' },
    { path: '00W11/0W001/11001/10011/11110', difficulty: 6, floor: true, ...T('00W11/0W001/11001/10011/11110', 23, 3), note: 'Dois canteiros nas duas pontas da alameda; um está girado de um quarto de volta.' },
    { path: '01111/11001/10001/100W1/11W00', difficulty: 6, floor: true, ...K('01111/11001/10001/100W1/11W00', 24, 5, 9), note: 'O jardim de nós: fitas de sebe se cruzam; o caminho é a fita que sai de um chafariz e chega no outro.' },
    { path: '01110/01011/1100W/101W0/11100', difficulty: 7, floor: true, ...T('01110/01011/1100W/101W0/11100', 25, 3, 4), note: 'Os canteiros gêmeos com vasos de pedra por cima de alguns — vasos diferentes em cada um.' },
    { path: '011100/110100/10110W/101001/101101/1W0111', difficulty: 7, floor: true, ...P('011100/110100/10110W/101001/101101/1W0111', 26, 1, 7, 0.25), note: 'Um canteiro de sebes maior, com pontas soltas e muita coisa crescida.' },
  ],
  // from the raised walk
  mirante: [
    { path: '011111/010001/011001/W01W01/100001/111111', difficulty: 8, floor: true, ...K('011111/010001/011001/W01W01/100001/111111', 31, 8, 12), note: 'Um jardim de nós grande, que só se lê do alto do mirante.' },
    { path: '1W0111/101101/10W011/100110/101100/111000', difficulty: 8, floor: true, ...T('1W0111/101101/10W011/100110/101100/111000', 32, 3), note: 'Um canteiro no jardim afundado, o gêmeo longe dele, espelhado.' },
    { path: '011100/010111/110001/101W01/101011/1110W0', difficulty: 8, floor: true, ...P('011100/010111/110001/101W01/101011/1110W0', 33, 1, 6, 0.25), note: 'O jardim seco grande: o ancinho desvia das pedras, e por baixo delas é preciso deduzir.' },
    { path: '111100/1001W0/110000/011111/W00001/111111', difficulty: 9, floor: true, ...K('111100/1001W0/110000/011111/W00001/111111', 34, 9, 12, 6), note: 'Um jardim de nós com bolas de buxo podadas por cima de alguns cruzamentos.' },
    { path: 'W11111/000001/111101/100101/110111/01W000', difficulty: 9, floor: true, ...T('W11111/000001/111101/100101/110111/01W000', 35, 4, 6), note: 'Canteiros gêmeos de quatro cores, um de cabeça para baixo do outro, com vasos.' },
  ],
  heart: [],
};

// heart: two at once
const h1 = PT('1110111/1010101/1011101/1000011/10W1110/110000W/0111111', 41, 1, 16, 0.2);
const h5 = PT('1111111/1000001/1111001/0001W01/1110011/1010110/W011100', 45, 1, 20, 0.25);
G.heart = [
  { path: '1110111/1010101/1011101/1000011/10W1110/110000W/0111111', difficulty: 10, floor: true, layout: h1.layout, note: 'Coração: dois canteiros de sebes gêmeos, cada um crescido num lugar — o que um esconde o outro mostra.' },
  { path: '1W01110/1011011/1010001/1011011/1001010/1001011/111100W', difficulty: 10, floor: true, ...K('1W01110/1011011/1010001/1011011/1001010/1001011/111100W', 42, 12, 14), note: 'Coração: um jardim de nós riscado no cascalho do jardim seco.' },
  { path: '1111110/1000011/1110001/0010111/1110W00/100001W/1111110', difficulty: 10, floor: true, ...T('1111110/1000011/1110001/0010111/1110W00/100001W/1111110', 43, 4, 9), note: 'Coração: canteiros gêmeos grandes, girados, longe um do outro, cheios de vasos.' },
  { path: 'W101110/010101W/1101000/1001111/1000001/1011101/1110111', difficulty: 10, floor: true, ...K('W101110/010101W/1101000/1001111/1000001/1011101/1110111', 44, 12, 14, 9), note: 'Coração: o maior jardim de nós, com muitas bolas de buxo por cima.' },
  { path: '1111111/1000001/1111001/0001W01/1110011/1010110/W011100', difficulty: 10, floor: true, layout: h5.layout, note: 'Coração: sebes gêmeas, uma delas só vista do mirante, as duas muito crescidas.' },
];
// (the pipe twins are checked on what both copies show together)
import { layoutPaths as LP } from './paths-lib';
for (const [k, r] of [[0, h1], [4, h5]] as const) {
  const sp = G.heart[k];
  const { w, h, wells } = parse(sp.path);
  if (LP(w, h, wells, r.check.replace(/\//g, ''), 2) !== 1) throw new Error('pipe twins ' + k);
}

writeArea('contour', 'O Jardim de Sebes — ler o jardim. Cada painel é um caminho de luz entre os seus dois poços; aqui ele\nestá no desenho do próprio jardim: pedaços de sebe que se juntam, o jardim de nós, canteiros gêmeos que\ndiferem. (gerado por tools/build-garden.ts)', G, 'GARDEN_SEEN');
