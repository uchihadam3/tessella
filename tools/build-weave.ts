/**
 * Writes src/data/puzzles/weave.ts — the Windmill Vale: "the wind and the loom". The mills drive a
 * weaving house, and the path is in the weaving:
 *   cards   a loom's punched cards: a card a row, a hole a cell of the path (a clipped corner shows
 *           which way up it is; notches on its edge count its row). Hung in order; fed through the
 *           loom one at a time when the wind turns the sails; blown about the vale; one missing.
 *   cloth   woven cloth hanging on a line: the front is embroidered with a pattern that means nothing
 *           (or a path that is wrong); the path's thread shows on the back — mirrored, seen from behind.
 *   gears   the mill's gear train: gears on the front plane, the back plane, or both on one axle; gears
 *           on the same plane next to each other mesh; the path is the train from the sails' shaft to
 *           the millstone (checked to leave one path).
 *   npx tsx tools/build-weave.ts
 */
import { writeArea, type Spec, gearPaths } from './paths-lib';
import { solve } from '../src/puzzle/solver';
import { solvePaths } from '../src/puzzle/pathsolver';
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
const gridOf = (path: string) => { const { w, h, flat } = parse(path); return Array.from({ length: h }, (_, r) => [...flat.slice(r * w, r * w + w)].map((c) => (c === 'W' ? 'wa' : '.')).join(' ')).join('\n'); };
const order = (path: string) => {
  const { w, h, lit, wells } = parse(path);
  const out = [wells[0]], seen = new Set(out);
  for (;;) {
    const i = out[out.length - 1], r = Math.floor(i / w), c = i % w;
    const nx = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && a < h && b >= 0 && b < w && lit[a * w + b]).map(([a, b]) => a * w + b).find((j) => !seen.has(j));
    if (nx === undefined) return out;
    out.push(nx); seen.add(nx);
  }
};

/** the gears: the path's train (switching planes on double gears now and then), and loose gears */
function gears(path: string, seed: number, fill: number, switches: number, opts: { hide?: number; motion?: boolean; raw?: boolean } = {}): { lay: string; check: string } {
  const { w, h, wells, flat } = parse(path);
  for (let s = seed; s < seed + 5000; s++) {
    const rnd = rand(s);
    const o = order(path);
    const out = Array.from({ length: w * h }, () => '.');
    let plane = rnd() < 0.5 ? 'a' : 'b';
    out[o[0]] = plane.toUpperCase();
    const sw = new Set<number>();
    while (sw.size < switches) sw.add(1 + Math.floor(rnd() * (o.length - 2)));
    for (let k = 1; k < o.length - 1; k++) {
      if (sw.has(k)) { out[o[k]] = 'x'; plane = plane === 'a' ? 'b' : 'a'; } else out[o[k]] = plane;
    }
    out[o[o.length - 1]] = plane.toUpperCase();
    for (let i = 0; i < w * h; i++) if (out[i] === '.' && rnd() < fill) out[i] = rnd() < 0.18 ? 'x' : rnd() < 0.5 ? 'a' : 'b';
    let lay = out.join('');
    if (opts.motion) {
      // turning: only the gears meshed with the sails' shaft (the others stand still: shown as '.')
      const comp = new Set([o[0]]);
      for (let grow = true; grow;) {
        grow = false;
        for (const i of [...comp]) for (const j of [i - w, i + w, i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1]) {
          if (j < 0 || j >= w * h || comp.has(j) || lay[j] === '.') continue;
          if ('abx'.includes(lay[j].toLowerCase()) && [...'ab'].some((c) => ({ a: 'a', b: 'b', x: 'ab' } as Record<string, string>)[lay[i].toLowerCase()].includes(c) && ({ a: 'a', b: 'b', x: 'ab' } as Record<string, string>)[lay[j].toLowerCase()].includes(c))) { comp.add(j); grow = true; }
        }
      }
      const turning = [...lay].map((c, i) => (comp.has(i) ? c : '.')).join('');
      if (gearPaths(w, h, wells, turning, 2) !== 1) continue;
      // (and the turning ones are more than the path: some loose gears turn too)
      if (comp.size < o.length + 3) continue;
      return { lay, check: turning };
    }
    if (opts.raw) return { lay, check: lay };
    if (gearPaths(w, h, wells, lay, 2) !== 1) continue;
    if (opts.hide) {
      // (gears taken out mostly along the train: the gap must be bridged in the head)
      const onP = o.slice(1, -1), off = [...flat].map((_, i) => i).filter((i) => flat[i] === '0');
      const pick = new Set<number>();
      while (pick.size < opts.hide) { const from = rnd() < 0.75 ? onP : off; pick.add(from[Math.floor(rnd() * from.length)]); }
      const l2 = [...lay].map((c, i) => (pick.has(i) ? '?' : c)).join('');
      if (gearPaths(w, h, wells, l2, 2) !== 1) continue;
      lay = l2;
    }
    return { lay, check: lay };
  }
  throw new Error('no gears for ' + path);
}

