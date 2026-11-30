/**
 * O Lago Espelhado — a água parada guarda. Cada painel é um caminho de luz entre os seus dois poços; aqui
 * ele está no fundo do lago (visto só do alto), no gelo (a camada mais funda) e nas redes dos pescadores
 * gêmeos (rasgadas nas duas). (gerado por tools/build-twins.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  pier: [
    puzzle('twins.pier.1', {
      grid: `
        .  .  .  wa
        .  .  .  .
        .  .  .  wa
        .  .  .  .
      `,
      target: '0111/1100/1001/1111',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Da ponta do píer, olhando para baixo, a água parada mostra o fundo: as pedras do caminho. De longe, ela só espelha o céu.',
    }),
    puzzle('twins.pier.2', {
      grid: `
        wa .  wa .
        .  .  .  .
        .  .  .  .
        .  .  .  .
      `,
      target: '1011/1001/1101/0111',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'As duas redes dos pescadores gêmeos: o peixe grande atravessou as duas. O caminho está rasgado nas duas.',
    }),
    puzzle('twins.pier.3', {
      grid: `
        .  .  .  .
        .  .  .  .
        .  .  .  .
        wa .  wa .
      `,
      target: '0111/1101/1011/1010',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Um bloco de gelo da casa do gelo, com bolhas presas em duas alturas: o caminho é a camada funda.',
    }),
  ],
  shore: [
    puzzle('twins.shore.1', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '00111/01101/11001/10000/11111',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'O fundo, longe dos píeres: só do alto se vê.',
    }),
    puzzle('twins.shore.2', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  wa .  .  wa
      `,
      target: '00111/11101/10011/10010/11011',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Três camadas de bolhas no gelo: mexer a cabeça para ver qual é a mais funda.',
    }),
    puzzle('twins.shore.3', {
      grid: `
        .  .  wa .  .
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00111/01001/11001/10111/11100',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Redes com remendos: onde uma foi remendada, já não diz nada.',
    }),
    puzzle('twins.shore.4', {
      grid: `
        .  .  .  .  .
        wa .  .  .  .
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11100/10111/01001/01011/01110',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'O fundo, com lodo em cima de algumas pedras: deduzir.',
    }),
    puzzle('twins.shore.5', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11111/10000/10011/10110/11100',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'O gelo rachado: as rachaduras escondem partes; e as camadas mentem.',
    }),
    puzzle('twins.shore.6', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00011/11110/10001/11011/01110',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Uma rede no varal, a outra no fundo do barco do outro gêmeo.',
    }),
  ],
  ice: [
    puzzle('twins.ice.1', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111100/100100/101101/110011/011010/001110',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'O fundo no meio do lago, só visto do alto da torre da ilha, com lodo.',
    }),
    puzzle('twins.ice.2', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  wa .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111000/101010/101011/110001/010011/011110',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Quatro camadas de bolhas num bloco grande.',
    }),
    puzzle('twins.ice.3', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '011100/110111/100001/110110/011010/001110',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'As redes grandes, muito gastas e muito remendadas.',
    }),
    puzzle('twins.ice.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
      `,
      target: '001111/011001/110111/101100/110000/011100',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'O bloco maior, rachado.',
    }),
    puzzle('twins.ice.5', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '011111/110001/100001/011001/010001/011111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'O fundo debaixo da ponte, quase todo no lodo.',
    }),
  ],
  heart: [
    puzzle('twins.heart.1', {
      grid: `
        .  .  .  .  .  wa .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  wa .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '0111011/0101101/1100101/1001101/1000001/1100011/0111110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o fundo com lodo, e as redes por cima — só os dois juntos.',
    }),
    puzzle('twins.heart.2', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  wa .  .  wa
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '0001111/0111001/1100111/1000100/1001101/1000011/1111110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: cinco camadas de bolhas, e o gelo rachado.',
    }),
    puzzle('twins.heart.3', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  wa .  .  .  .
        .  .  .  .  .  .  wa
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '0000111/1111101/1000011/1010110/1011101/1100011/0111110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: as redes mais gastas e remendadas, uma em cada margem.',
    }),
    puzzle('twins.heart.4', {
      grid: `
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  wa .  .  .  .
      `,
      target: '1110000/1011000/0001100/1110110/1011011/1001101/1110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o fundo inteiro, longe de tudo, quase todo no lodo.',
    }),
    puzzle('twins.heart.5', {
      grid: `
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  wa .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1000111/1110101/0011101/1100001/1011101/1010101/1110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: um bloco de gelo enorme, as camadas quase iguais.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const LAKE_SEEN: Record<string, string> = {
  "twins.pier.2": "..../..../..../....",
  "twins.shore.3": "....?/...../...../?..../??...",
  "twins.shore.4": "....?/..?../...??/...?./.....",
  "twins.shore.5": "...../..??./...../...../..?..",
  "twins.shore.6": "...?./.?.../??.../...?./.?.?.",
  "twins.ice.1": "?...../...?../.?..../.?..../.??.../......",
  "twins.ice.3": "..??../?...../....../??..?./..?.?./......",
  "twins.ice.4": "....../...?.?/?.?.../....../....../.....?",
  "twins.ice.5": "?...../..?.?./.?.?../....../?.?.?./?.....",
  "twins.heart.1": "......?/..?..../.?????./?....../......./..??.../.??..??",
  "twins.heart.2": ".....?./?...?../?....../......./.....?./.?...../.......",
  "twins.heart.3": "......./......?/?....../......?/...???./.?..?../..??..?",
  "twins.heart.4": "?....?./.?.?.../??.?.../..?..../...?.../?..?.../.....?."
};

/** What the place shows at every cell (for the world builder). */
export const LAKE_SEEN_LAYOUT: Record<string, string> = {
  "twins.pier.2": "W1W1/1001/1101/0111;W0W1/1101/1101/0111",
  "twins.pier.3": "1110/1011/1001/W0W1",
  "twins.shore.2": "11110/10010/10010/11010/0W01W;00111/00101/01101/01001/0W00W",
  "twins.shore.3": "11W11/0W111/11001/m1111/1m111;00W1m/0W001/11101/10111/m1100",
  "twins.shore.5": "0011W/01100/0101W/01110/00000;1111W/10000/1101W/01110/00000",
  "twins.shore.6": "1001W/1m111/mm10W/11011/0111m;001mW/11110/1101W/110m1/0m1m0",
  "twins.ice.2": "000000/1110W1/10W001/100001/110011/011110;000000/0000W1/11W001/100111/100100/111100;000000/0000W1/11W001/100001/111101/000111",
  "twins.ice.3": "111m01/m11111/10001W/mm1W10/01m010/011110;01m110/110111/111m0W/110Wm1/1110m0/m01110",
  "twins.ice.4": "111110/100011/100001/10W111/100000/111W00;000111/011101/110001/10W111/100000/111W00;111000/101111/110001/01W001/000111/000W00",
  "twins.heart.1": "111m0Wm/0111111/1100101/1m1W101/10m10m1/1100m11/0111110;01111W1/110mm0m/1100101/1m0W101/1100001/1111111/m11111m",
  "twins.heart.2": "1111100/1000100/1100100/0101100/110W00W/1000111/1111100;1111100/1000100/1001100/1101000/010W00W/0110001/0011111;0011110/0010010/0110110/1101100/100W00W/1110001/0011111;0011110/0110010/0100010/0101110/110W00W/1000111/1111100",
  "twins.heart.3": "10mm111/1111101/mmm1011/10W1111/101mmmW/1101111/01m1111;0m00111/11111mm/1000111/11W011m/111111W/1m10m11/m11m11m",
  "twins.heart.5": "W111111/0000001/0001111/0W01000/0101111/0100001/0111111;W111100/0000110/0000010/1W00011/1011101/1010101/1110111;W111000/0001000/0001111/1W00001/1011101/1010101/1110111;W111100/0000100/0000110/1W00011/1011101/1010101/1110111"
};
