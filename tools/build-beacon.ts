/**
 * Writes src/data/puzzles/beacon.ts — the Lighthouse Cliffs: "time and the turning light". The path is
 * shown only in time:
 *   flashes  a signal lamp flashes colours, a colour for each way (north is the panel's top): one flash
 *            a step ('steps'), or one a straight stretch ('runs': where it turns, not how far); a
 *            broken colour is never shown (deduce those moves)
 *   beam     the lighthouse beam stops and points each way in turn (the same, without colours)
 *   tide     in a rock pool the tide comes and goes: at high water only the path's rocks stand out
 *   foam     rocks just under the sea: only the big wave breaks white over them
 *   flash    the turning lens throws the drawing on a whitewashed wall for an instant
 *   trail    a bar of lamps turning draws the drawing with the trail it leaves
 * Signals are checked to leave one path, read from either well (tools/paths-lib.ts).
 *   npx tsx tools/build-beacon.ts
 */
import { writeArea, type Spec, signalOf, signalPaths, orderOf, type SignalKind } from './paths-lib';
import { solve } from '../src/puzzle/solver';
import { puzzle } from '../src/puzzle/board';

const rand = (seed: number) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const parse = (path: string) => {
  const rows = path.split('/');
  const h = rows.length, w = rows[0].length, flat = rows.join('');
  const lit = Uint8Array.from(flat, (c) => (c === '0' ? 0 : 1));
  const wells = [...flat].map((c, i) => (c === 'W' ? i : -1)).filter((i) => i >= 0) as [number, number];
  return { w, h, flat, lit, wells };
};
const rowsOf = (s: string, w: number) => s.match(new RegExp(`.{${w}}`, 'g'))!.join('/');

