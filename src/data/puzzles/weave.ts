/**
 * O Vale dos Moinhos — o vento e o tear. Cada painel é um caminho de luz entre os seus dois poços; aqui
 * ele está na tecelagem que os moinhos movem: os cartões perfurados do tear, o avesso dos panos, o trem de
 * engrenagens do moinho. (gerado por tools/build-weave.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  workshop: [
    puzzle('weave.workshop.1', {
      grid: `
        .  .  .  .
        .  .  .  .
        .  .  wa .
        .  wa .  .
      `,
      target: '1111/1001/1011/1100',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Os cartões perfurados do tear, pendurados em ordem: cada cartão é uma fileira, cada furo uma casa do caminho (o canto cortado fica em cima, à esquerda).',
    }),
    puzzle('weave.workshop.2', {
      grid: `
        .  .  .  .
        .  .  .  wa
        .  .  wa .
        .  .  .  .
      `,
      target: '0111/1101/1010/1110',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Um pano no varal: na frente, um bordado de enfeite; o caminho é o fio que aparece no avesso — espelhado, visto de trás.',
    }),
    puzzle('weave.workshop.3', {
      grid: `
        .  .  .  .
        wa .  .  .
        .  wa .  .
        .  .  .  .
      `,
      target: '1110/1011/0101/0111',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'As engrenagens do moinho: quando o vento sopra, giram as que estão engatadas do eixo das velas até a mó.',
    }),
  ],
  vale: [
    puzzle('weave.vale.1', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '11110/10011/10001/10000/11111',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Engrenagens paradas: só engatam as do mesmo plano, lado a lado; as duplas passam de um plano ao outro.',
    }),
    puzzle('weave.vale.2', {
      grid: `
        .  wa .  .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11011/10010/10011/11101/00111',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'O tear vai passando os cartões um a um quando o vento gira as velas: só se vê o cartão da vez (os entalhes na borda contam a fileira).',
    }),
    puzzle('weave.vale.3', {
      grid: `
        .  .  wa .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01101/01001/11011/10010/11110',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'O bordado da frente deste pano é um caminho também — errado. O certo está no avesso.',
    }),
    puzzle('weave.vale.4', {
      grid: `
        .  .  wa .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11101/10001/11001/01011/01110',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Engrenagens girando ao vento — mas giram também algumas soltas engatadas no trem: qual é o caminho?',
    }),
    puzzle('weave.vale.5', {
      grid: `
        .  .  wa .  .
        .  .  .  wa .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01100/11011/10001/10001/11111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'O vento espalhou os cartões pelo vale; alguns caíram de cabeça para baixo (o canto cortado mostra).',
    }),
    puzzle('weave.vale.6', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  wa .  wa
      `,
      target: '11110/10011/10001/11001/01101',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Falta um cartão: os outros estão no vale; deduzir a fileira que falta.',
    }),
  ],
  mill: [
    puzzle('weave.mill.1', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  wa .  .  .
      `,
      target: '011111/010001/010111/110100/100111/111000',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'O trem de engrenagens do moinho grande, com muitas duplas.',
    }),
    puzzle('weave.mill.2', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  wa .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111110/100010/110110/010101/010101/000111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Cartões espalhados pelo moinho, metade de cabeça para baixo.',
    }),
    puzzle('weave.mill.3', {
      grid: `
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  wa .
      `,
      target: '001111/111000/100111/101101/111001/000011',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Um pano dobrado no varal: a dobra cobre parte do avesso; e a frente mente.',
    }),
    puzzle('weave.mill.4', {
      grid: `
        wa .  .  .  .  .
        .  .  .  .  wa .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '101110/101010/101000/101111/100001/111111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Dois teares lado a lado, um com as fileiras pares, o outro com as ímpares, cada um no seu ritmo.',
    }),
    puzzle('weave.mill.5', {
      grid: `
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '000110/111011/101101/100101/110011/011110',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Engrenagens paradas, e algumas foram tiradas: deduzir.',
    }),
  ],
  heart: [
    puzzle('weave.heart.1', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  wa .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  wa
      `,
      target: '1111110/1000011/1101001/0101111/0110000/0010111/0011101',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: cartões pelo vale inteiro, muitos de cabeça para baixo, e faltam dois.',
    }),
    puzzle('weave.heart.2', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  wa .  .  .
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '0001110/1111011/1000001/1101001/0111001/1000001/1111111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o maior trem de engrenagens, com várias tiradas.',
    }),
    puzzle('weave.heart.3', {
      grid: `
        .  wa .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1100111/1001101/1101011/0111010/1000110/1011100/1110000',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o maior pano, a frente mentindo e o avesso dobrado em vários lugares.',
    }),
    puzzle('weave.heart.4', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  wa .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  wa .
      `,
      target: '1110111/1010101/1010101/1010101/1001101/1101001/0111011',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o tear mostra as fileiras pares; as ímpares se tiram das engrenagens.',
    }),
    puzzle('weave.heart.5', {
      grid: `
        .  wa .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  wa .  .
        .  .  .  .  .  .  .
      `,
      target: '1101111/1001001/1001011/1001010/1011011/1010101/1110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o avesso do pano, coberto em muitos lugares, e as engrenagens debaixo dele.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const WEAVE_SEEN: Record<string, string> = {
  "weave.vale.6": "...../?????/...../...../.....",
  "weave.mill.3": "??..../....??/.....?/.....?/....../......",
  "weave.heart.1": "......./......./......./???????/......./???????/.......",
  "weave.heart.3": "...??../......./.?.???./...??../......./......./..?....",
  "weave.heart.4": "......./???????/......./???????/......./???????/.......",
  "weave.heart.5": "?.?.?../.?.?.../??.?..?/?.....?/.?...../......./.?.??.?"
};

/** What the place shows at every cell (for the world builder). */
export const WEAVE_SEEN_LAYOUT: Record<string, string> = {
  "weave.workshop.2": "1111/111W/01W0/1110",
  "weave.workshop.3": "aaab/A.aa/.Aba/.aaa",
  "weave.vale.1": "xaaab/bbbaa/bxabA/b.bab/bbbbB",
  "weave.vale.2": "RRRRR",
  "weave.vale.3": "00W0W/11101/10001/10011/11110",
  "weave.vale.4": "aaA.A/xba.a/bbbba/.baxa/abbb.",
  "weave.vale.5": "FRFFF",
  "weave.vale.6": "FRRFR",
  "weave.mill.1": "bxaxbb/aba.ax/.bbaaa/bbbabb/b..aaA/bbBbbb",
  "weave.mill.2": "FFRRFR",
  "weave.mill.3": "11100W/101101/100111/111000/001110/0000W0",
  "weave.mill.4": "RRRRRR",
  "weave.mill.5": "b?.Bba/aaabbb/a.aa.x/a..A.?/a?.b?a/.?bxab",
  "weave.heart.1": "FFRFRFR",
  "weave.heart.2": "?aab?b./bbxx.?b/b..b.ab/?bbAabb/.xaaab?/A...b.b/a?a?x?b",
  "weave.heart.3": "0W11111/0000001/1111011/1001010/W011011/0010001/0011111",
  "weave.heart.4": "???????/ababaaa/???????/aaAbb.a/???????/aabx..a/?????A?",
  "weave.heart.5": "aAx?a??/?b?a???/x.?a??b/b?????./?b?????/????A??/?b?ba?b"
};
