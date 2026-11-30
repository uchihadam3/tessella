/**
 * Writes src/data/puzzles/mosaic.ts — the desert: "the sun shows the way". Every panel is a path
 * of light between its two wells; the answer is always the path the sun draws. Each panel hides
 * that drawing a different way (see src/world/areas/desert.ts). Panels that must be worked out
 * from part of the drawing list what can be seen (`seen`: '.' visible, '?' hidden) and are checked
 * to have exactly one answer from that alone.
 *   npx tsx tools/build-desert.ts
 */
import { writeFileSync } from 'node:fs';
import { puzzle } from '../src/puzzle/board';
import { check } from '../src/puzzle/rules';
import { solve } from '../src/puzzle/solver';

// floor: the drawing lies flat and can be read from any side — its two wells must say which way it
// goes (no turn or flip of the drawing may put the wells back where they were but move the path)
type Spec = { path: string; note: string; difficulty: number; seen?: string; floor?: boolean };
const G: Record<string, Spec[]> = {
  gate: [
    { path: 'W10/010/01W', difficulty: 1, note: 'O sol passa pelos furos da cobertura e marca o caminho no próprio painel.' },
    { path: 'W000/1110/0010/001W', difficulty: 2, note: 'Uma folha de palmeira tapa parte da cobertura: os furos que faltam se veem olhando para cima.' },
    { path: 'W111/0001/0001/W111', difficulty: 2, note: 'Um pano cobre a cobertura inteira: só os furos, vistos por baixo, mostram o caminho.' },
  ],
  light: [
    { path: '0W00/0111/0001/00W1', difficulty: 2, note: 'A luz da pérgola cai no chão, ao lado do painel; os poços no piso dizem que aquele chão é o painel.' },
    { path: 'W100/0100/0111/000W', difficulty: 3, note: 'Uma estela faz sombra num pedaço do caminho; atrás dela o caminho inteiro está gravado.' },
    // from here on nothing shows the drawing: each panel has its own way to be found
    { path: '00W00/00100/01100/01000/0111W', difficulty: 3, floor: true, note: 'O próprio cabo que liga este painel faz o caminho: sai de um poço no chão, dobra pelas casas e entra no outro.' },
    { path: 'W1000/01000/11000/1001W/11110', difficulty: 4, floor: true, note: 'Um piso de lajes todas iguais. Não há nada para ver — mas andando por cima, as lajes do caminho soam ocas.' },
    { path: '0W000/01110/W0011/11001/01111', difficulty: 4, floor: true, note: 'Tiras de pano penduradas sobre cada casa. As de fora do caminho estão amarradas no chão; as do caminho estão soltas e o vento as balança.' },
    { path: '00111/0110W/110W0/10010/11110', difficulty: 5, floor: true, seen: '...../...../...../??.../??...', note: 'O rastro de um bicho que foi de um poço d\'água ao outro — o vento cobriu um trecho de areia, e o resto se deduz.' },
  ],
  court: [
    { path: 'W1000/01110/00010/00010/01110/W1000', difficulty: 4, note: 'Pedras saltadas num muro à beira do tanque: uma figura que para na linha d\'água. O reflexo completa o caminho.' },
    { path: '01111/11001/100W1/10W00/11100', difficulty: 5, note: 'Uma parede rabiscada de vermelho, com pontinhos azuis. Olhando por um vidro vermelho, o vermelho some e o caminho aparece.' },
    { path: '11110/100W0/1000W/11001/01111', difficulty: 5, note: 'Um nicho com uma lamparina e uma escultura de pedras sem forma: a sombra dela na parede é o caminho.' },
    { path: 'W10000/010111/110101/101101/111001/0000W1', difficulty: 6, floor: true, note: 'Canais d\'água com comportas: a água sobe num poço e corre pelos canais abertos, até em becos sem saída. O caminho é por onde ela chega ao outro poço.' },
    { path: 'W10W0/01011/01101/00101/00111', difficulty: 6, note: 'Dois muros cheios de furos, um atrás do outro. De um único ponto, os furos do caminho se alinham e o céu aparece através deles.' },
    { path: '0011W/01100/110W1/10001/11111', difficulty: 6, note: 'Tocos de coluna com blocos em cima, espalhados. De um único ponto, os blocos se encaixam no caminho e os tambores caídos são os poços.' },
    { path: '11100/1011W/10000/11111/0000W', difficulty: 7, floor: true, note: 'Um labirinto sem teto: a planta dele é o painel. O único jeito de atravessar de um poço ao outro é o caminho.' },
  ],
  heart: [
    { path: '11100/10110/110W0/0110W/00111', difficulty: 8, note: 'Coração: dois muros furados atrás de um tanque. O ponto onde os furos se alinham fica no ar, sobre a água — só se vê no reflexo.' },
    { path: '111000/101100/110110/011011/W01001/11100W', difficulty: 8, floor: true, note: 'Coração: um labirinto com vários caminhos de um poço ao outro. Só o chão de um deles soa oco.' },
    { path: '01W000/110000/100111/111101/000011/W11110', difficulty: 8, note: 'Coração: blocos escuros sobre tocos nas dunas. Só se encaixam vistos do alto da escada do santuário.' },
    { path: '111111/100001/11000W/011110/000011/00000W', difficulty: 9, floor: true, note: 'Coração: os mesmos canais, mas a água secou. Pelas comportas, deduzir por onde ela correria de um poço ao outro — sem se perder nos becos.' },
    { path: '00000/01111/1100W/101W0/11100', difficulty: 9, note: 'Coração: duas lamparinas, uma escultura — cada pedra faz duas sombras. O caminho é só onde as duas caem juntas, a sombra mais escura.' },
  ],
};
let out = `/**
 * O Templo das Areias — o sol mostra o caminho. Cada painel é um caminho de luz entre os seus dois
 * poços. Os cinco primeiros mostram o desenho às claras (o sol pelos furos de uma cobertura ou de uma
 * pérgola); do sexto em diante, cada um esconde o desenho num lugar diferente — achar onde é o
 * quebra-cabeça. (gerado por tools/build-desert.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
`;
for (const [group, list] of Object.entries(G)) {
  out += `  ${group}: [\n`;
  list.forEach((sp, i) => {
    const id = `mosaic.${group}.${i + 1}`;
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
out += '  secret: [],\n};\n\nexport default P;\n\n/** What each panel lets you see (for the world builder): \'.\' visible, \'?\' hidden. */\nexport const DESERT_SEEN: Record<string, string> = ' + JSON.stringify(Object.fromEntries(Object.entries(G).flatMap(([g, l]) => l.map((s, i) => [`mosaic.${g}.${i + 1}`, s.seen ?? ''])).filter(([, v]) => v)), null, 2) + ';\n';
writeFileSync('src/data/puzzles/mosaic.ts', out);
console.log('written');
