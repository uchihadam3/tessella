/**
 * O Templo das Areias — o sol mostra o caminho. Cada painel é um caminho de luz entre os seus dois
 * poços. Os cinco primeiros mostram o desenho às claras (o sol pelos furos de uma cobertura ou de uma
 * pérgola); do sexto em diante, cada um esconde o desenho num lugar diferente — achar onde é o
 * quebra-cabeça. (gerado por tools/build-desert.ts)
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
        wa .  .  .
        .  .  .  .
        .  .  .  .
        .  wa .  .
      `,
      target: '1110/0010/0110/0100',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Um poço velho ao lado do painel. De longe é só um poço; debruçado na borda, o caminho está no fundo.',
    }),
    puzzle('mosaic.light.4', {
      grid: `
        .  wa .  .
        .  .  .  .
        .  .  .  .
        .  wa .  .
      `,
      target: '0100/0110/0010/0110',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Uma coluna caída, oca. Olhando por dentro dela, da ponta aberta, o caminho está gravado no fundo.',
    }),
    puzzle('mosaic.light.5', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '10000/11100/00100/00111/00001',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Uma casinha fechada, com a porta do lado de trás: lá dentro, no escuro, a luz desenha o caminho na parede.',
    }),
  ],
  court: [
    puzzle('mosaic.court.1', {
      grid: `
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '01000/01110/00010/01110/11000',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Um laguinho que espelha o céu. De perto, olhando bem para baixo, a água fica transparente e o fundo mostra o caminho.',
    }),
    puzzle('mosaic.court.2', {
      grid: `
        .  .  wa .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '00100/00100/01100/01000/01111',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'O próprio cabo que liga este painel faz o caminho: sai de um poço no chão, dobra pelas casas e entra no outro.',
    }),
    puzzle('mosaic.court.3', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '00011/00110/01100/11000/10000',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Um bloco de pedra fechado, sem porta. Num dos lados há uma fresta: espiando por ela, o caminho está na parede de dentro.',
    }),
    puzzle('mosaic.court.4', {
      grid: `
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  wa .  .
      `,
      target: '01110/00010/01110/01000/01100',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Pegadas na areia: alguém andou de um poço ao outro. As marcas na borda contam as casas.',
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
      note: 'Coração: folhas de ouro espalhadas em hastes. Só de um ponto, que ninguém marca, elas se encaixam e formam o caminho.',
    }),
    puzzle('mosaic.heart.2', {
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
      note: 'Coração: o caminho está no mosaico do pátio, em ladrilhos um pouco mais escuros. De perto não se vê; da escada do santuário, sim.',
    }),
    puzzle('mosaic.heart.3', {
      grid: `
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
      `,
      target: '000100/011100/010000/011110/000010/111110',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Coração: pedras escuras nas dunas, que de baixo parecem soltas. Do alto do santuário formam o caminho — um monte de areia cobre um pedaço, e o resto se deduz.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const DESERT_SEEN: Record<string, string> = {
  "mosaic.heart.3": "....../....../....../....??/....??/......"
};
