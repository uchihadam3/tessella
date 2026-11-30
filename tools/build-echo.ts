/**
 * Writes src/data/puzzles/echo.ts — the Resonant Hollow: "the cave answers". Nothing here shows the
 * path: send a drawing (a real path from well to well) and the cave echoes it back — which of its cells
 * ring true, or only how many, or only where it turned, late, mirrored, far away. The panels are the
 * paths; how each one answers is in the world (src/world/areas/hollow.ts).
 *   npx tsx tools/build-echo.ts
 */
import { writeArea, type Spec } from './paths-lib';

const G: Record<string, Spec[]> = {
  echoes: [
    { path: '1110/101W/1100/011W', difficulty: 4, note: 'Mande um caminho errado: os cristais ecoam cada casa dele — azul onde acertou, vermelho onde errou.' },
    { path: '0111/1101/W011/0W10', difficulty: 5, note: 'Este eco só conta: quantos anéis da coluna acendem é quantas casas do seu caminho estavam certas.' },
    { path: '1111/1001/1W01/00W1', difficulty: 5, note: 'O eco bate na parede e volta: os cristais da parede em frente mostram o seu caminho espelhado.' },
  ],
  gallery: [
    { path: '01110/01011/11001/100W1/11W00', difficulty: 6, note: 'O eco responde longe, noutra galeria da caverna.' },
    { path: '00111/11101/10001/110W1/01W00', difficulty: 7, note: 'Só a contagem, numa grade maior.' },
    { path: '0W100/W0110/11011/01101/00111', difficulty: 7, note: 'Longe e espelhado.' },
    { path: '00W11/1W001/10001/11101/00111', difficulty: 7, note: 'A contagem chega atrasada: é preciso esperar o eco.' },
    { path: '01110/11011/10001/1W001/00W11', difficulty: 8, note: 'O eco só soa onde o seu caminho vira.' },
    { path: '11100/101W0/1000W/10001/11111', difficulty: 8, note: 'Este conta os erros, não os acertos.' },
  ],
  deep: [
    { path: '011111/110001/W00001/011101/010101/0W0111', difficulty: 8, note: 'Longe, espelhado e atrasado.' },
    { path: '011111/110001/100011/100W10/11100W/001111', difficulty: 9, note: 'Só a contagem, seis por seis.' },
    { path: '0W0111/011101/000011/11W010/100110/111100', difficulty: 9, note: 'Só onde vira, seis por seis.' },
    { path: 'W00111/111101/000001/011101/W10101/000111', difficulty: 9, note: 'Conta os erros, seis por seis.' },
    { path: '11101W/W01010/011010/110010/100010/111110', difficulty: 9, note: 'Metade dos cristais quebrou: o eco só se vê de um lado.' },
  ],
  heart: [
    { path: '1111100/W000110/0111010/010W010/1100011/1011101/1110111', difficulty: 10, note: 'Coração: só a contagem, sete por sete.' },
    { path: '111111W/1000000/1110111/0011101/1W00011/1011110/1110000', difficulty: 10, note: 'Coração: só onde vira, e espelhado.' },
    { path: '0011111/W010001/1110W01/0001101/1111001/1000111/1111100', difficulty: 10, note: 'Coração: conta os erros, atrasado.' },
    { path: '1W01111/10W1001/1000111/1100100/0110111/0010001/0011111', difficulty: 10, note: 'Coração: a contagem, longe e atrasada.' },
    { path: '1110111/1010W01/W011011/0001010/1111011/1000001/1111111', difficulty: 10, note: 'Coração: metade dos cristais quebrados, e a contagem da grade inteira.' },
  ],
};
writeArea('echo', 'A Caverna Ressonante — a caverna responde. Cada painel é um caminho de luz entre os seus dois poços; nada\no mostra: mande um caminho e a caverna ecoa — quais casas acertaram, ou só quantas, ou só onde virou.\n(gerado por tools/build-echo.ts)', G, 'ECHO_SEEN');
