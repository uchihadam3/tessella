/**
 * O Jardim de Sebes — ler o jardim. Cada painel é um caminho de luz entre os seus dois poços; aqui ele
 * está no desenho do próprio jardim: pedaços de sebe que se juntam, o jardim de nós, canteiros gêmeos que
 * diferem. (gerado por tools/build-garden.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  beds: [
    puzzle('contour.beds.1', {
      grid: `
        .  .  .  .
        .  .  .  wa
        .  .  wa .
        .  .  .  .
      `,
      target: '1111/1001/1010/1110',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Num canteiro de cascalho, a sebe baixa vai de um chafariz ao outro: o desenho, às claras.',
    }),
    puzzle('contour.beds.2', {
      grid: `
        .  .  .  .
        .  .  .  .
        .  .  .  .
        wa .  wa .
      `,
      target: '1110/1011/1001/1011',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Agora todo canteiro tem o seu pedaço de sebe, reto ou dobrado: só uma sebe inteira liga um chafariz ao outro.',
    }),
    puzzle('contour.beds.3', {
      grid: `
        .  .  .  .
        wa .  .  .
        .  .  .  .
        wa .  .  .
      `,
      target: '0111/1101/0011/1110',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Dois canteiros de flores, um espelho do outro: o caminho é onde eles diferem.',
    }),
  ],
  parterre: [
    puzzle('contour.parterre.1', {
      grid: `
        wa .  .  .  .
        .  .  wa .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '10111/10101/10011/11010/01110',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Um canteiro de sebes em que o jardineiro deixou alguns pedaços crescerem: deduzir o que está por baixo.',
    }),
    puzzle('contour.parterre.2', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00111/11100/10011/10110/11100',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'O jardim seco: os pedaços estão riscados com ancinho no cascalho, quase invisíveis de cima.',
    }),
    puzzle('contour.parterre.3', {
      grid: `
        .  .  wa .  .
        .  wa .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '00111/01001/11001/10011/11110',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Dois canteiros nas duas pontas da alameda; um está girado de um quarto de volta.',
    }),
    puzzle('contour.parterre.4', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  wa .
        .  .  wa .  .
      `,
      target: '01111/11001/10001/10011/11100',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'O jardim de nós: fitas de sebe se cruzam; o caminho é a fita que sai de um chafariz e chega no outro.',
    }),
    puzzle('contour.parterre.5', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  wa .
        .  .  .  .  .
      `,
      target: '01110/01011/11001/10110/11100',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Os canteiros gêmeos com vasos de pedra por cima de alguns — vasos diferentes em cada um.',
    }),
    puzzle('contour.parterre.6', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  wa .  .  .  .
      `,
      target: '011100/110100/101101/101001/101101/110111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Um canteiro de sebes maior, com pontas soltas e muita coisa crescida.',
    }),
  ],
  mirante: [
    puzzle('contour.mirante.1', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '011111/010001/011001/101101/100001/111111',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Um jardim de nós grande, que só se lê do alto do mirante.',
    }),
    puzzle('contour.mirante.2', {
      grid: `
        .  wa .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '110111/101101/101011/100110/101100/111000',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Um canteiro no jardim afundado, o gêmeo longe dele, espelhado.',
    }),
    puzzle('contour.mirante.3', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  wa .
      `,
      target: '011100/010111/110001/101101/101011/111010',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'O jardim seco grande: o ancinho desvia das pedras, e por baixo delas é preciso deduzir.',
    }),
    puzzle('contour.mirante.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  wa .
        .  .  .  .  .  .
        .  .  .  .  .  .
        wa .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111100/100110/110000/011111/100001/111111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Um jardim de nós com bolas de buxo podadas por cima de alguns cruzamentos.',
    }),
    puzzle('contour.mirante.5', {
      grid: `
        wa .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
      `,
      target: '111111/000001/111101/100101/110111/011000',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Canteiros gêmeos de quatro cores, um de cabeça para baixo do outro, com vasos.',
    }),
  ],
  heart: [
    puzzle('contour.heart.1', {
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
      note: 'Coração: dois canteiros de sebes gêmeos, cada um crescido num lugar — o que um esconde o outro mostra.',
    }),
    puzzle('contour.heart.2', {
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
      note: 'Coração: um jardim de nós riscado no cascalho do jardim seco.',
    }),
    puzzle('contour.heart.3', {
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
      note: 'Coração: canteiros gêmeos grandes, girados, longe um do outro, cheios de vasos.',
    }),
    puzzle('contour.heart.4', {
      grid: `
        wa .  .  .  .  .  .
        .  .  .  .  .  .  wa
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
      `,
      target: '1101110/0101011/1101000/1001111/1000001/1011101/1110111',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o maior jardim de nós, com muitas bolas de buxo por cima.',
    }),
    puzzle('contour.heart.5', {
      grid: `
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        .  .  .  .  wa .  .
        .  .  .  .  .  .  .
        .  .  .  .  .  .  .
        wa .  .  .  .  .  .
      `,
      target: '1111111/1000001/1111001/0001101/1110011/1010110/1011100',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: sebes gêmeas, uma delas só vista do mirante, as duas muito crescidas.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const GARDEN_SEEN: Record<string, string> = {
  "contour.parterre.5": ".??../?.?../..??./...../...?.",
  "contour.mirante.5": "....../.?.?.?/...??./...?../??.??./....?.",
  "contour.heart.3": ".??..../.?.????/?..?.../.....?./.?...../..?.?../.?...?."
};

/** What the place shows at every cell (for the world builder). */
export const GARDEN_SEEN_LAYOUT: Record<string, string> = {
  "contour.beds.1": "r--7/|..W/|.W./L-J.",
  "contour.beds.2": "r-7|/|JL7/|J7|/WrWJ",
  "contour.beds.3": "aaba/Waab/baab/Wbaa;abab/Wbaa/baba/Waba",
  "contour.parterre.1": "W-r-?/|-W-?/||r?J/L7J||/r??JJ",
  "contour.parterre.2": "7nr-W/r-Jrr/||erW/|erJw/L-J-r",
  "contour.parterre.3": "abWbb/cWcac/acaba/caaab/aabbc;abWcc/cWcaa/caabb/aaacc/cbacc",
  "contour.parterre.4": ".r--7/rJ..|/|r7.|/|nnWJ/L-W..",
  "contour.parterre.5": "abcba/?abaa/ac??W/cabWc/ccc?a;a??aa/ac?cc/ca?cW/baaWc/bbbba",
  "contour.parterre.6": "Jr-?|r/r?J|7?/|LrJ|W/|?|-s|/|J??L|/?W-L-J",
  "contour.mirante.1": "sr---7/L+--7|/.L7eJ|/W.LW.|/|e--w|/L----J",
  "contour.mirante.2": "aWaccc/baccba/bcWbab/bccabb/cbcbaa/bcacac;cWaaaa/caabbc/ccWbca/acccab/bbbaaa/cbbcac",
  "contour.mirante.3": "Lr-7--/L|?L?7/rJr-J?/|rrWe|/|n|?rJ/??JJWL",
  "contour.mirante.4": "?--7e7/?.sLW|/L?|.rJ/.L+?+7/W.?.n|/L---?J",
  "contour.mirante.5": "Wabddc/dbc?cc/cda??a/ddccad/d?c?bd/cdWb?c;Wddbcb/d?cbc?/dabadb/adc?ab/??cc?b/ccWbac",
  "contour.heart.1": "?-77r-7/|??L?r?/|LL??7|/|w-JLrJ/|?W-?J?/L7rJ?7W/n????-?;?-?7r-7/|?|L???/|LL?J7?/?w-JL?J/|?W?-JL/?7rJ?7W/??----J",
  "contour.heart.2": "rW.r-7./|.rJsL7/|r+-+w|/||L7|rJ/|nr+++w/|.n||L7/L--JLwW",
  "contour.heart.3": "b??badd/a?ab??d/?cb?ada/cababdc/bcccWdb/ab?ccdW/c?ccaaa;cbdcbad/b?a??a?/cdadadb/cadad?a/c?bcWdb/cb?c?bW/ddabd?a",
  "contour.heart.4": "W7.r-7./.?e+7LW/?J.?n../?..L-?7/?e---7|/|.r-?n|/L-?.L-?",
  "contour.heart.5": "r-----?/?J-????/L????J|/L?7LW??/r??|sr?/?n|-?J?/WrL-Je?;?----??/??-Le?|/L--77?|/?w7LWe|/r-?|???/|n???J?/W??-??w"
};
