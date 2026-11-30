/**
 * Area catalogue: the contract between puzzle content (src/data/puzzles/*) and the world
 * builders (src/world/areas/*). Group sizes here are authoritative — every puzzle file must
 * provide exactly `count` puzzles per group, in teaching order.
 */

export type AreaId =
  | 'prologue'
  | 'hub'
  | 'kinship'
  | 'measure'
  | 'mold'
  | 'contour'
  | 'mosaic'
  | 'beacon'
  | 'weave'
  | 'twins'
  | 'citadel'
  | 'echo'
  | 'spire';

export interface GroupSpec {
  key: string;
  count: number;
  /** what this group is for (design intent) */
  role: string;
}

export interface AreaSpec {
  id: AreaId;
  /** area number shown to the player (1..11); 0 = prologue/hub */
  number: number;
  name: { pt: string; en: string };
  /** name of the language (rule) taught here */
  rule?: { pt: string; en: string };
  /** glyph kind taught (for icons) */
  glyph?: 'gem' | 'measure' | 'mold' | 'contour' | 'mosaic' | 'beacon' | 'weave' | 'twin' | 'echo' | 'mix';
  /** lit-tile colour and accent colour */
  lit: string;
  accent: string;
  /** world anchor (x, z) in metres; north is -z */
  anchor: [number, number];
  groups: GroupSpec[];
  /** has a totem that lights when every panel of the area is solved */
  totem: boolean;
}

/** Teaching areas: 7 teaching panels, then 38 ever-harder panels of the same language, organised
 *  in sequences of 4 (each sequence explores one insight from simple to genuinely hard). */
const OPEN_GROUPS = (intro: string, practice: string, trial: string, heart: string, introCount = 20): GroupSpec[] => [
  { key: 'intro', count: introCount, role: intro },
  { key: 'practice', count: 12, role: practice + ' (3 insight sequences of 4)' },
  { key: 'trial', count: 12, role: trial + ' (3 harder insight sequences of 4)' },
  { key: 'mastery', count: 8, role: 'two sequences combining the insights' },
  { key: 'heart', count: 6, role: heart + ' — showpieces' },
];

