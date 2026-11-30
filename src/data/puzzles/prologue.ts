/**
 * O Despertar (prólogo) — a linguagem do jogo inteiro: um caminho de luz entre dois poços (um de
 * largura, sem ramificar, sem encostar em si mesmo), que contorna os buracos; poços da mesma cor
 * fazem par; e, quando o mundo mostra um caminho, é aquele e não outro.
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  cave: [
    puzzle('prologue.cave.1', {
      grid: `
        wa .  wa
      `,
      difficulty: 1,
      note: 'Dois poços: acender o que os liga.',
    }),
    puzzle('prologue.cave.2', {
      grid: `
        wa .  .
        .  .  .
        .  .  wa
      `,
      difficulty: 1,
      note: 'Vários jeitos de ligar — qualquer um serve, desde que seja um caminho fino que não encosta em si mesmo.',
    }),
    puzzle('prologue.cave.3', {
      grid: `
        wa #  wa
        .  #  .
        .  .  .
      `,
      difficulty: 1,
      note: 'Buracos não têm ladrilho: o caminho dá a volta.',
    }),
    puzzle('prologue.cave.4', {
      grid: `
        wa .  wa
        .  .  .
        wb .  wb
      `,
      difficulty: 1,
      note: 'Cada cor com o seu par; dois caminhos não podem se encostar.',
    }),
    puzzle('prologue.cave.5', {
      grid: `
        wa .  .
        .  .  .
        .  .  wa
      `,
      target: '110/010/011',
      targetDisplay: 'world',
      difficulty: 1,
      note: 'O mesmo painel de antes — mas agora a luz que entra pela janela desenha no chão o caminho que vale.',
    }),
  ],
  shore: [
    puzzle('prologue.shore.1', {
      grid: `
        wa .  .  .
        .  .  .  .
        .  .  .  .
        .  wa .  .
      `,
      target: '1100/0110/0010/0110',
      targetDisplay: 'world',
      difficulty: 1,
      note: 'As pedras de pé na praia, vistas do painel como um mapa, são o caminho.',
    }),
  ],
  gate: [
    puzzle('prologue.gate.1', {
      grid: `
        wa .  .  wa
        .  #  #  .
        .  .  .  .
        wb .  .  wb
      `,
      difficulty: 2,
      note: 'Dois pares, e o meio esburacado: cada um tem que achar a sua volta sem encostar no outro.',
    }),
    puzzle('prologue.gate.2', {
      grid: `
        wa .  #  .
        #  .  #  .
        .  .  .  .
        .  #  #  wa
      `,
      difficulty: 2,
      note: 'Um corredor entre buracos: só há um jeito de passar.',
    }),
  ],
  secret: [],
};

export default P;
