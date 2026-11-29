/**
 * O Templo das Areias — o sol mostra o caminho. Cada painel é um caminho de luz entre os seus dois
 * poços; a resposta é sempre o caminho que o sol desenha (pelos furos de uma cobertura, de uma
 * pérgola, refletido numa placa, ou a sombra de vigas). Só o primeiro mostra tudo; os outros escondem
 * uma parte de um jeito diferente. (gerado por tools/build-desert.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  gate: [
    puzzle('mosaic.gate.1', {
      grid: `
        wa .  .
        .  .  .
        .  .  wa
      `,
      target: '110/010/011',
      targetDisplay: 'world',
      difficulty: 1,
      note: 'O sol passa pelos furos da cobertura e marca o caminho no próprio painel.',
    }),
    puzzle('mosaic.gate.2', {
      grid: `
        wa .  .  .
        .  .  .  .
        .  .  .  .
        .  .  .  wa
      `,
      target: '1000/1110/0010/0011',
      targetDisplay: 'world',
      difficulty: 2,
      note: 'Uma folha de palmeira tapa parte da cobertura: os furos que faltam se veem olhando para cima.',
    }),
    puzzle('mosaic.gate.3', {
      grid: `
        wa .  .  .
        .  .  .  .
        .  .  .  .
        wa .  .  .
      `,
      target: '1111/0001/0001/1111',
      targetDisplay: 'world',
      difficulty: 2,
      note: 'Um pano cobre a cobertura inteira: só os furos, vistos por baixo, mostram o caminho.',
    }),
  ],
  light: [
    puzzle('mosaic.light.1', {
      grid: `
        .  wa .  .
        .  .  .  .
        .  .  .  .
        .  .  wa .
      `,
      target: '0100/0111/0001/0011',
      targetDisplay: 'world',
      difficulty: 2,
      note: 'A luz da pérgola cai no chão, ao lado do painel; os poços no piso dizem que aquele chão é o painel.',
    }),
    puzzle('mosaic.light.2', {
      grid: `
        wa .  .  .
        .  .  .  .
        .  .  .  .
        .  .  .  wa
      `,
      target: '1100/0100/0111/0001',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Uma estela faz sombra num pedaço do caminho; atrás dela o caminho inteiro está gravado.',
    }),
    puzzle('mosaic.light.3', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '11100/00100/00111/00001/00001',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'De frente não há nada; alguns passos para o lado, o sol brilha no próprio painel e mostra o caminho.',
    }),
    puzzle('mosaic.light.4', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '00111/00100/01100/01000/11000',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'O chão está todo soterrado: só a treliça, vista por baixo, mostra o caminho.',
    }),
    puzzle('mosaic.light.5', {
      grid: `
        .  .  .  wa
        .  .  .  .
        .  .  .  .
        .  .  .  .
        wa .  .  .
      `,
      target: '0011/0010/0110/0100/1100',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'A pérgola encosta num muro: as primeiras fileiras da luz sobem pela parede.',
    }),
  ],
  court: [
    puzzle('mosaic.court.1', {
      grid: `
        wa .  .  wa
        .  .  .  .
        .  .  .  .
        .  .  .  .
      `,
      target: '1001/1001/1111/0000',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Uma laje de pedra repousa sobre o laguinho; o caminho está incrustado em ouro na face de baixo — ninguém em pé vê, mas a água mostra.',
    }),
    puzzle('mosaic.court.2', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '10000/11100/00100/00111/00001',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Duas treliças, uma sobre a outra: só passa luz onde as duas estão abertas.',
    }),
    puzzle('mosaic.court.3', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00000/01110/11011/00000/00000',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Um piso polido que só brilha visto de um ponto, a dois passos do painel, sem marca nenhuma.',
    }),
    puzzle('mosaic.court.4', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '00011/00110/01100/11000/10000',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Vigas no alto fazem sombra nas costas do painel: dar a volta — e lembrar que de trás tudo fica ao contrário.',
    }),
  ],
  heart: [
    puzzle('mosaic.heart.1', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '00111/11101/10001/00111/11100',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Coração: o brilho do sol no painel, com uma palmeira tapando um canto — o resto se deduz.',
    }),
    puzzle('mosaic.heart.2', {
      grid: `
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '01000/01110/00010/01110/11000',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Coração: duas treliças sobre um chão todo soterrado.',
    }),
    puzzle('mosaic.heart.3', {
      grid: `
        wa .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  wa .  .  .  .
      `,
      target: '111000/001000/001110/000010/011110/010000',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Coração: o reflexo da face de baixo da laje, com parte da incrustação gasta — o resto se deduz.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const DESERT_SEEN: Record<string, string> = {
  "mosaic.heart.1": "...../...../...../...??/...??",
  "mosaic.heart.3": "....../....../..????/..????/....../......"
};