/** rows lost (a missing card, '?' in seen) that still leave one answer */
function missingRows(path: string, n: number, seed: number): string {
  const { w, h, flat } = parse(path);
  for (let s = seed; s < seed + 400; s++) {
    const rnd = rand(s);
    const rows = new Set<number>();
    while (rows.size < n) rows.add(Math.floor(rnd() * h));
    const seen = [...flat].map((_, i) => (rows.has(Math.floor(i / w)) ? '?' : '.')).join('');
    const target = [...flat].map((c, i) => (seen[i] === '?' ? '?' : c === '0' ? '0' : '1')).join('');
    const r = solve(puzzle('t', { grid: gridOf(path), target: rowsOf(target, w), targetDisplay: 'world', difficulty: 1 }), { maxSolutions: 2 });
    if (r.solutions.length === 1 && ![...rows].some((r0) => [...flat.slice(r0 * w, r0 * w + w)].includes('W'))) return rowsOf(seen, w);
  }
  throw new Error('no missing rows for ' + path);
}

/** cells covered (the cloth folded or pinned over) that still leave one answer */
function covered(path: string, n: number, seed: number): string {
  const { w, flat } = parse(path);
  for (let s = seed; s < seed + 4000; s++) {
    const rnd = rand(s);
    const cells = [...flat].map((_, i) => i).filter((i) => flat[i] !== 'W');
    // a patch: a run of cells in a row or column (what a fold covers)
    const pick = new Set<number>();
    while (pick.size < n) {
      const i = cells[Math.floor(rnd() * cells.length)];
      pick.add(i);
      if (rnd() < 0.6 && (i % w) < w - 1 && flat[i + 1] !== 'W') pick.add(i + 1);
    }
    const seen = [...flat].map((_, i) => (pick.has(i) ? '?' : '.')).join('');
    const target = [...flat].map((c, i) => (seen[i] === '?' ? '?' : c === '0' ? '0' : '1')).join('');
    const r = solve(puzzle('t', { grid: gridOf(path), target: rowsOf(target, w), targetDisplay: 'world', difficulty: 1 }), { maxSolutions: 2 });
    if (r.solutions.length === 1) return rowsOf(seen, w);
  }
  throw new Error('nothing to cover in ' + path);
}

/** a wrong path between the same wells (for the cloth's front), as a drawing */
function decoy(path: string, seed: number): string {
  const { w, h, flat } = parse(path);
  const all = solvePaths(puzzle('d', { grid: gridOf(path), difficulty: 1 }), 3000, 20_000_000, 30_000);
  const len = [...flat].filter((c) => c !== '0').length;
  const rnd = rand(seed);
  const cands = all.solutions.filter((s) => s.some((v, i) => (v ? 1 : 0) !== (flat[i] === '0' ? 0 : 1)) && Math.abs(s.reduce((x, y) => x + y, 0) - len) <= 3);
  const pick = cands[Math.floor(rnd() * cands.length)];
  return rowsOf([...flat].map((c, i) => (c === 'W' ? 'W' : pick[i] ? '1' : '0')).join(''), w);
  void h;
}
/** a pattern of embroidery that is no path (for the cloth's front) */
function pattern(path: string, seed: number): string {
  const { w, flat } = parse(path);
  const rnd = rand(seed);
  return rowsOf([...flat].map((c) => (c === 'W' ? 'W' : rnd() < 0.45 ? '1' : '0')).join(''), w);
}
/** which cards lie the wrong way up ('F'), one letter a row */
const flips = (h: number, seed: number, share: number) => { const rnd = rand(seed); return Array.from({ length: h }, () => (rnd() < share ? 'F' : 'R')).join(''); };

