/**
 * A Caverna Ressonante — a caverna responde. Cada painel é um caminho de luz entre os seus dois poços; nada
 * o mostra: mande um caminho e a caverna ecoa — quais casas acertaram, ou só quantas, ou só onde virou.
 * (gerado por tools/build-echo.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  echoes: [
    puzzle('echo.echoes.1', {
      grid: `
        .  .  .  .
        .  .  .  wa
        .  .  .  .
        .  .  .  wa
      `,
      target: '1110/1011/1100/0111',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Mande um caminho errado: os cristais ecoam cada casa dele — azul onde acertou, vermelho onde errou.',
    }),
    puzzle('echo.echoes.2', {
      grid: `
        .  .  .  .
        .  .  .  .
        wa .  .  .
        .  wa .  .
      `,
      target: '0111/1101/1011/0110',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Este eco só conta: quantos anéis da coluna acendem é quantas casas do seu caminho estavam certas.',
    }),
    puzzle('echo.echoes.3', {
      grid: `
        .  .  .  .
        .  .  .  .
        .  wa .  .
        .  .  wa .
      `,
      target: '1111/1001/1101/0011',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'O eco bate na parede e volta: os cristais da parede em frente mostram o seu caminho espelhado.',
    }),
  ],
  gallery: [
    puzzle('echo.gallery.1', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  wa .
        .  .  wa .  .
      `,
      target: '01110/01011/11001/10011/11100',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'O eco responde longe, noutra galeria da caverna.',
    }),
    puzzle('echo.gallery.2', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  wa .
        .  .  wa .  .
      `,
      target: '00111/11101/10001/11011/01100',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Só a contagem, numa grade maior.',
    }),
    puzzle('echo.gallery.3', {
      grid: `
        .  wa .  .  .
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01100/10110/11011/01101/00111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Longe e espelhado.',
    }),
    puzzle('echo.gallery.4', {
      grid: `
        .  .  wa .  .
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00111/11001/10001/11101/00111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'A contagem chega atrasada: é preciso esperar o eco.',
    }),
    puzzle('echo.gallery.5', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  wa .  .  .
        .  .  wa .  .
      `,
      target: '01110/11011/10001/11001/00111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'O eco só soa onde o seu caminho vira.',
    }),
    puzzle('echo.gallery.6', {
      grid: `
        .  .  .  .  .
        .  .  .  wa .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11100/10110/10001/10001/11111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Este conta os erros, não os acertos.',
    }),
  ],
  deep: [
    puzzle('echo.deep.1', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  wa .  .  .  .
      `,
      target: '011111/110001/100001/011101/010101/010111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Longe, espelhado e atrasado.',
    }),
    puzzle('echo.deep.2', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
      `,
      target: '011111/110001/100011/100110/111001/001111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Só a contagem, seis por seis.',
    }),
    puzzle('echo.deep.3', {
      grid: `
        .  wa .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '010111/011101/000011/111010/100110/111100',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Só onde vira, seis por seis.',
    }),
    puzzle('echo.deep.4', {
      grid: `
        wa .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '100111/111101/000001/011101/110101/000111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Conta os erros, seis por seis.',
    }),
    puzzle('echo.deep.5', {
      grid: `
        .  .  .  .  .  wa
        wa .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111011/101010/011010/110010/100010/111110',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Metade dos cristais quebrou: o eco só se vê de um lado.',
    }),
  ],
  heart: [
    puzzle('echo.heart.1', {
      grid: `
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  wa .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1111100/1000110/0111010/0101010/1100011/1011101/1110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: só a contagem, sete por sete.',
    }),
    puzzle('echo.heart.2', {
      grid: `
        .  .  .  .  .  .  wa
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  wa .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1111111/1000000/1110111/0011101/1100011/1011110/1110000',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: só onde vira, e espelhado.',
    }),
    puzzle('echo.heart.3', {
      grid: `
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  wa .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '0011111/1010001/1110101/0001101/1111001/1000111/1111100',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: conta os erros, atrasado.',
    }),
    puzzle('echo.heart.4', {
      grid: `
        .  wa .  .  .  .  .
        .  .  wa .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1101111/1011001/1000111/1100100/0110111/0010001/0011111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: a contagem, longe e atrasada.',
    }),
    puzzle('echo.heart.5', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  wa .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1110111/1010101/1011011/0001010/1111011/1000001/1111111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: metade dos cristais quebrados, e a contagem da grade inteira.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const ECHO_SEEN: Record<string, string> = {};
