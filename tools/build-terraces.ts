/**
 * Writes src/data/puzzles/measure.ts — the Terraces: "the measure". Nothing here draws the path:
 * the terraces give numbers — sheaves on racks, flood marks, bamboo lengths, steps, seedlings,
 * water levels, the height of the rice — and the path is worked out from them with the path's rules.
 * Every measure is checked to leave one answer (see tools/paths-lib.ts and tools/find-measured.ts).
 *   npx tsx tools/build-terraces.ts
 */
import { writeArea, type Spec } from './paths-lib';

const G: Record<string, Spec[]> = {
  // shown openly: what the terraces measure
  paddies: [
    { path: '0111/110W/10W0/1110', difficulty: 3, floor: true, note: 'Um arrozal colhido só nas casas do caminho: o desenho, às claras.' },
    { path: '1W0W/1001/1101/0111', difficulty: 4, seen: '?.?./?..?/??../?.?.', measure: ['rows'], floor: true, note: 'Metade do arrozal está alagada. Os feixes na vara de cada fileira contam quantas casas do caminho ela tem — o resto se deduz.' },
    { path: '1110/1011/1001/W0W1', difficulty: 4, floor: true, note: 'Em cada tabuleiro a água para numa altura. As casas do caminho têm a água na marca dos poços; as outras, bem acima ou bem abaixo.' },
  ],
  // hidden, each its own measure
  low: [
    { path: 'W1110/00010/11110/1000W/11111', difficulty: 5, measure: ['rows', 'cols'], floor: true, note: 'Nenhum desenho: as varas de feixes na ponta de cada fileira, e as marcas de cheia no muro ao pé de cada coluna. Só um caminho tem essas contas.' },
    { path: '01111/1100W/10W10/10010/11110', difficulty: 5, floor: true, note: 'Os níveis da água de novo — mas agora a diferença é de dois dedos. Olhar rente aos tabuleiros.' },
    { path: '01W0W/11011/10010/10010/11110', difficulty: 6, measure: ['runs'], floor: true, note: 'O aqueduto de bambu que sai da fonte: cada trecho tem tantos nós quantos passos o caminho dá em linha reta, em ordem, a partir do poço da fonte.' },
    { path: '00111/01101/11011/W0010/0001W', difficulty: 6, measure: ['neighbours'], floor: true, note: 'Mudas em cada canteiro: tantos tufos quantos vizinhos do caminho a casa tem.' },
    { path: '0W100/W0110/11011/01101/00111', difficulty: 6, floor: true, note: 'O arroz cresce passo a passo: a partir do poço da fonte, cada casa do caminho tem o arroz um palmo mais alto que a anterior. As outras têm alturas soltas.' },
    { path: '11100/W0110/0W010/01110/00000', difficulty: 7, seen: '.?.??/..??./..???/....?/..?..', measure: ['cols'], floor: true, note: 'Parte do arrozal alagada; as marcas de cheia no muro contam as casas do caminho de cada coluna.' },
  ],
  high: [
    { path: '11110/10010/10010/10010/1W01W', difficulty: 7, measure: ['runs'], floor: true, note: 'A escada que sobe ao lado do arrozal: cada lance tem tantos degraus quantos passos o caminho dá em linha reta, em ordem, a partir do poço de baixo.' },
    { path: '01111/11001/W0011/0W110/00000', difficulty: 8, seen: '?.?.?/?..../..??./...../?.?..', seenShows: 'measure', measure: ['neighbours'], floor: true, note: 'Mudas contando vizinhos, mas parte dos canteiros está alagada.' },
    { path: '011110/11001W/100000/1000W1/111001/001111', difficulty: 8, measure: ['rows', 'runs'], floor: true, note: 'Os feixes das fileiras e o aqueduto de bambu — só juntos decidem.' },
    { path: '111000/101100/100100/110110/011010/00W01W', difficulty: 8, floor: true, note: 'O arroz que cresce passo a passo, num arrozal maior, com as alturas soltas muito parecidas.' },
    { path: '011110/110011/10W101/1W0111/000000/000000', difficulty: 9, measure: ['cols', 'runs'], floor: true, note: 'As marcas de cheia das colunas e a escada — só juntas decidem.' },
  ],
  heart: [
    { path: '001111/W01001/111011/000010/111010/W01110', difficulty: 10, seen: '.???../....../...???/..????/?.????/..?...', seenShows: 'measure', measure: ['rows', 'neighbours'], floor: true, note: 'Coração: parte alagada; os feixes das fileiras e as mudas que contam vizinhos.' },
    { path: '0000W0/000010/111110/10000W/110111/011100', difficulty: 10, seen: '??.?../...??./?...?./.?.?../?.?.../......', measure: ['runs', 'cols'], floor: true, note: 'Coração: o aqueduto e as marcas de cheia, com parte alagada.' },
    { path: '000000/011100/0W0110/W00011/111101/000111', difficulty: 10, seen: '?...?./?.??../....../.???../??.?.?/.?...?', seenShows: 'measure', measure: ['neighbours', 'rows'], floor: true, note: 'Coração: as mudas e os feixes, com o arrozal meio alagado.' },
    { path: '001110/001011/00100W/111000/100111/11110W', difficulty: 10, measure: ['cols', 'runs'], floor: true, note: 'Coração: as marcas de cheia e o aqueduto, num arrozal grande.' },
    { path: '000111/011101/0W0011/000010/111010/W01110', difficulty: 10, measure: ['rows', 'runs'], floor: true, note: 'Coração: os feixes e a escada.' },
  ],
};

writeArea('measure', 'Os Terraços — a medida. Cada painel é um caminho de luz entre os seus dois poços; aqui nada desenha o\ncaminho: os terraços dão medidas (feixes, marcas de cheia, bambus, degraus, mudas, níveis, alturas)\ne o caminho se deduz delas. (gerado por tools/build-terraces.ts)', G, 'TERRACES_SEEN');