const g3 = gears('1110/W011/0W01/0111', 31, 0.35, 0, {});
const g5 = gears('11110/10011/1000W/10000/1111W', 51, 0.75, 1);
const g8 = gears('11W0W/10001/11001/01011/01110', 81, 0.85, 2, { motion: true });
const g10 = gears('011111/010001/010111/110100/10011W/11W000', 101, 0.85, 3);
const g14 = gears('000W10/111011/101101/100W01/110011/011110', 141, 0.55, 3, { hide: 5 });
const g16 = gears('0001110/1111011/1000001/110W001/0111001/W000001/1111111', 161, 0.6, 4, { hide: 8 });

// heart 4: the loom shows some rows (cards), the gears the rest: only both together
function cardsAndGears(path: string, seed: number, cardRows: number[]) {
  const { w, h, wells, flat } = parse(path);
  const known = [...flat].map((c, i) => (cardRows.includes(Math.floor(i / w)) ? (c === '0' ? '0' : '1') : '?')).join('');
  for (let s = seed; s < seed + 3000; s++) {
    const g = gears(path, s, 0.7, 4, { raw: true });
    // the gears are covered where the cards tell (shown as '?')
    const lay = [...g.lay].map((c, i) => (known[i] !== '?' && !wells.includes(i) ? '?' : c)).join('');
    if (gearPaths(w, h, wells, lay, 2, known) !== 1) continue;
    if (gearPaths(w, h, wells, lay, 2) === 1) continue;
    return { lay, seen: rowsOf([...flat].map((_, i) => (cardRows.includes(Math.floor(i / w)) ? '.' : '?')).join(''), w) };
  }
  throw new Error('cards and gears');
  void h;
}
const h4 = cardsAndGears('1110111/1010101/1010101/10W0101/1001101/1101001/01110W1', 401, [0, 2, 4, 6]);
// heart 5: the cloth's back (part covered) and the gears under the covered part
function clothAndGears(path: string, seed: number) {
  const { w, h, wells, flat } = parse(path);
  for (let s = seed; s < seed + 3000; s++) {
    const rnd = rand(s);
    const cover = new Set<number>();
    while (cover.size < 16) { const i = Math.floor(rnd() * w * h); if (!wells.includes(i)) cover.add(i); }
    const known = [...flat].map((c, i) => (cover.has(i) ? '?' : c === '0' ? '0' : '1')).join('');
    const g = gears(path, s, 0.7, 4, { raw: true });
    const lay = [...g.lay].map((c, i) => (!cover.has(i) && !wells.includes(i) ? '?' : c)).join('');
    if (gearPaths(w, h, wells, lay, 2, known) !== 1) continue;
    const target = [...flat].map((c, i) => (cover.has(i) ? '?' : c === '0' ? '0' : '1')).join('');
    if (solve(puzzle('t', { grid: gridOf(path), target: rowsOf(target, w), targetDisplay: 'world', difficulty: 1 }), { maxSolutions: 2 }).solutions.length === 1) continue;
    return { lay, seen: rowsOf([...flat].map((_, i) => (cover.has(i) ? '?' : '.')).join(''), w) };
  }
  throw new Error('cloth and gears');
  void h;
}
const h5 = clothAndGears('1W01111/1001001/1001011/1001010/1011011/1010W01/1110111', 501);