export const AREAS: AreaSpec[] = [
  {
    id: 'prologue', number: 0, name: { pt: 'O Despertar', en: 'The Awakening' },
    lit: '#ffd29a', accent: '#f2b766', anchor: [0, 300], totem: false,
    groups: [
      { key: 'cave', count: 5, role: 'interface: press, light, seal, rivets, holes; copy the plate; read the light from the window' },
      { key: 'shore', count: 1, role: 'read a pattern from the world (standing stones on the beach)' },
      { key: 'gate', count: 2, role: 'first taste of borders/regions; opens the way to the island' },
    ],
  },
  {
    id: 'hub', number: 0, name: { pt: 'O Pátio das Nove Luzes', en: 'Court of Nine Lights' },
    lit: '#ffe2a8', accent: '#f0c674', anchor: [0, 0], totem: false, groups: [],
  },
  {
    id: 'kinship', number: 1, name: { pt: 'O Bosque Outonal', en: 'The Autumn Grove' },
    rule: { pt: 'A vida do bosque', en: 'The grove\'s life' }, glyph: 'gem',
    lit: '#ffa94d', accent: '#e0622f', anchor: [-190, -110], totem: true,
    groups: [
      { key: 'leaves', count: 3, role: 'shown openly: red leaves on the path\'s flagstones; mushrooms on the path\'s moss; birds on the path\'s posts (they fly off if you come close)' },
      { key: 'brook', count: 6, role: 'hidden, each its own way: stepping stones that sink; a trail of tiny ants; the trees that shed leaves; trees leaning to the next; a squirrel\'s run; fireflies' },
      { key: 'oak', count: 5, role: 'frogs only heard; a flock in formation; bark rubbed by a deer; drips into puddles; thinner fog' },
      { key: 'heart', count: 5, role: 'two at once: ants over half the firm stones; a squirrel that runs only if the birds are calm; frogs in fog; puddles with both drops and fireflies; the flock and the leaning trees, half each' },
    ],
  },
  {
    id: 'measure', number: 2, name: { pt: 'Os Terraços', en: 'The Terraces' },
    rule: { pt: 'A medida', en: 'The measure' }, glyph: 'measure',
    lit: '#c8ec6e', accent: '#7fb33a', anchor: [190, -110], totem: true,
    groups: [
      { key: 'paddies', count: 3, role: 'shown openly: the harvested path; sheaves counting each row (half the field flooded); water at the wells\' mark' },
      { key: 'low', count: 6, role: 'only measures: rows and columns; levels two fingers apart; the bamboo aqueduct\'s runs; seedlings counting neighbours; rice growing step by step; flood marks with part flooded' },
      { key: 'high', count: 5, role: 'the stair\'s flights; neighbours with part flooded; rows and runs; growth with near heights; columns and the stair' },
      { key: 'heart', count: 5, role: 'two or three measures that only decide together, much of the field flooded' },
    ],
  },
  {
    id: 'mold', number: 3, name: { pt: 'A Pedreira', en: 'The Quarry' },
    rule: { pt: 'As peças', en: 'The pieces' }, glyph: 'mold',
    lit: '#f5ecd7', accent: '#c9a46b', anchor: [75, -207], totem: true,
    groups: [
      { key: 'face', count: 3, role: 'shown openly: the sockets the blocks left in the face; pieces lying by an empty tray; the mine cart\'s rails and switches' },
      { key: 'floor', count: 6, role: 'find the pieces: scattered; giant among the quarry\'s blocks; rails with dead ends; flush in a floor; leaning against a face; hanging from a crane' },
      { key: 'pit', count: 5, role: 'under the pit\'s water; one missing; a big rail net; giant and one missing; hanging over a pit' },
      { key: 'heart', count: 5, role: 'far apart and one missing; some sunk, some hanging; the biggest rails; giant and flush; all over the quarry and one missing' },
    ],
  },
  {
    id: 'contour', number: 4, name: { pt: 'O Jardim de Sebes', en: 'The Hedge Garden' },
    rule: { pt: 'Ler o jardim', en: 'Reading the garden' }, glyph: 'contour',
    lit: '#56e3a4', accent: '#2f9d6b', anchor: [-141, 169], totem: true,
    groups: [
      { key: 'beds', count: 3, role: 'shown openly: a low hedge from fountain to fountain; every bed with its piece of hedge (one whole hedge joins them); two flower parterres, mirrored, differing on the path' },
      { key: 'parterre', count: 6, role: 'hedge beds grown over (deduce); pieces raked in a dry garden; twin parterres a quarter turned, far apart; a knot garden; twins with urns; a bigger hedge bed with dead ends' },
      { key: 'mirante', count: 5, role: 'read from the raised walk: a tall knot; a parterre walled in hedge and its far mirrored twin; a dry garden with rocks; a tall knot with box balls; twins upside down with urns' },
      { key: 'heart', count: 5, role: 'two at once: twin hedge beds each grown over somewhere else; a knot raked in gravel; big turned twins far apart with urns; the biggest knot under box balls; twin hedge beds, one walled in (seen from the raised walk)' },
    ],
  },
  {
    id: 'mosaic', number: 5, name: { pt: 'O Templo das Areias', en: 'The Sand Temple' },
    rule: { pt: 'O caminho do sol', en: 'The sun\'s path' }, glyph: 'mosaic',
    lit: '#4fd8e0', accent: '#d9a441', anchor: [141, 169], totem: true,
    groups: [
      { key: 'gate', count: 3, role: 'the sun on the panel through a pierced canopy: all of it, part (a palm frond), none (a cloth: read the holes from below)' },
      { key: 'light', count: 6, role: 'pergolas, the sun on a floor (shown; a stele shades part, carved on its back); then hidden, each its own way: the cable route, hollow slabs (listen), loose cloth strips (what moves), tracks with a drift (deduce)' },
      { key: 'court', count: 7, role: 'each found its own way: a reflection completes a half; a red glass decodes a scribbled wall; a lamp throws a lump\'s shadow; water in channels; two pierced walls line up from one spot; stumps and blocks line up from one spot; a maze' },
      { key: 'heart', count: 5, role: 'two ways at once: pierced walls lining up only in a reflection; a maze with loops whose right way sounds hollow; blocks lining up from the top of the stairs; dry channels (follow the gates); mica and mirage, half each' },
    ],
  },
  {
    id: 'beacon', number: 6, name: { pt: 'Os Penhascos dos Faróis', en: 'The Lighthouse Cliffs' },
    rule: { pt: 'O tempo e a luz', en: 'Time and the turning light' }, glyph: 'beacon',
    lit: '#ffd66b', accent: '#f0f0f0', anchor: [286, 50], totem: true,
    groups: [
      { key: 'keeper', count: 3, role: 'shown openly: a lamp flashing a colour a step (a compass rose of the colours); the tide pool at high water; the lens throwing the drawing on a wall' },
      { key: 'cliff', count: 6, role: 'a lamp with no rose; the big wave over rocks under the sea; a turning bar of lamps drawing with its trail; a lamp flashing a stretch at a time; surf over some rocks of a tide pool; the lens on two walls' },
      { key: 'sea', count: 5, role: 'a beam pointing each way; a lamp with a broken colour; the big wave and mist; two bars of lamps; stretches and a broken colour' },
      { key: 'heart', count: 5, role: 'two at once: the beam pointing stretches; tide and the big wave; the lens and the bar of lamps; stretches with a broken colour; mist on the wall and the beam' },
    ],
  },
  {
    id: 'weave', number: 7, name: { pt: 'O Vale dos Moinhos', en: 'The Windmill Vale' },
    rule: { pt: 'O vento e o tear', en: 'The wind and the loom' }, glyph: 'weave',
    lit: '#b993ff', accent: '#e7c35a', anchor: [-75, -207], totem: true,
    groups: [
      { key: 'workshop', count: 3, role: 'shown openly: punched cards hung in order; a cloth whose path shows on the back, mirrored; gears turning in the wind' },
      { key: 'vale', count: 6, role: 'gears standing still (planes and double gears); a loom feeding its cards one at a time; a cloth whose front lies; gears turning with loose ones too; cards blown about the vale (some face down); a missing card' },
      { key: 'mill', count: 5, role: 'the great mill: a long gear train; cards everywhere, half face down; a folded cloth; two looms; gears taken out' },
      { key: 'heart', count: 5, role: 'two at once: cards all over the vale, two missing; the biggest gear train; the biggest lying cloth; a loom and gears; a covered cloth and gears' },
    ],
  },
  {
    id: 'twins', number: 8, name: { pt: 'O Lago Espelhado', en: 'The Mirror Lake' },
    rule: { pt: 'A água parada', en: 'The still water' }, glyph: 'twin',
    lit: '#ffa8d4', accent: '#e34f6e', anchor: [-217, 38], totem: true,
    groups: [
      { key: 'pier', count: 3, role: 'shown openly: the bottom seen from a pier over it; the twin fishermen\'s two nets torn by the great fish; a block of ice with bubbles in two layers' },
      { key: 'shore', count: 6, role: 'the bottom from a lookout; three layers of bubbles; mended nets; the bottom under mud; cracked ice with lying layers; nets on far shores' },
      { key: 'ice', count: 5, role: 'the bottom from the island\'s tower with mud; four layers; worn and mended nets; the biggest cracked block; the bottom nearly all in mud' },
      { key: 'heart', count: 5, role: 'two at once: the bottom under mud and the nets; five layers and cracks; the most mended nets on opposite shores; the whole bottom in mud; a huge block' },
    ],
  },
  {
    id: 'citadel', number: 9, name: { pt: 'A Cidadela', en: 'The Citadel' },
    rule: { pt: 'Todas as linguagens', en: 'Every language' }, glyph: 'mix',
    lit: '#e8a560', accent: '#9c6b3c', anchor: [0, -440], totem: true,
    groups: [
      { key: 'gate', count: 4, role: 'two of the island\'s ways per panel, each showing a part (sand, heaped leaves, flooded paddies, rubble, urns, mist, folds, cracks): only together they decide' },
      { key: 'court', count: 6, role: 'two ways; or one way and the Resonant Hollow\'s crystals answering the rest' },
      { key: 'halls', count: 6, role: 'two ways (or one and the crystals), 7x7, in the two halls' },
      { key: 'crown', count: 4, role: 'three or four ways (and the crystals), their parts scattered round the walls; the panels on the keep' },
    ],
  },
  {
    id: 'echo', number: 10, name: { pt: 'A Caverna Ressonante', en: 'The Resonant Hollow' },
    rule: { pt: 'A caverna responde', en: 'The cave answers' }, glyph: 'echo',
    lit: '#63f0ff', accent: '#8a6bff', anchor: [0, -60], totem: true,
    groups: [
      { key: 'echoes', count: 3, role: 'shown openly: a wrong path sent is echoed cell by cell (right in blue, wrong in red); only counted (rings of a pillar); echoed mirrored on the far wall' },
      { key: 'gallery', count: 6, role: 'the echo far off in another gallery; counted only; far and mirrored; counted late; only where the path turns; the wrong ones counted' },
      { key: 'deep', count: 5, role: 'far, mirrored and late; counted 6x6; turns 6x6; wrong ones 6x6; half the crystals broken' },
      { key: 'heart', count: 5, role: 'on the island: counted 7x7; turns and mirrored; wrong ones, late; counted far and late; half broken and a count of the whole' },
    ],
  },
  {
    id: 'spire', number: 11, name: { pt: 'A Torre do Céu', en: 'The Sky Spire' },
    rule: { pt: 'Tudo', en: 'Everything' }, glyph: 'mix',
    lit: '#e8f0ff', accent: '#ffd88a', anchor: [0, -95], totem: false,
    groups: [
      { key: 'ascent', count: 4, role: 'three of the island\'s ways per panel (cards and the lamps\' trail too), each showing a part; no two decide, only the three' },
      { key: 'heights', count: 4, role: 'three or four ways on 8x8 grids (and the crystals)' },
      { key: 'sky', count: 3, role: 'four ways each (and the crystals)' },
      { key: 'apex', count: 2, role: 'five and six ways: everything at once' },
    ],
  },
];

