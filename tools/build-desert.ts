/**
 * Writes src/data/puzzles/mosaic.ts — the desert: "the sun shows the way". Every panel is a path
 * of light between its two wells; the answer is always the path the sun draws. Each panel hides
 * that drawing a different way (see src/world/areas/desert.ts). Panels that must be worked out
 * from part of the drawing list what can be seen (`seen`: '.' visible, '?' hidden) and are checked
 * to have exactly one answer from that alone.
 *   npx tsx tools/build-desert.ts
 */
import { writeArea, type Spec } from './paths-lib';

const G: Record<string, Spec[]> = {
  gate: [
    { path: 'W10/010/01W', difficulty: 1, note: 'O sol passa pelos furos da cobertura e marca o caminho no próprio painel.' },
    { path: 'W000/1110/0010/001W', difficulty: 2, note: 'Uma folha de palmeira tapa parte da cobertura: os furos que faltam se veem olhando para cima.' },
    { path: 'W111/0001/0001/W111', difficulty: 2, note: 'Um pano cobre a cobertura inteira: só os furos, vistos por baixo, mostram o caminho.' },
  ],
  light: [
    { path: '0W00/0111/0001/00W1', difficulty: 2, note: 'A luz da pérgola cai no chão, ao lado do painel; os poços no piso dizem que aquele chão é o painel.' },
    { path: 'W100/0100/0111/000W', difficulty: 3, note: 'Uma estela faz sombra num pedaço do caminho; atrás dela o caminho inteiro está gravado.' },
    // from here on nothing shows the drawing: each panel has its own way to be found
    { path: '00W00/00100/01100/01000/0111W', difficulty: 3, floor: true, note: 'O próprio cabo que liga este painel faz o caminho: sai de um poço no chão, dobra pelas casas e entra no outro.' },
    { path: 'W1000/01000/11000/1001W/11110', difficulty: 4, floor: true, note: 'Uma placa de areia lisa com os dois poços, sem nada. De perto não se vê nada; de longe, olhando rente ao chão, uma miragem de água brilha nas casas do caminho.' },
    { path: '0W000/01110/W0011/11001/01111', difficulty: 4, floor: true, note: 'Tiras de pano penduradas sobre cada casa. As de fora do caminho estão amarradas no chão; as do caminho estão soltas e o vento as balança.' },
    { path: '00111/0110W/110W0/10010/11110', difficulty: 5, floor: true, seen: '...../...../...../??.../??...', note: 'O rastro de um bicho que foi de um poço d\'água ao outro — o vento cobriu um trecho de areia, e o resto se deduz.' },
  ],
  court: [
    { path: 'W1000/01110/00010/00010/01110/W1000', difficulty: 4, note: 'Um muro liso à beira do tanque. Pedras quase rentes, da cor do muro, que ninguém vê de frente: só os fundos escuros delas, e só no reflexo da água.' },
    { path: '01111/11001/100W1/10W00/11100', difficulty: 5, note: 'Uma parede rabiscada de vermelho, com pontinhos azuis. Olhando por um vidro vermelho, o vermelho some e o caminho aparece.' },
    { path: '11110/100W0/1000W/11001/01111', difficulty: 5, floor: true, note: 'Em volta de uma coluna de bronze polido, uma pintura toda esticada em arco no chão. Olhando direto, não faz sentido; no reflexo da coluna, ela se endireita.' },
    { path: 'W10000/010111/110101/101101/111001/0000W1', difficulty: 6, floor: true, note: 'Canais d\'água com comportas: a água sobe num poço e corre pelos canais abertos, até em becos sem saída. O caminho é por onde ela chega ao outro poço.' },
    { path: 'W10W0/01011/01101/00101/00111', difficulty: 6, note: 'Dois muros cheios de furos, um atrás do outro. De um único ponto, os furos do caminho se alinham e o céu aparece através deles.' },
    { path: '0011W/01100/110W1/10001/11111', difficulty: 6, note: 'Tocos de coluna com blocos em cima, espalhados. De um único ponto, os blocos se encaixam no caminho e os tambores caídos são os poços.' },
    { path: '11100/1011W/10000/11111/0000W', difficulty: 7, floor: true, note: 'Um labirinto sem teto: a planta dele é o painel. O único jeito de atravessar de um poço ao outro é o caminho.' },
  ],
  heart: [
    { path: '11100/10110/110W0/0110W/00111', difficulty: 8, note: 'Coração: dois muros furados atrás de um tanque. O ponto onde os furos se alinham fica no ar, sobre a água — só se vê no reflexo.' },
    { path: '111000/101100/110110/011011/W01001/11100W', difficulty: 8, floor: true, note: 'Coração: um labirinto com vários caminhos de um poço ao outro. A areia do vento cobre o chão de todos, menos do certo — a pedra limpa, quase da cor da areia.' },
    { path: '01W000/110000/100111/111101/000011/W11110', difficulty: 8, note: 'Coração: blocos escuros sobre tocos nas dunas. Só se encaixam vistos do alto da escada do santuário.' },
    { path: '111111/100001/11000W/011110/000011/00000W', difficulty: 9, floor: true, note: 'Coração: os mesmos canais, a água secou e algumas comportas sumiram. Onde cada uma ficava sobrou uma marca, que só se vê lá de cima, do telhado do templo, olhando para baixo.' },
    { path: '00000/01111/1100W/101W0/11100', difficulty: 9, floor: true, note: 'Coração: um canteiro de areia onde metade do caminho é mica (só brilha do lado oposto ao sol) e a outra metade é miragem (só de longe, rente ao chão). Ver as duas, de lugares bem diferentes, e juntar.' },
  ],
};
writeArea('mosaic', 'O Templo das Areias — o sol mostra o caminho. Cada painel é um caminho de luz entre os seus dois\npoços. Os cinco primeiros mostram o desenho às claras (o sol pelos furos de uma cobertura ou de uma\npérgola); do sexto em diante, cada um esconde o desenho num lugar diferente — achar onde é o\nquebra-cabeça. (gerado por tools/build-desert.ts)', G, 'DESERT_SEEN');