/** does this signal (read from the first well) leave one path? (with what can be seen, if any) */
function signalOk(path: string, kind: SignalKind, broken = '', seen?: string) {
  const { w, h, lit, wells, flat } = parse(path);
  const seq = signalOf(orderOf(lit, w, h, wells[0]), w, kind, broken);
  const known = seen ? [...seen.replace(/\//g, '')].map((m, i) => (m === '?' ? '?' : flat[i] === '0' ? '0' : '1')).join('') : undefined;
  return signalPaths(w, h, wells, seq, kind, broken, known, 2) === 1;
}
/** the first path among these whose signal leaves one answer */
function pick(cands: string[], kind: SignalKind, broken = ''): string {
  for (const p of cands) if (signalOk(p, kind, broken)) return p;
  throw new Error(`no path among ${cands.length} for ${kind} ${broken}`);
}
/** hide n cells (spray, fog) so that what is left still has one answer; with a signal, both together */
function hide(path: string, n: number, seed: number, sig?: { kind: SignalKind; broken?: string }): string {
  const { w, h, flat } = parse(path);
  const grid = Array.from({ length: h }, (_, r) => [...flat.slice(r * w, r * w + w)].map((c) => (c === 'W' ? 'wa' : '.')).join(' ')).join('\n');
  for (let s = seed; s < seed + 6000; s++) {
    const rnd = rand(s);
    const cells = [...flat].map((_, i) => i).filter((i) => flat[i] !== 'W');
    const pick = new Set<number>();
    while (pick.size < n) pick.add(cells[Math.floor(rnd() * cells.length)]);
    const seen = rowsOf([...flat].map((_, i) => (pick.has(i) ? '?' : '.')).join(''), w);
    if (sig) {
      if (!signalOk(path, sig.kind, sig.broken, seen)) continue;
      // (and neither alone is enough)
      if (signalOk(path, sig.kind, sig.broken)) continue;
    }
    const target = rowsOf([...flat].map((c, i) => (pick.has(i) ? '?' : c === '0' ? '0' : '1')).join(''), w);
    const r = solve(puzzle('t', { grid, target, targetDisplay: 'world', difficulty: 1 }), { maxSolutions: 2 });
    if (sig ? r.solutions.length > 1 : r.solutions.length === 1) return seen;
  }
  throw new Error('nothing to hide in ' + path);
}

const C5 = ['W0111/11101/00011/W1010/01110', '00111/01101/11001/10W01/W0111', 'W0000/11100/00111/W1001/01111', '11111/10001/11001/01W01/000W1', '11100/10111/11001/01001/W10W1', '00111/11101/100W1/11000/011W0', 'W0W11/10001/11001/01011/01110', '11111/10001/10011/11010/0W01W', '1110W/10111/11000/0110W/00111', '00111/01101/01001/11001/W0W11', '11W00/100W1/10001/11001/01111', '00111/01101/0W011/W0110/11100', '01110/0W011/W0001/10001/11111', '00111/01101/110W1/10W00/11100', '000W1/00W01/11101/10011/11110', '1110W/W0101/01101/01001/01111', '0W000/01100/W0111/11001/01111', '00111/00101/01101/01011/W10W0', '000W1/11101/10W01/10001/11111', '0011W/11100/100W1/11001/01111'];
const C6 = ['111000/10100W/101111/100000/101111/11100W', '011110/010011/010W01/110101/100101/11110W', '111100/W00111/0W0001/110111/101100/111000', '011110/110010/10W110/11000W/010011/011110', '011110/010011/011101/W00101/110101/01110W', '011110/W10011/000001/1W0011/101110/111000', '011100/W10110/00W010/111011/100001/111111', '000W11/111001/101011/10W010/100110/111100', '011110/110011/W00W01/011101/010011/011110', '111111/100001/111101/000W01/111001/W01111', '01110W/110101/100111/100000/11001W/011110', '11W000/100111/100101/110W01/011001/001111', '0W011W/110100/100100/100111/111001/001111', '11101W/101010/10W011/110001/011101/000111', '111100/100100/100110/10W011/101101/1W0111', 'W10111/010W01/010001/110111/101100/111000', 'W10111/010W01/010011/110110/100100/111100', '01111W/110000/1000W1/100001/111011/001110', '111000/101100/10010W/10W101/100001/111111', '1110W0/101011/101101/110W01/011001/001111'];
const C7 = ['0111100/1100100/W001100/0111000/1100111/1011101/11100W1', '1111100/1000100/1100111/0111001/W001011/1011010/111001W', '0001111/0011001/1110011/1001110/100W00W/1110001/0011111', '111101W/1001110/1100000/0100111/1101101/1001001/11110W1', '1110000/1011110/1000011/1011101/10W0101/1000111/111W000', '11W0111/1001101/1111011/0000010/0111011/1101101/W000111', '1111000/1001110/1100011/0111101/W000W01/1110011/0011110', '11100W0/1010011/1011001/1001011/1011010/1010110/W011100', '1111110/1000011/111000W/0011110/1W00010/1011110/1110000', '1111000/1001100/10W0100/1010110/1010011/1011101/1W00111'];

const used = new Set<string>();
const take = (cands: string[], kind: SignalKind, broken = '') => { const p = pick(cands.filter((c) => !used.has(c)), kind, broken); used.add(p); return p; };
const fixed = (p: string) => { used.add(p); return p; };

const p4 = fixed('W0111/11101/00011/W1010/01110'), p5 = fixed('00111/01101/11001/10W01/W0111'), p6 = fixed('11111/10001/11001/01W01/000W1');
const p7 = take(C5, 'runs');
const p11 = take(C6, 'steps', 'E');
const p14 = take(C6, 'runs', 'S');
const p15 = fixed('1110000/W011000/0001100/1110110/1011011/1001101/11W0111'); // (tools/find-signal.ts 7 7 3 11 26 runs)
if (!signalOk(p15, 'runs')) throw new Error('p15');
const p18 = fixed('011110/110011/10W101/110101/011101/0000W1'); // (tools/find-signal.ts 6 6 3 13 20 runs W)
if (!signalOk(p18, 'runs', 'W')) throw new Error('p18');
const p8 = C5.find((c) => !used.has(c))!; used.add(p8);
const p9 = C5.find((c) => !used.has(c))!; used.add(p9);
const p10 = C6.find((c) => !used.has(c))!; used.add(p10);
const p12 = C6.find((c) => !used.has(c))!; used.add(p12);
const p13 = C6.find((c) => !used.has(c))!; used.add(p13);
const p16 = C7.find((c) => !used.has(c))!; used.add(p16);
const p17 = C7.find((c) => !used.has(c))!; used.add(p17);
// heart 5: fog over part of the flash, and the beam's stretches: only together
let p19 = '', s19 = '';
for (const c of C7.filter((x) => !used.has(x))) { try { s19 = hide(c, 16, 71, { kind: 'runs' }); p19 = c; break; } catch { /* next */ } }
if (!p19) throw new Error('heart 5');

const G: Record<string, Spec[]> = {
  keeper: [
    { path: '1110/1011/1W01/00W1', difficulty: 3, note: 'O farolete pisca uma cor a cada passo; a rosa dos ventos pintada no chão diz para onde vai cada cor (o norte é o alto do painel).' },
    { path: '111W/1000/101W/1110', difficulty: 4, note: 'Na piscina natural a maré sobe e desce; na maré cheia só as pedras do caminho ficam de fora.' },
    { path: '0111/110W/1000/111W', difficulty: 4, note: 'A lente do farol, girando, joga o desenho num muro caiado — só por um instante a cada volta.' },
  ],
  cliff: [
    { path: p4, difficulty: 5, note: 'Outro farolete, as mesmas cores, sem rosa dos ventos: é preciso lembrar.' },
    { path: p5, difficulty: 6, note: 'Pedras logo abaixo do mar: só quando vem a onda grande ela quebra branca em cima delas.' },
    { path: p6, difficulty: 6, note: 'Uma barra de lâmpadas que gira desenha o caminho com o rastro que deixa.' },
    { path: p7, difficulty: 7, note: 'Este farolete pisca uma vez a cada trecho reto: diz para onde vira, não quanto anda.' },
    { path: p8, difficulty: 7, seen: hide(p8, 5, 81), note: 'A maré cheia, mas a ressaca joga espuma em cima de algumas pedras: deduzir as que não se veem.' },
    { path: p9, difficulty: 7, note: 'A lente joga metade do desenho num muro e a outra metade noutro.' },
  ],
  sea: [
    { path: p10, difficulty: 8, note: 'O facho do farol para e aponta cada direção, um passo de cada vez.' },
    { path: p11, difficulty: 8, note: 'Um farolete com a lâmpada verde queimada: os passos para leste não aparecem.' },
    { path: p12, difficulty: 8, seen: hide(p12, 7, 91), note: 'As ondas grandes quebram nas pedras escondidas, mas a névoa cobre parte da enseada.' },
    { path: p13, difficulty: 9, note: 'Duas barras de lâmpadas girando, uma em cima da outra, cada uma com uma parte do desenho.' },
    { path: p14, difficulty: 9, note: 'Um farolete que pisca a cada trecho reto, com a lâmpada do sul queimada.' },
  ],
  heart: [
    { path: p15, difficulty: 10, note: 'Coração: o facho do farol aponta para onde cada trecho reto vai — e não quanto anda.' },
    { path: p16, difficulty: 10, note: 'Coração: parte das pedras do caminho aparece na maré cheia, a outra parte só com a onda grande.' },
    { path: p17, difficulty: 10, note: 'Coração: a lente joga a parte de cima do desenho; a barra de lâmpadas desenha a de baixo.' },
    { path: p18, difficulty: 10, note: 'Coração: um farolete que pisca a cada trecho reto, com a lâmpada do oeste queimada.' },
    { path: p19, difficulty: 10, seen: s19, seenAlone: false, note: 'Coração: a névoa cobre parte do lampejo no muro; o facho aponta os trechos retos. Só os dois juntos.' },
  ],
};
// (heart 5's fog alone does not decide: skip the seen-only check in writeArea by using measure-free check here)
writeArea('beacon', 'Os Penhascos dos Faróis — o tempo e a luz que gira. Cada painel é um caminho de luz entre os seus dois\npoços; aqui ele só aparece no tempo: lampejos de cores, o facho que aponta, a maré, a onda grande, o\nlampejo da lente num muro, o rastro de uma barra de lâmpadas. (gerado por tools/build-beacon.ts)', G, 'BEACON_SEEN');
console.log({ p7, p11, p14, p15, p18, p19 });
