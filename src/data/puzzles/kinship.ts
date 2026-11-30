/**
 * O Bosque Outonal — a vida do bosque mostra o caminho. Cada painel é um caminho de luz entre os
 * seus dois poços; quem mostra o caminho são as folhas, os bichos e as árvores, cada um de um jeito.
 * (gerado por tools/build-grove.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  leaves: [
    puzzle('kinship.leaves.1', {
      grid: `
        .  .  .  .
        wa .  .  .
        .  .  .  .
        wa .  .  .
      `,
      target: '1111/1001/0011/1110',
      targetDisplay: 'world',
      difficulty: 2,
      note: 'Num piso de pedra com os dois poços, o vento juntou as folhas vermelhas só nas casas do caminho.',
    }),
    puzzle('kinship.leaves.2', {
      grid: `
        .  .  .  .
        .  .  .  .
        .  .  .  wa
        .  .  wa .
      `,
      target: '0111/1101/1001/1110',
      targetDisplay: 'world',
      difficulty: 2,
      note: 'Num tapete de musgo entre dois tocos, os cogumelos nascem só nas casas do caminho.',
    }),
    puzzle('kinship.leaves.3', {
      grid: `
        .  wa .  .
        .  .  wa .
        .  .  .  .
        .  .  .  .
      `,
      target: '1100/1011/1001/1111',
      targetDisplay: 'world',
      difficulty: 3,
      note: 'Pássaros pousados nos mourões do caminho — e eles voam se você chega perto: olhar de longe.',
    }),
  ],
  brook: [
    puzzle('kinship.brook.1', {
      grid: `
        .  .  .  .  .
        .  .  .  wa .
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11110/10010/11001/01111/00000',
      targetDisplay: 'world',
      difficulty: 4,
      note: 'Pedras para atravessar o riacho: as do caminho são firmes; as outras afundam e te jogam na água.',
    }),
    puzzle('kinship.brook.2', {
      grid: `
        .  .  .  .  .
        .  .  .  .  wa
        .  .  .  .  .
        .  wa .  .  .
        .  .  .  .  .
      `,
      target: '00111/00101/00110/01010/01110',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Uma trilha de formigas, minúsculas, de um formigueiro ao outro pelas lajes — só quem olha para o chão vê.',
    }),
    puzzle('kinship.brook.3', {
      grid: `
        .  .  .  .  wa
        .  .  .  .  .
        .  .  .  wa .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01111/11000/10011/11001/01111',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Num bosque plantado em fileiras, só as árvores do caminho estão soltando folhas — no meio das folhas que caem por todo lado.',
    }),
    puzzle('kinship.brook.4', {
      grid: `
        .  .  .  .  .
        .  wa .  .  .
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '01111/01001/10011/10110/11100',
      targetDisplay: 'world',
      difficulty: 5,
      note: 'Árvores inclinadas: cada uma do caminho se inclina para a próxima. Seguir as inclinações de um poço ao outro.',
    }),
    puzzle('kinship.brook.5', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  wa
      `,
      target: '11100/10100/10110/00011/00001',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'De tempos em tempos, um esquilo corre de uma toca à outra pulando de toco em toco.',
    }),
    puzzle('kinship.brook.6', {
      grid: `
        .  .  wa .  .
        .  .  .  wa .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
      `,
      target: '11100/10011/11001/01011/01110',
      targetDisplay: 'world',
      difficulty: 6,
      note: 'Vaga-lumes piscam, raros, sobre as moitas do caminho.',
    }),
  ],
  oak: [
    puzzle('kinship.oak.1', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '01110/11010/10011/00001/11111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Sapos escondidos na água: de vez em quando um sobe numa folha de lírio do caminho, coaxa e mergulha de novo.',
    }),
    puzzle('kinship.oak.2', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  wa .
      `,
      target: '00111/00101/00101/11101/10011',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'De tempos em tempos, um bando de pássaros cruza o céu em formação: o caminho.',
    }),
    puzzle('kinship.oak.3', {
      grid: `
        .  .  .  .  .
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  .  .  .
      `,
      target: '11110/10011/00001/11101/10111',
      targetDisplay: 'world',
      difficulty: 7,
      note: 'Um cervo roçou a casca só das árvores do caminho, na altura dele.',
    }),
    puzzle('kinship.oak.4', {
      grid: `
        wa .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  wa .  .  .
      `,
      target: '11111/00001/11101/10111/11000',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'Pingos da copa caem só em algumas poças e fazem ondinhas.',
    }),
    puzzle('kinship.oak.5', {
      grid: `
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        .  .  .  .  .
        wa .  wa .  .
      `,
      target: '01110/01011/11001/10011/10110',
      targetDisplay: 'world',
      difficulty: 8,
      note: 'A neblina rasteira é mais rala onde corre água por baixo — o caminho.',
    }),
  ],
  heart: [
    puzzle('kinship.heart.1', {
      grid: `
        .  wa .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '110111/101101/101001/100111/100100/111100',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Coração: pedras no riacho, e formigas atravessando pelas firmes — só até a metade.',
    }),
    puzzle('kinship.heart.2', {
      grid: `
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  wa .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '001000/111000/100111/110101/011001/001111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Coração: o esquilo só corre quando os pássaros estão calmos — e eles só ficam calmos se você está longe.',
    }),
    puzzle('kinship.heart.3', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  wa .
        .  .  .  .  .  wa
        .  .  .  .  .  .
      `,
      target: '111000/101100/100100/110110/011001/001111',
      targetDisplay: 'world',
      difficulty: 9,
      note: 'Coração: os sapos, dentro da neblina — só se vê um de vez em quando, entre a névoa.',
    }),
    puzzle('kinship.heart.4', {
      grid: `
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
      `,
      target: '111100/100110/100011/101101/100101/111101',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: vaga-lumes sobre as poças, e pingos que caem só em algumas.',
    }),
    puzzle('kinship.heart.5', {
      grid: `
        .  .  .  .  .  .
        .  .  wa .  .  .
        .  .  .  .  .  .
        .  .  .  .  .  wa
        .  .  .  .  .  .
        .  .  .  .  .  .
      `,
      target: '111000/101000/100111/100101/101100/111000',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'Coração: o bando mostra a primeira metade; as árvores inclinadas, a partir do outro poço, a outra.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const GROVE_SEEN: Record<string, string> = {};
