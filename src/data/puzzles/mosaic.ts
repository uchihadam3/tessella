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
        .  .  wa .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '00100/00100/01100/01000/01111',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'O próprio cabo que liga este painel faz o caminho: sai de um poço no chão, dobra pelas casas e entra no outro.',
    }),
    puzzle('mosaic.light.4', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
      `,
      target: '11000/01000/11000/10011/11110',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Uma placa de areia lisa com os dois poços, sem nada. De perto não se vê nada; de longe, olhando rente ao chão, uma miragem de água brilha nas casas do caminho.',
    }),
    puzzle('mosaic.light.5', {
      grid: `
        .  wa .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01000/01110/10011/11001/01111',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Tiras de pano penduradas sobre cada casa. As de fora do caminho estão amarradas no chão; as do caminho estão soltas e o vento as balança.',
    }),
    puzzle('mosaic.light.6', {
      grid: `
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  wa .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00111/01101/11010/10010/11110',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'O rastro de um bicho que foi de um poço d\'água ao outro — o vento cobriu um trecho de areia, e o resto se deduz.',
    }),
  ],
  court: [
    puzzle('mosaic.court.1', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '11000/01110/00010/00010/01110/11000',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Um muro liso à beira do tanque. Pedras quase rentes, da cor do muro, que ninguém vê de frente: só os fundos escuros delas, e só no reflexo da água.',
    }),
    puzzle('mosaic.court.2', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  wa .
        .  .  wa .  .
        .  .  .  .  .
      `,
      target: '01111/11001/10011/10100/11100',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Uma parede rabiscada de vermelho, com pontinhos azuis. Olhando por um vidro vermelho, o vermelho some e o caminho aparece.',
    }),
    puzzle('mosaic.court.3', {
      grid: `
        .  .  .  .  .
        .  .  .  wa .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11110/10010/10001/11001/01111',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Em volta de uma coluna de bronze polido, uma pintura toda esticada em arco no chão. Olhando direto, não faz sentido; no reflexo da coluna, ela se endireita.',
    }),
    puzzle('mosaic.court.4', {
      grid: `
        wa .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  wa .
      `,
      target: '110000/010111/110101/101101/111001/000011',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Canais d\'água com comportas: a água sobe num poço e corre pelos canais abertos, até em becos sem saída. O caminho é por onde ela chega ao outro poço.',
    }),
    puzzle('mosaic.court.5', {
      grid: `
        wa .  .  wa .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11010/01011/01101/00101/00111',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Dois muros cheios de furos, um atrás do outro. De um único ponto, os furos do caminho se alinham e o céu aparece através deles.',
    }),
    puzzle('mosaic.court.6', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  wa .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00111/01100/11011/10001/11111',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Tocos de coluna com blocos em cima, espalhados. De um único ponto, os blocos se encaixam no caminho e os tambores caídos são os poços.',
    }),
    puzzle('mosaic.court.7', {
      grid: `
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '11100/10111/10000/11111/00001',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Um labirinto sem teto: a planta dele é o painel. O único jeito de atravessar de um poço ao outro é o caminho.',
    }),
  ],
  heart: [
    puzzle('mosaic.heart.1', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  wa .
        .  .  .  .  wa
        .  .  .  .  .
      `,
      target: '11100/10110/11010/01101/00111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Coração: dois muros furados atrás de um tanque. O ponto onde os furos se alinham fica no ar, sobre a água — só se vê no reflexo.',
    }),
    puzzle('mosaic.heart.2', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  .  .  .  .  wa
      `,
      target: '111000/101100/110110/011011/101001/111001',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Coração: um labirinto com vários caminhos de um poço ao outro. A areia do vento cobre o chão de todos, menos do certo — a pedra limpa, quase da cor da areia.',
    }),
    puzzle('mosaic.heart.3', {
      grid: `
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
      `,
      target: '011000/110000/100111/111101/000011/111110',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Coração: blocos escuros sobre tocos nas dunas. Só se encaixam vistos do alto da escada do santuário.',
    }),
    puzzle('mosaic.heart.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
      `,
      target: '111111/100001/110001/011110/000011/000001',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Coração: os mesmos canais, a água secou e algumas comportas sumiram. Onde cada uma ficava sobrou uma marca, que só se vê lá de cima, do telhado do templo, olhando para baixo.',
    }),
    puzzle('mosaic.heart.5', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  wa .
        .  .  .  .  .
      `,
      target: '00000/01111/11001/10110/11100',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Coração: um canteiro de areia onde metade do caminho é mica (só brilha do lado oposto ao sol) e a outra metade é miragem (só de longe, rente ao chão). Ver as duas, de lugares bem diferentes, e juntar.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const DESERT_SEEN: Record<string, string> = {
  "mosaic.light.6": "...../...../...../??.../??..."
};
