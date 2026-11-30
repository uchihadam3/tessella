/**
 * Writes src/data/puzzles/kinship.ts — the Autumn Grove: "the life of the grove shows the way".
 * Every panel is a path between its two wells; what changes is who in the grove shows it, and how
 * (see src/world/areas/grove.ts and docs/REWORK.md).
 *   npx tsx tools/build-grove.ts
 */
import { writeArea, type Spec } from './paths-lib';

const G: Record<string, Spec[]> = {
  // shown openly: this is how the grove speaks
  leaves: [
    { path: '1111/W001/0011/W110', difficulty: 2, floor: true, note: 'Num piso de pedra com os dois poços, o vento juntou as folhas vermelhas só nas casas do caminho.' },
    { path: '0111/1101/100W/11W0', difficulty: 2, floor: true, note: 'Num tapete de musgo entre dois tocos, os cogumelos nascem só nas casas do caminho.' },
    { path: '1W00/10W1/1001/1111', difficulty: 3, floor: true, note: 'Pássaros pousados nos mourões do caminho — e eles voam se você chega perto: olhar de longe.' },
  ],
  // hidden: each one its own way
  brook: [
    { path: '11110/100W0/1100W/01111/00000', difficulty: 4, floor: true, note: 'Pedras para atravessar o riacho: as do caminho são firmes; as outras afundam e te jogam na água.' },
    { path: '00111/0010W/00110/0W010/01110', difficulty: 5, floor: true, note: 'Uma trilha de formigas, minúsculas, de um formigueiro ao outro pelas lajes — só quem olha para o chão vê.' },
    { path: '0111W/11000/100W1/11001/01111', difficulty: 5, floor: true, note: 'Num bosque plantado em fileiras, só as árvores do caminho estão soltando folhas — no meio das folhas que caem por todo lado.' },
    { path: '01111/0W001/W0011/10110/11100', difficulty: 5, floor: true, note: 'Árvores inclinadas: cada uma do caminho se inclina para a próxima. Seguir as inclinações de um poço ao outro.' },
    { path: '11100/10100/W0110/00011/0000W', difficulty: 6, floor: true, note: 'De tempos em tempos, um esquilo corre de uma toca à outra pulando de toco em toco.' },
    { path: '11W00/100W1/11001/01011/01110', difficulty: 6, floor: true, note: 'Vaga-lumes piscam, raros, sobre as moitas do caminho.' },
  ],
  oak: [
    { path: '01110/11010/W0011/00001/W1111', difficulty: 7, floor: true, note: 'Sapos escondidos na água: de vez em quando um sobe numa folha de lírio do caminho, coaxa e mergulha de novo.' },
    { path: '00111/00101/00101/11101/W00W1', difficulty: 7, floor: true, note: 'De tempos em tempos, um bando de pássaros cruza o céu em formação: o caminho.' },
    { path: '11110/W0011/00001/11101/W0111', difficulty: 7, floor: true, note: 'Um cervo roçou a casca só das árvores do caminho, na altura dele.' },
    { path: 'W1111/00001/11101/10111/1W000', difficulty: 8, floor: true, note: 'Pingos da copa caem só em algumas poças e fazem ondinhas.' },
    { path: '01110/01011/11001/10011/W0W10', difficulty: 8, floor: true, note: 'A neblina rasteira é mais rala onde corre água por baixo — o caminho.' },
  ],
  heart: [
    { path: '1W0111/101101/10W001/100111/100100/111100', difficulty: 9, floor: true, note: 'Coração: pedras no riacho, e formigas atravessando pelas firmes — só até a metade.' },
    { path: '00W000/111000/100111/110W01/011001/001111', difficulty: 9, floor: true, note: 'Coração: o esquilo só corre quando os pássaros estão calmos — e eles só ficam calmos se você está longe.' },
    { path: '111000/101100/100100/1101W0/01100W/001111', difficulty: 9, floor: true, note: 'Coração: os sapos, dentro da neblina — só se vê um de vez em quando, entre a névoa.' },
    { path: '111100/100110/100011/10W101/100101/11110W', difficulty: 10, floor: true, note: 'Coração: vaga-lumes sobre as poças, e pingos que caem só em algumas.' },
    { path: '111000/10W000/100111/10010W/101100/111000', difficulty: 10, floor: true, note: 'Coração: o bando mostra a primeira metade; as árvores inclinadas, a partir do outro poço, a outra.' },
  ],
};

writeArea('kinship', 'O Bosque Outonal — a vida do bosque mostra o caminho. Cada painel é um caminho de luz entre os\nseus dois poços; quem mostra o caminho são as folhas, os bichos e as árvores, cada um de um jeito.\n(gerado por tools/build-grove.ts)', G, 'GROVE_SEEN');
