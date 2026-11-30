/**
 * Os Terraços — a medida. Cada painel é um caminho de luz entre os seus dois poços; aqui nada desenha o
 * caminho: os terraços dão medidas (feixes, marcas de cheia, bambus, degraus, mudas, níveis, alturas)
 * e o caminho se deduz delas. (gerado por tools/build-terraces.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  paddies: [
    puzzle('measure.paddies.1', {
      grid: `
        .  .  .  .
        .  .  .  wa
        .  .  wa .
        .  .  .  .
      `,
      target: '0111/1101/1010/1110',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Um arrozal colhido só nas casas do caminho: o desenho, às claras.',
    }),
    puzzle('measure.paddies.2', {
      grid: `
        .  wa .  wa
        .  .  .  .
        .  .  .  .
        .  .  .  .
      `,
      target: '1101/1001/1101/0111',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Metade do arrozal está alagada. Os feixes na vara de cada fileira contam quantas casas do caminho ela tem — o resto se deduz.',
    }),
    puzzle('measure.paddies.3', {
      grid: `
        .  .  .  .
        .  .  .  .
        .  .  .  .
        wa .  wa .
      `,
      target: '1110/1011/1001/1011',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Em cada tabuleiro a água para numa altura. As casas do caminho têm a água na marca dos poços; as outras, bem acima ou bem abaixo.',
    }),
  ],
  low: [
    puzzle('measure.low.1', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
      `,
      target: '11110/00010/11110/10001/11111',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Nenhum desenho: as varas de feixes na ponta de cada fileira, e as marcas de cheia no muro ao pé de cada coluna. Só um caminho tem essas contas.',
    }),
    puzzle('measure.low.2', {
      grid: `
        .  .  .  .  .
        .  .  .  .  wa
        .  .  wa .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01111/11001/10110/10010/11110',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Os níveis da água de novo — mas agora a diferença é de dois dedos. Olhar rente aos tabuleiros.',
    }),
    puzzle('measure.low.3', {
      grid: `
        .  .  wa .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01101/11011/10010/10010/11110',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'O aqueduto de bambu que sai da fonte: cada trecho tem tantos nós quantos passos o caminho dá em linha reta, em ordem, a partir do poço da fonte.',
    }),
    puzzle('measure.low.4', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  wa
      `,
      target: '00111/01101/11011/10010/00011',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Mudas em cada canteiro: tantos tufos quantos vizinhos do caminho a casa tem.',
    }),
    puzzle('measure.low.5', {
      grid: `
        .  wa .  .  .
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01100/10110/11011/01101/00111',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'O arroz cresce passo a passo: a partir do poço da fonte, cada casa do caminho tem o arroz um palmo mais alto que a anterior. As outras têm alturas soltas.',
    }),
    puzzle('measure.low.6', {
      grid: `
        .  .  .  .  .
        wa .  .  .  .
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11100/10110/01010/01110/00000',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Parte do arrozal alagada; as marcas de cheia no muro contam as casas do caminho de cada coluna.',
    }),
  ],
  high: [
    puzzle('measure.high.1', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  wa .  .  wa
      `,
      target: '11110/10010/10010/10010/11011',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'A escada que sobe ao lado do arrozal: cada lance tem tantos degraus quantos passos o caminho dá em linha reta, em ordem, a partir do poço de baixo.',
    }),
    puzzle('measure.high.2', {
      grid: `
        .  .  wa .  .
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00110/11011/10001/10011/11110',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Mudas contando vizinhos, mas parte dos canteiros está alagada.',
    }),
    puzzle('measure.high.3', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  wa .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '011110/110011/100000/100011/111001/001111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Os feixes das fileiras e o aqueduto de bambu — só juntos decidem.',
    }),
    puzzle('measure.high.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  wa
      `,
      target: '111000/101100/100100/110110/011010/001011',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'O arroz que cresce passo a passo, num arrozal maior, com as alturas soltas muito parecidas.',
    }),
    puzzle('measure.high.5', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  wa .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '011110/110011/101101/110111/000000/000000',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'As marcas de cheia das colunas e a escada — só juntas decidem.',
    }),
  ],
  heart: [
    puzzle('measure.heart.1', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  wa .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111111/100001/100001/010001/011001/001111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: quase tudo alagado; os feixes das fileiras e as mudas que contam vizinhos.',
    }),
    puzzle('measure.heart.2', {
      grid: `
        .  .  .  .  wa .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '000010/000010/111110/100001/110111/011100',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o aqueduto e as marcas de cheia, com parte alagada.',
    }),
    puzzle('measure.heart.3', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  wa .
        wa .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111110/100010/111010/001010/101000/111000',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: as mudas e os feixes, com o arrozal meio alagado.',
    }),
    puzzle('measure.heart.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
      `,
      target: '001110/001011/001001/111000/100111/111101',
      targetDisplay: 'world',
      difficulty: 11,
      note: 'Coração: as marcas de cheia e o aqueduto, num arrozal grande.',
    }),
    puzzle('measure.heart.5', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  wa .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
      `,
      target: '000111/011101/010011/000010/111010/101110',
      targetDisplay: 'world',
      difficulty: 11,
      note: 'Coração: os feixes e a escada.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const TERRACES_SEEN: Record<string, string> = {
  "measure.paddies.2": "?.?./?..?/??../?.?.",
  "measure.low.6": ".?.??/..??./..???/....?/..?..",
  "measure.high.2": "....?/..?.?/.?.../???../?.?..",
  "measure.heart.1": "????.?/?..??./..?.../..????/.?????/.??.??",
  "measure.heart.2": "??.?../...??./?...?./.?.?../?.?.../......",
  "measure.heart.3": "?.???./..??../.?.???/?..?../.?.?.?/.?..??"
};
