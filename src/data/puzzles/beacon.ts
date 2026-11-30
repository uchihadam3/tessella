/**
 * Os Penhascos dos Faróis — o tempo e a luz que gira. Cada painel é um caminho de luz entre os seus dois
 * poços; aqui ele só aparece no tempo: lampejos de cores, o facho que aponta, a maré, a onda grande, o
 * lampejo da lente num muro, o rastro de uma barra de lâmpadas. (gerado por tools/build-beacon.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  keeper: [
    puzzle('beacon.keeper.1', {
      grid: `
        .  .  .  .
        .  .  .  .
        .  wa .  .
        .  .  wa .
      `,
      target: '1110/1011/1101/0011',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'O farolete pisca uma cor a cada passo; a rosa dos ventos pintada no chão diz para onde vai cada cor (o norte é o alto do painel).',
    }),
    puzzle('beacon.keeper.2', {
      grid: `
        .  .  .  wa
        .  .  .  .
        .  .  .  wa
        .  .  .  .
      `,
      target: '1111/1000/1011/1110',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Na piscina natural a maré sobe e desce; na maré cheia só as pedras do caminho ficam de fora.',
    }),
    puzzle('beacon.keeper.3', {
      grid: `
        .  .  .  .
        .  .  .  wa
        .  .  .  .
        .  .  .  wa
      `,
      target: '0111/1101/1000/1111',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'A lente do farol, girando, joga o desenho num muro caiado — só por um instante a cada volta.',
    }),
  ],
  cliff: [
    puzzle('beacon.cliff.1', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  .
      `,
      target: '10111/11101/00011/11010/01110',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Outro farolete, as mesmas cores, sem rosa dos ventos: é preciso lembrar.',
    }),
    puzzle('beacon.cliff.2', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  wa .  .
        wa .  .  .  .
      `,
      target: '00111/01101/11001/10101/10111',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Pedras logo abaixo do mar: só quando vem a onda grande ela quebra branca em cima delas.',
    }),
    puzzle('beacon.cliff.3', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  wa .  .
        .  .  .  wa .
      `,
      target: '11111/10001/11001/01101/00011',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Uma barra de lâmpadas que gira desenha o caminho com o rastro que deixa.',
    }),
    puzzle('beacon.cliff.4', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
      `,
      target: '11101/10111/11000/01101/00111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Este farolete pisca uma vez a cada trecho reto: diz para onde vira, não quanto anda.',
    }),
    puzzle('beacon.cliff.5', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  .
      `,
      target: '10000/11100/00111/11001/01111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'A maré cheia, mas a ressaca joga espuma em cima de algumas pedras: deduzir as que não se veem.',
    }),
    puzzle('beacon.cliff.6', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  wa .
      `,
      target: '11100/10111/11001/01001/11011',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'A lente joga metade do desenho num muro e a outra metade noutro.',
    }),
  ],
  sea: [
    puzzle('beacon.sea.1', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
      `,
      target: '111000/101001/101111/100000/101111/111001',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'O facho do farol para e aponta cada direção, um passo de cada vez.',
    }),
    puzzle('beacon.sea.2', {
      grid: `
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '000111/111001/101011/101010/100110/111100',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Um farolete com a lâmpada verde queimada: os passos para leste não aparecem.',
    }),
    puzzle('beacon.sea.3', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
      `,
      target: '011110/010011/010101/110101/100101/111101',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'As ondas grandes quebram nas pedras escondidas, mas a névoa cobre parte da enseada.',
    }),
    puzzle('beacon.sea.4', {
      grid: `
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  wa .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111100/100111/010001/110111/101100/111000',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Duas barras de lâmpadas girando, uma em cima da outra, cada uma com uma parte do desenho.',
    }),
    puzzle('beacon.sea.5', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111000/101100/100101/101101/100001/111111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Um farolete que pisca a cada trecho reto, com a lâmpada do sul queimada.',
    }),
  ],
  heart: [
    puzzle('beacon.heart.1', {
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
      note: 'Coração: o facho do farol aponta para onde cada trecho reto vai — e não quanto anda.',
    }),
    puzzle('beacon.heart.2', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  wa .
      `,
      target: '0111100/1100100/1001100/0111000/1100111/1011101/1110011',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: parte das pedras do caminho aparece na maré cheia, a outra parte só com a onda grande.',
    }),
    puzzle('beacon.heart.3', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  wa
      `,
      target: '1111100/1000100/1100111/0111001/1001011/1011010/1110011',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: a lente joga a parte de cima do desenho; a barra de lâmpadas desenha a de baixo.',
    }),
    puzzle('beacon.heart.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  wa .
      `,
      target: '011110/110011/101101/110101/011101/000011',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: um farolete que pisca a cada trecho reto, com a lâmpada do oeste queimada.',
    }),
    puzzle('beacon.heart.5', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  wa .  .  wa
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '0001111/0011001/1110011/1001110/1001001/1110001/0011111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: a névoa cobre parte do lampejo no muro; o facho aponta os trechos retos. Só os dois juntos.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const BEACON_SEEN: Record<string, string> = {
  "beacon.cliff.5": "...../?.?.?/...../.??../.....",
  "beacon.sea.3": "??..?./...?../....../.??..?/....../......",
  "beacon.heart.5": "?....../...?.??/..?.?.?/?.....?/??..??./?....../....??."
};