const R = (lay: string, w: number) => rowsOf(lay, w);
const G: Record<string, Spec[]> = {
  workshop: [
    { path: '1111/1001/10W1/1W00', difficulty: 3, note: 'Os cartões perfurados do tear, pendurados em ordem: cada cartão é uma fileira, cada furo uma casa do caminho (o canto cortado fica em cima, à esquerda).' },
    { path: '0111/110W/10W0/1110', difficulty: 4, layout: pattern('0111/110W/10W0/1110', 21), note: 'Um pano no varal: na frente, um bordado de enfeite; o caminho é o fio que aparece no avesso — espelhado, visto de trás.' },
    { path: '1110/W011/0W01/0111', difficulty: 4, layout: R(g3.lay, 4), note: 'As engrenagens do moinho: quando o vento sopra, giram as que estão engatadas do eixo das velas até a mó.' },
  ],
  vale: [
    { path: '11110/10011/1000W/10000/1111W', difficulty: 5, layout: R(g5.lay, 5), note: 'Engrenagens paradas: só engatam as do mesmo plano, lado a lado; as duplas passam de um plano ao outro.' },
    { path: '1W01W/10010/10011/11101/00111', difficulty: 6, layout: flips(5, 61, 0), note: 'O tear vai passando os cartões um a um quando o vento gira as velas: só se vê o cartão da vez (os entalhes na borda contam a fileira).' },
    { path: '01W0W/01001/11011/10010/11110', difficulty: 6, layout: decoy('01W0W/01001/11011/10010/11110', 71), note: 'O bordado da frente deste pano é um caminho também — errado. O certo está no avesso.' },
    { path: '11W0W/10001/11001/01011/01110', difficulty: 7, layout: R(g8.lay, 5), note: 'Engrenagens girando ao vento — mas giram também algumas soltas engatadas no trem: qual é o caminho?' },
    { path: '01W00/110W1/10001/10001/11111', difficulty: 7, layout: flips(5, 91, 0.4), note: 'O vento espalhou os cartões pelo vale; alguns caíram de cabeça para baixo (o canto cortado mostra).' },
    { path: '11110/10011/10001/11001/01W0W', difficulty: 7, seen: missingRows('11110/10011/10001/11001/01W0W', 1, 95), layout: flips(5, 96, 0.3), note: 'Falta um cartão: os outros estão no vale; deduzir a fileira que falta.' },
  ],
  mill: [
    { path: '011111/010001/010111/110100/10011W/11W000', difficulty: 8, layout: R(g10.lay, 6), note: 'O trem de engrenagens do moinho grande, com muitas duplas.' },
    { path: '111110/100010/110110/01010W/0W0101/000111', difficulty: 8, layout: flips(6, 111, 0.5), note: 'Cartões espalhados pelo moinho, metade de cabeça para baixo.' },
    { path: '00111W/111000/100111/101101/111001/0000W1', difficulty: 8, seen: covered('00111W/111000/100111/101101/111001/0000W1', 6, 121), layout: decoy('00111W/111000/100111/101101/111001/0000W1', 122), note: 'Um pano dobrado no varal: a dobra cobre parte do avesso; e a frente mente.' },
    { path: 'W01110/1010W0/101000/101111/100001/111111', difficulty: 9, layout: flips(6, 131, 0), note: 'Dois teares lado a lado, um com as fileiras pares, o outro com as ímpares, cada um no seu ritmo.' },
    { path: '000W10/111011/101101/100W01/110011/011110', difficulty: 9, layout: R(g14.lay, 6), note: 'Engrenagens paradas, e algumas foram tiradas: deduzir.' },
  ],
  heart: [
    { path: '1111110/1000011/110W001/0101111/0110000/0010111/001110W', difficulty: 10, seen: missingRows('1111110/1000011/110W001/0101111/0110000/0010111/001110W', 2, 151), layout: flips(7, 152, 0.45), note: 'Coração: cartões pelo vale inteiro, muitos de cabeça para baixo, e faltam dois.' },
    { path: '0001110/1111011/1000001/110W001/0111001/W000001/1111111', difficulty: 10, layout: R(g16.lay, 7), note: 'Coração: o maior trem de engrenagens, com várias tiradas.' },
    { path: '1W00111/1001101/1101011/0111010/W000110/1011100/1110000', difficulty: 10, seen: covered('1W00111/1001101/1101011/0111010/W000110/1011100/1110000', 9, 171), layout: decoy('1W00111/1001101/1101011/0111010/W000110/1011100/1110000', 172), note: 'Coração: o maior pano, a frente mentindo e o avesso dobrado em vários lugares.' },
    { path: '1110111/1010101/1010101/10W0101/1001101/1101001/01110W1', difficulty: 10, seen: h4.seen, seenAlone: false, layout: R(h4.lay, 7), note: 'Coração: o tear mostra as fileiras pares; as ímpares se tiram das engrenagens.' },
    { path: '1W01111/1001001/1001011/1001010/1011011/1010W01/1110111', difficulty: 10, seen: h5.seen, seenAlone: false, layout: R(h5.lay, 7), note: 'Coração: o avesso do pano, coberto em muitos lugares, e as engrenagens debaixo dele.' },
  ],
};
// (the gears' answers were checked as they were made; check the turning train's too)
if (gearPaths(5, 5, parse('11W0W/10001/11001/01011/01110').wells, g8.check, 2) !== 1) throw new Error('g8');
writeArea('weave', 'O Vale dos Moinhos — o vento e o tear. Cada painel é um caminho de luz entre os seus dois poços; aqui\nele está na tecelagem que os moinhos movem: os cartões perfurados do tear, o avesso dos panos, o trem de\nengrenagens do moinho. (gerado por tools/build-weave.ts)', G, 'WEAVE_SEEN');
