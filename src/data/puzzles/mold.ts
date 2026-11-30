/**
 * A Pedreira — as peças. Cada painel é um caminho de luz entre os seus dois poços; aqui o caminho foi
 * cortado em peças de pedra, espalhadas pela pedreira, que é preciso achar e montar na cabeça.
 * (gerado por tools/build-quarry.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  face: [
    puzzle('mold.face.1', {
      grid: `
        .  wa .  .
        .  .  wa .
        .  .  .  .
        .  .  .  .
      `,
      target: '1100/1010/1010/1110',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Na parede da pedreira, os encaixes vazios de onde os blocos saíram: o desenho, às claras (os poços são furos de broca).',
    }),
    puzzle('mold.face.2', {
      grid: `
        .  .  .  .
        .  .  .  wa
        .  .  wa .
        .  .  .  .
      `,
      target: '0111/1101/1010/1110',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Ao lado de uma moldura vazia, as peças cortadas do caminho, deitadas: montar (os poços estão furados nelas).',
    }),
    puzzle('mold.face.3', {
      grid: `
        .  .  wa .
        .  wa .  .
        .  .  .  .
        .  .  .  .
      `,
      target: '0011/1101/1011/1110',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Os trilhos do vagonete e as agulhas: do poço onde está o vagonete, seguir por onde as agulhas mandam até o outro.',
    }),
  ],
  floor: [
    puzzle('mold.floor.1', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  .
      `,
      target: '10000/11110/00011/11101/00111',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'As peças espalhadas pelo chão da pedreira, longe umas das outras.',
    }),
    puzzle('mold.floor.2', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00111/00100/01101/01001/01111',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Os blocos gigantes do chão da pedreira, que pareciam enfeite, são as peças — em tamanho grande.',
    }),
    puzzle('mold.floor.3', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  wa .  .
        .  wa .  .  .
      `,
      target: '00000/01110/11010/10110/11000',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Mais trilhos e mais agulhas, com voltas que não levam a lugar nenhum.',
    }),
    puzzle('mold.floor.4', {
      grid: `
        .  .  .  .  .
        .  .  .  wa .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '01110/01010/11000/10111/11101',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'As peças estão no piso, rentes, de um mármore quase igual: só os contornos as separam.',
    }),
    puzzle('mold.floor.5', {
      grid: `
        .  .  .  .  .
        .  .  .  wa .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11100/10110/10001/11011/01110',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'As peças encostadas em pé num paredão, uma atrás da outra, quase escondidas.',
    }),
    puzzle('mold.floor.6', {
      grid: `
        wa .  .  .  .
        .  .  .  wa .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '10000/11010/01011/01101/00111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'As peças penduradas nos guindastes, girando devagar no alto.',
    }),
  ],
  pit: [
    puzzle('mold.pit.1', {
      grid: `
        .  wa .  .  .
        .  .  wa .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11000/10100/10110/11010/01110',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'As peças no fundo do poço alagado da pedreira, vistas através da água.',
    }),
    puzzle('mold.pit.2', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  wa
      `,
      target: '11111/10001/10111/10100/00111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Falta uma peça: as outras estão ali, e a que falta se deduz.',
    }),
    puzzle('mold.pit.3', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  wa .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
      `,
      target: '000111/001101/011011/010110/000101/000111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Uma rede grande de trilhos, muitas agulhas, voltas.',
    }),
    puzzle('mold.pit.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  wa .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '000111/111101/100011/101100/100100/111100',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Os blocos gigantes de novo — e falta um.',
    }),
    puzzle('mold.pit.5', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
      `,
      target: '111110/100011/111001/001110/000010/000110',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'As peças penduradas sobre o poço alagado, só vistas da borda.',
    }),
  ],
  heart: [
    puzzle('mold.heart.1', {
      grid: `
        wa .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '100000/110111/010101/110001/100001/111111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: poucas peças, muito longe umas das outras, e falta uma.',
    }),
    puzzle('mold.heart.2', {
      grid: `
        .  .  .  .  wa .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111011/101101/100101/101101/110011/011110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: parte das peças no fundo do poço, parte penduradas.',
    }),
    puzzle('mold.heart.3', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  wa .
      `,
      target: '111100/100111/111001/000111/000100/000110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: a maior rede de trilhos, agulhas por toda parte.',
    }),
    puzzle('mold.heart.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  wa
      `,
      target: '011100/110111/100001/100001/111001/001101',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: uma peça gigante no chão, as outras rentes no piso.',
    }),
    puzzle('mold.heart.5', {
      grid: `
        .  .  .  .  wa .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111010/101011/101101/110101/011011/001110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: peças pela pedreira inteira, e falta uma.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const QUARRY_SEEN: Record<string, string> = {};
