/**
 * Writes src/data/puzzles/mold.ts — the Quarry: "the pieces". The path has been cut into pieces of
 * stone, each the shape of a stretch of it (its wells drilled through); nothing shows the whole: the
 * pieces must be found about the quarry and put together in the head. Each set of pieces is checked
 * to fit only one path (tools/paths-lib.ts, tools/find-pieces.ts). The mine cart's rails show a way
 * by their switches instead.
 *   npx tsx tools/build-quarry.ts
 */
import { writeArea, type Spec } from './paths-lib';

const G: Record<string, Spec[]> = {
  // shown openly: what the quarry does to the path
  face: [
    { path: '1W00/10W0/1010/1110', difficulty: 3, note: 'Na parede da pedreira, os encaixes vazios de onde os blocos saíram: o desenho, às claras (os poços são furos de broca).' },
    { path: '0111/110W/10W0/1110', difficulty: 4, pieces: [2, 4, 3, 2], floor: true, note: 'Ao lado de uma moldura vazia, as peças cortadas do caminho, deitadas: montar (os poços estão furados nelas).' },
    { path: '00W1/1W01/1011/1110', difficulty: 4, floor: true, note: 'Os trilhos do vagonete e as agulhas: do poço onde está o vagonete, seguir por onde as agulhas mandam até o outro.' },
  ],
  // hidden: find the pieces
  floor: [
    { path: 'W0000/11110/00011/W1101/00111', difficulty: 5, pieces: [6, 5, 3], floor: true, note: 'As peças espalhadas pelo chão da pedreira, longe umas das outras.' },
    { path: '0011W/00100/0110W/01001/01111', difficulty: 6, pieces: [5, 3, 5], floor: true, note: 'Os blocos gigantes do chão da pedreira, que pareciam enfeite, são as peças — em tamanho grande.' },
    { path: '00000/01110/11010/10W10/1W000', difficulty: 6, floor: true, note: 'Mais trilhos e mais agulhas, com voltas que não levam a lugar nenhum.' },
    { path: '01110/010W0/11000/10111/1110W', difficulty: 6, pieces: [3, 3, 3, 3, 3], floor: true, note: 'As peças estão no piso, rentes, de um mármore quase igual: só os contornos as separam.' },
    { path: '11100/101W0/1000W/11011/01110', difficulty: 7, pieces: [4, 4, 3, 4], floor: true, note: 'As peças encostadas em pé num paredão, uma atrás da outra, quase escondidas.' },
    { path: 'W0000/110W0/01011/01101/00111', difficulty: 7, pieces: [4, 4, 5], floor: true, note: 'As peças penduradas nos guindastes, girando devagar no alto.' },
  ],
  pit: [
    { path: '1W000/10W00/10110/11010/01110', difficulty: 7, pieces: [4, 4, 5], floor: true, note: 'As peças no fundo do poço alagado da pedreira, vistas através da água.' },
    { path: '11111/10001/10111/W0100/0011W', difficulty: 8, pieces: [3, 4, 5, 4], missing: 3, floor: true, note: 'Falta uma peça: as outras estão ali, e a que falta se deduz.' },
    { path: '000111/001101/011011/0W0110/00010W/000111', difficulty: 8, floor: true, note: 'Uma rede grande de trilhos, muitas agulhas, voltas.' },
    { path: '000111/111101/1000W1/10W100/100100/111100', difficulty: 9, pieces: [5, 6, 3, 6], missing: 3, floor: true, note: 'Os blocos gigantes de novo — e falta um.' },
    { path: '111110/100011/11100W/001110/000010/000W10', difficulty: 9, pieces: [5, 5, 4, 4], floor: true, note: 'As peças penduradas sobre o poço alagado, só vistas da borda.' },
  ],
  heart: [
    { path: 'W00000/110111/010W01/110001/100001/111111', difficulty: 10, pieces: [8, 6, 6], missing: 2, floor: true, note: 'Coração: poucas peças, muito longe umas das outras, e falta uma.' },
    { path: '1110W1/101101/100101/10W101/110011/011110', difficulty: 10, pieces: [5, 4, 4, 4, 7], floor: true, note: 'Coração: parte das peças no fundo do poço, parte penduradas.' },
    { path: '111100/100111/11W001/000111/000100/0001W0', difficulty: 10, floor: true, note: 'Coração: a maior rede de trilhos, agulhas por toda parte.' },
    { path: '011100/110111/100001/100001/111001/001W0W', difficulty: 10, pieces: [8, 5, 6], floor: true, note: 'Coração: uma peça gigante no chão, as outras rentes no piso.' },
    { path: '1110W0/101011/101101/110W01/011011/001110', difficulty: 10, pieces: [4, 4, 4, 6, 5], missing: 4, floor: true, note: 'Coração: peças pela pedreira inteira, e falta uma.' },
  ],
};

writeArea('mold', 'A Pedreira — as peças. Cada painel é um caminho de luz entre os seus dois poços; aqui o caminho foi\ncortado em peças de pedra, espalhadas pela pedreira, que é preciso achar e montar na cabeça.\n(gerado por tools/build-quarry.ts)', G, 'QUARRY_SEEN');
