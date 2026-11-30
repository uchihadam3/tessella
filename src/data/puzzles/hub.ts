/**
 * O Pátio das Nove Luzes — o Cofre Escondido, aberto pelas constelações. (gerado por tools/build-vault.ts)
 */
import { puzzle } from '../../puzzle/board';
import type { AreaPuzzles } from './types';

const P: AreaPuzzles = {
  vault: [
    puzzle('hub.vault', {
      grid: `
        .  .  .  wa .  .  .  .  .
        .  .  .  .  .  .  .  .  .
        .  .  .  .  .  .  .  .  .
        .  .  .  .  .  .  .  .  .
        .  .  .  .  .  .  .  .  .
        .  .  .  .  .  .  .  .  .
        wa .  .  .  .  .  .  .  .
        .  .  .  .  .  .  .  .  .
        .  .  .  .  .  .  .  .  .
      `,
      target: '111101111/100011001/100010001/110010001/011010011/001110110/100001100/100111000/111100000',
      targetDisplay: 'world',
      difficulty: 10,
      note: 'O Cofre Escondido: o mapa de estrelas do teto mostra parte do caminho (estrela onde ele passa, um anel apagado onde não, nuvem onde não se sabe); os cristais da caverna contam o resto.',
    }),
  ],
  secret: [],
};

export default P;

/** What each panel lets you see (for the world builder): '.' visible, '?' hidden. */
export const VAULT_SEEN: Record<string, string> = {
  "hub.vault": "?...?..??/...?..??./??......./..???.???/?.....?.?/?..????.?/..???.?.?/?...???.?/????....."
};
