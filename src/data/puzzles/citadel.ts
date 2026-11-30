/**
 * A Cidadela — todas as linguagens. Cada painel é um caminho de luz entre os seus dois poços; aqui nada
 * ensina: cada um junta dois (ou três) jeitos da ilha, cada um mostrando só uma parte, e só juntos decidem;
 * onde há cristais, a caverna responde o resto. (gerado por tools/build-citadel.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  gate: [
    puzzle('citadel.gate.1', {
      grid: `
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111011/101110/110000/010111/010001/011111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'O sol no chão, com areia por cima; e as folhas que o vento juntou, com montes que escondem: cada um diz uma parte.',
    }),
    puzzle('citadel.gate.2', {
      grid: `
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111111/100001/001011/111010/100110/111100',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'O arrozal colhido com arrozais alagados; e os encaixes na muralha, com entulho.',
    }),
    puzzle('citadel.gate.3', {
      grid: `
        .  wa .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '110111/100101/111101/000001/110111/011100',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Os canteiros gêmeos com vasos; e o avesso do pano, dobrado.',
    }),
    puzzle('citadel.gate.4', {
      grid: `
        .  .  .  .  wa .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111011/101101/100101/100101/111001/001111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'O lampejo da torre no muro, com névoa; e o bloco de gelo, rachado.',
    }),
  ],
  court: [
    puzzle('citadel.court.1', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
      `,
      target: '111000/101111/100001/110101/010101/110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'O sol e o avesso do pano.',
    }),
    puzzle('citadel.court.2', {
      grid: `
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
      `,
      target: '011101/110101/100111/100000/110011/011110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'As folhas e o gelo.',
    }),
    puzzle('citadel.court.3', {
      grid: `
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111000/100111/100101/110101/011001/001111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'O arrozal e o lampejo.',
    }),
    puzzle('citadel.court.4', {
      grid: `
        .  wa .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '010111/110100/100100/100111/111001/001111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Os encaixes e os canteiros gêmeos.',
    }),
    puzzle('citadel.court.5', {
      grid: `
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111011/101010/101011/110001/011101/000111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'O sol com areia; o que ele não mostra, a caverna responde.',
    }),
    puzzle('citadel.court.6', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  wa .  .  .  .
      `,
      target: '111100/100100/100110/101011/101101/110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'O gelo rachado; e os cristais da caverna respondendo.',
    }),
  ],
  halls: [
    puzzle('citadel.halls.1', {
      grid: `
        .  .  .  .  .  .  wa
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1110001/1011111/1100000/0111111/1000001/1100001/0111111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Salões: as folhas e o arrozal.',
    }),
    puzzle('citadel.halls.2', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  wa .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  wa .  .  .  .
      `,
      target: '0000111/1110101/1010011/1011010/1001011/1101101/0110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Salões: os encaixes e o pano.',
    }),
    puzzle('citadel.halls.3', {
      grid: `
        .  wa .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  wa .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1101110/1011011/1010001/1011001/1101011/0100110/0111100',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Salões: os canteiros e o lampejo.',
    }),
    puzzle('citadel.halls.4', {
      grid: `
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  wa .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1101111/0101001/0101101/0100001/1100001/1011101/1110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Salões: o sol e o gelo.',
    }),
    puzzle('citadel.halls.5', {
      grid: `
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  wa .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1000111/1110101/0011101/1100001/1011101/1010101/1110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Salões: o pano dobrado, e a caverna.',
    }),
    puzzle('citadel.halls.6', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
      `,
      target: '1110111/1010101/1011101/0000001/1110011/1010010/1011110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Salões: o arrozal alagado, e a caverna.',
    }),
  ],
  crown: [
    puzzle('citadel.crown.1', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  wa .  .  .  .
        .  .  .  .  .  .  wa
        .  .  .  .  .  .  .
      `,
      target: '1110111/1010101/1011101/1000011/1011110/1100001/0111111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coroa: o sol, os canteiros e o gelo — só os três juntos.',
    }),
    puzzle('citadel.crown.2', {
      grid: `
        wa .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  wa
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1011100/1010110/1010010/1010110/1010101/1010101/1110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coroa: as folhas, os encaixes e o lampejo.',
    }),
    puzzle('citadel.crown.3', {
      grid: `
        .  wa .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  wa
      `,
      target: '1101110/1011011/1010001/1011011/1001010/1001011/1111001',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coroa: o arrozal, o pano e a caverna.',
    }),
    puzzle('citadel.crown.4', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  wa .  .
        .  .  .  .  .  .  wa
        .  .  .  .  .  .  .
      `,
      target: '1111110/1000011/1110001/0010111/1110100/1000011/1111110',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coroa: o sol, as folhas, os canteiros — e a caverna para o resto.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const CITADEL_SEEN: Record<string, string> = {};

/** What the place shows at every cell (for the world builder). */
export const CITADEL_SEEN_LAYOUT: Record<string, string> = {
  "citadel.gate.1": "{\"ways\":[\"sun\",\"leaves\"],\"masks\":[\"....?./...?../??.???/???.../??.??./?.....\",\"??.?../??...?/..?.../....??/..?..?/.????.\"],\"echo\":false}",
  "citadel.gate.2": "{\"ways\":[\"paddies\",\"sockets\"],\"masks\":[\".?.?.?/..??.?/...??./?.???./?..??./?...??\",\"?.?.?./.?..?./?...../.?..../..?..?/.?.?..\"],\"echo\":false}",
  "citadel.gate.3": "{\"ways\":[\"parterre\",\"cloth\"],\"masks\":[\".....?/...?../??.???/???..?/.?.??./?.....\",\"?.?.?./??...?/..?.../...??./..?..?/.????.\"],\"echo\":false,\"parterre\":\"aWabbc/bccccc/bac???/??bbcc/W?ba?c/bbaabb;cWaac?/ccc?cb/??baca/bb?bc?/Wab?bb/?acbbb\"}",
  "citadel.gate.4": "{\"ways\":[\"lens\",\"ice\"],\"masks\":[\".....?/...?../??.???/???.../??.??./?.....\",\"??.?../??...?/..?.../....??/..?..?/.????.\"],\"echo\":false,\"layers\":[\"1110W0/101011/101101/110W01/010011/011110\",\"1110W0/101110/100000/101W00/101000/111000\",\"0001W0/011100/110000/100W11/111001/001111\"]}",
  "citadel.court.1": "{\"ways\":[\"sun\",\"cloth\"],\"masks\":[\".?.???/...??./?...??/.?..../??...?/.?..?.\",\"?...../???..?/.???../?.?..?/...??./..??.?\"],\"echo\":false}",
  "citadel.court.2": "{\"ways\":[\"leaves\",\"ice\"],\"masks\":[\".?.??./?...??/.?...?/?.?.../??..../??..?.\",\"?...../.???../?.???./.?.?.?/...??./..??.?\"],\"echo\":false,\"layers\":[\"01110W/010111/110000/101110/10101W/111000\",\"00000W/011101/010111/110000/10001W/111110\",\"11110W/100101/110111/010000/01000W/011111\"]}",
  "citadel.court.3": "{\"ways\":[\"paddies\",\"lens\"],\"masks\":[\"....??/?...?./.?.?../?...?./??.?../..?..?\",\"??.?../.???../?...??/.?...?/....??/.?.?..\"],\"echo\":false}",
  "citadel.court.4": "{\"ways\":[\"sockets\",\"parterre\"],\"masks\":[\"....?./??...?/..?.?./.?..?./??.?../..?..?\",\"?.??../..???./.?...?/?.?..?/....??/.?.?..\"],\"echo\":false,\"parterre\":\"aWa?cW/ac?aab/c?cba?/?c?ac?/abbcbb/babcaa;?W?baW/bbc??b/acccac/ccbcab/baac??/b?a?cb\"}",
  "citadel.court.5": "{\"ways\":[\"sun\"],\"masks\":[\".?.?../..???./.?.?../....../.?..../....?.\"],\"echo\":true}",
  "citadel.court.6": "{\"ways\":[\"ice\"],\"masks\":[\".??..?/.?..?./?..?../....../..?..?/.....?\"],\"echo\":true,\"layers\":[\"000000/111110/100010/10W110/110000/0W0000\",\"011110/010010/110011/10W101/110101/0W0111\",\"111100/100111/110001/01W011/000010/0W1110\"]}",
  "citadel.halls.1": "{\"ways\":[\"leaves\",\"paddies\"],\"masks\":[\".....?./?..??.?/???...?/?.?.?../.?.?..?/?.?.?../...??.?\",\".??.?../.??..?./...???./...?.??/..?.??./.?.?.??/???..?.\"],\"echo\":false}",
  "citadel.halls.2": "{\"ways\":[\"sockets\",\"cloth\"],\"masks\":[\".??.?.?/.?.?.??/....?.?/??.??.?/..??.??/?.?.?../.?.???.\",\"?..?.?./?....../????.?./..?..?./??..?../.?...?./?......\"],\"echo\":false}",
  "citadel.halls.3": "{\"ways\":[\"parterre\",\"lens\"],\"masks\":[\"....?.?/???..??/?.?..??/......?/....?../.?.?.../.??...?\",\"?.??.?./...??../.?.?.../??????./???..??/?.?.???/?..???.\"],\"echo\":false,\"parterre\":\"aWca?ab/b??cc??/ca?ccaa/aaaacc?/accWcac/b?b?acb/bc?aaac;bWcbcc?/?abbcca/?abcc??/babbcca/cacW?ca/bbbcbbb/b?abca?\"}",
  "citadel.halls.4": "{\"ways\":[\"sun\",\"ice\"],\"masks\":[\"..?..??/??.????/?.??..?/.....?./..??.../......./..??..?\",\".?.??../......./.?...?./????..?/??..???/????.??/??.....\"],\"echo\":false,\"layers\":[\"W111111/0000001/0001W01/1111011/1000110/1000100/1111100\",\"W111111/0000001/0001W01/0111001/1100111/1000100/1111100\",\"W111111/0000001/0111W01/0100011/0110110/0011100/0000000\"]}",
  "citadel.halls.5": "{\"ways\":[\"cloth\"],\"masks\":[\".?...?./?.?...?/.?...../......./......./??.?.../.......\"],\"echo\":true}",
  "citadel.halls.6": "{\"ways\":[\"paddies\"],\"masks\":[\"....?.?/.??..??/...?.../......./?...??./......?/.?..?..\"],\"echo\":true}",
  "citadel.crown.1": "{\"ways\":[\"sun\",\"parterre\",\"ice\"],\"masks\":[\"...???./??.?.??/?..????/?.??..?/...?.??/??.???./??..??.\",\"????.../.??.??./.?...../??.?.??/??.???./......./..??...\",\"???.???/?.???.?/??.???./.??.?../?...?.?/?..??../?..??..\"],\"echo\":false,\"parterre\":\"??c?bba/b??bbbb/ccaacac/bbc?b?b/?cWb?bb/accbabW/bcb?aaa;bc?baab/ccab??c/b?cbaab/??cbbb?/c?W?c?b/bacbabW/bb?abbb\",\"layers\":[\"0111110/0100010/1101110/1011000/10W0000/110001W/0111110\",\"0000000/0000000/0000000/1110000/10W0111/100110W/1111000\",\"0000000/1110000/1010000/1010000/10W0111/100110W/1111000\"]}",
  "citadel.crown.2": "{\"ways\":[\"leaves\",\"sockets\",\"lens\"],\"masks\":[\"..?.??./?????.?/??.??.?/......./.??.??./...??.?/....?.?\",\".?.?.../?....../.....?./???????/??.???./????.../????.??\",\".?????./.?????./?..????/..?????/?....../???..../.????..\"],\"echo\":false}",
  "citadel.crown.3": "{\"ways\":[\"paddies\",\"cloth\"],\"masks\":[\"...?.??/.?.??../??....?/?.????./??.??../.??.??./??????.\",\"?.?.??./?.?..??/..????./??..???/?.?..??/????..?/...?...\"],\"echo\":true}",
  "citadel.crown.4": "{\"ways\":[\"sun\",\"leaves\",\"parterre\"],\"masks\":[\"...?.??/.?..???/.??.??./.??.?.?/.???.?./?????../.????.?\",\"??....?/?...??./...????/?.?????/????.??/??.???./?.?....\",\"????.??/???..??/....?.?/?..?.?./??.?..?/.???.?./.??????\"],\"echo\":true,\"parterre\":\"acc?b?a/bbbcbbb/bababc?/?bc?cbc/??a?Wb?/a???caW/b?a?c?b;???caa?/???cb??/cbca?ca/abaca?a/acbcWba/bcaac?W/aa?b?c?\"}"
};