export const AREA_BY_ID: Record<AreaId, AreaSpec> = Object.fromEntries(AREAS.map((a) => [a.id, a])) as Record<AreaId, AreaSpec>;

/** The eight open teaching areas (their totems count towards opening the Hollow). */
export const TEACHING_AREAS: AreaId[] = ['kinship', 'measure', 'mold', 'contour', 'mosaic', 'beacon', 'weave', 'twins'];
export const TOTEMS_TO_OPEN_ECHO = 7;

/** Environmental secrets (optional "world tesserae" built from objects of the landscape):
 *  how many each place hides (group key 'secret'). */
export const SECRET_COUNTS: Partial<Record<AreaId, number>> = {
  prologue: 1, hub: 1, kinship: 2, measure: 2, mold: 2, contour: 2, mosaic: 2, beacon: 2, weave: 2, twins: 2, citadel: 2, echo: 1, spire: 1,
};
export const SECRET_AREAS: AreaId[] = Object.keys(SECRET_COUNTS) as AreaId[];
export const SECRET_TOTAL = Object.values(SECRET_COUNTS).reduce((s, n) => s + (n ?? 0), 0);

/** The Hidden Vault opens when every world secret is solved. It holds one puzzle:
 *  'hub.vault' (group key 'vault' in the hub's puzzle set) — the hardest puzzle of the island. */
export const VAULT_PUZZLE_ID = 'hub.vault';

export function puzzleCount(id: AreaId): number {
  return AREA_BY_ID[id].groups.reduce((s, g) => s + g.count, 0);
}
