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
    // from here on the drawing is never where you are looking
    { path: 'W110/0010/0110/0W00', difficulty: 3, floor: true, note: 'Um poço velho ao lado do painel. De longe é só um poço; debruçado na borda, o caminho está no fundo.' },
    { path: '0W00/0110/0010/0W10', difficulty: 3, note: 'Uma coluna caída, oca. Olhando por dentro dela, da ponta aberta, o caminho está gravado no fundo.' },
    { path: 'W0000/11100/00100/00111/0000W', difficulty: 4, note: 'Uma casinha fechada, com a porta do lado de trás: lá dentro, no escuro, a luz desenha o caminho na parede.' },
  ],
  court: [
    { path: '0W000/01110/00010/01110/W1000', difficulty: 4, floor: true, note: 'Um laguinho que espelha o céu. De perto, olhando bem para baixo, a água fica transparente e o fundo mostra o caminho.' },
    { path: '00W00/00100/01100/01000/0111W', difficulty: 5, floor: true, note: 'O próprio cabo que liga este painel faz o caminho: sai de um poço no chão, dobra pelas casas e entra no outro.' },
    { path: '0001W/00110/01100/11000/W0000', difficulty: 5, note: 'Um bloco de pedra fechado, sem porta. Num dos lados há uma fresta: espiando por ela, o caminho está na parede de dentro.' },
    { path: '0W110/00010/01110/01000/01W00', difficulty: 6, floor: true, note: 'Pegadas na areia: alguém andou de um poço ao outro. As marcas na borda contam as casas.' },
  ],
  heart: [
    { path: '00111/11101/W0001/00111/W1100', difficulty: 7, note: 'Coração: folhas de ouro espalhadas em hastes. Só de um ponto, que ninguém marca, elas se encaixam e formam o caminho.' },
    { path: 'W11000/001000/001110/000010/011110/0W0000', difficulty: 8, floor: true, note: 'Coração: o caminho está no mosaico do pátio, em ladrilhos um pouco mais escuros. De perto não se vê; da escada do santuário, sim.' },
    { path: '000W00/011100/010000/011110/000010/W11110', difficulty: 9, floor: true, seen: '....../....../....../....??/....??/......', note: 'Coração: pedras escuras nas dunas, que de baixo parecem soltas. Do alto do santuário formam o caminho — um monte de areia cobre um pedaço, e o resto se deduz.' },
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
    out += `    puzzle('${id}', {\n      grid: \`\n${grid}\n      \`,\n      target: '${target}',\n      targetDisplay: 'world',\n      difficulty: ${sp.difficulty},\n      note: ${JSON.stringify(sp.note).replace(/^"|"$/g, "'")},\n    }),\n`;
  });
  out += '  ],\n';
}
out += '  secret: [],\n};\n\nexport default P;\n\n/** What each panel lets you see (for the world builder): \'.\' visible, \'?\' hidden. */\nexport const DESERT_SEEN: Record<string, string> = ' + JSON.stringify(Object.fromEntries(Object.entries(G).flatMap(([g, l]) => l.map((s, i) => [`mosaic.${g}.${i + 1}`, s.seen ?? ''])).filter(([, v]) => v)), null, 2) + ';\n';
writeFileSync('src/data/puzzles/mosaic.ts', out);
console.log('written');
