/**
 * The Citadel's stations — every language at once. Each panel puts two of the island's ways
 * together (three or four in the crown), each one showing only a part of the drawing (sand, heaped
 * leaves, flooded paddies, rubble in the sockets, urns on the parterre, mist before the lens's wall,
 * folds in the cloth, cracks in the ice); only together do they leave one answer. Where the Resonant
 * Hollow's crystals stand, the cave answers what is still missing.
 *
 * The ways are drawn by the islands' own stations, sharing one panel (desert.ts SHARE).
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { M, mat } from '../materials';
import { type V2, lonePanel, SHARE, pergolaStation } from './desert';
import { leavesStation } from './grove';
import { fieldStation } from './terraces';
import { socketStation } from './quarry';
import { drawFlowers } from './garden';
import { flashWall, trailRotor, type Lens } from './cliffs';
import { clothLine, scatterCards } from './vale';
import { iceBlock } from './lake';
import { echoStation } from './hollow';

export type Way = 'sun' | 'leaves' | 'paddies' | 'sockets' | 'parterre' | 'lens' | 'cloth' | 'ice' | 'cards' | 'trail' | 'echo';
export interface CitadelLayout { ways: Way[]; masks: string[]; echo: boolean; parterre?: string; layers?: string[] }

/** how many spots each way takes (the parterre has two copies) */
export const spotsFor = (l: CitadelLayout) => l.ways.reduce((n, w) => n + (w === 'parterre' ? 2 : 1), 0) + (l.echo ? 1 : 0);

const NORTH: V2 = { x: 0, z: -1 }, SOUTH: V2 = { x: 0, z: 1 };

/**
 * One Citadel panel at P (facing `face`), its ways drawn at the given spots (in order: each way, two for
 * the parterre, then the cave's crystals). Floor drawings lie with row 0 to the north; upright ones
 * face south (the lens's walls face the lens).
 */
export function citadelStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, spots: V2[], l: CitadelLayout, lens: Lens): Panel {
  // the panel first; then every way draws into it
  const panel = lonePanel(a, def, group, P, face);
  // a pennant of the panel's own colour by it and by each of its ways: what belongs together
  const hue = (def.id.split('').reduce((x, c) => x * 31 + c.charCodeAt(0), 7) % 360) / 360;
  const cloth = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(hue, 0.75, 0.55), roughness: 0.8, side: THREE.DoubleSide });
  const pennant = (q: V2) => {
    const y = a.y(q.x, q.z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.9, 6), M.iron());
    post.position.set(q.x, y + 0.95, q.z);
    const flag = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.55, -0.16, 0), new THREE.Vector3(0, -0.34, 0)]), cloth);
    flag.geometry.computeVertexNormals();
    flag.position.set(q.x, y + 1.85, q.z);
    a.dynamic.add(post, flag);
    a.onUpdate((dt, t) => (flag.rotation.y = 0.6 * Math.sin(t * 1.7 + q.x)));
  };
  pennant({ x: P.x + 0.9, z: P.z });
  for (const q of spots) pennant({ x: q.x + 2.4, z: q.z + 2.4 });
  SHARE.panel = panel;
  const stone = mat('citSlateD', { color: '#43464d', roughness: 0.85, detail: 0.25, scale: 1.1, pattern: 'blocks' });
  const slab = mat('citFlag', { color: '#77727a', roughness: 0.8, detail: 0.2, scale: 1.4 });
  let k = 0;
  try {
    l.ways.forEach((way, j) => {
      const mask = l.masks[j];
      const at = spots[k++];
      // (the pergola stands north of the spot one looks from)
      const near = { x: at.x, z: at.z + 1.6 + (def.h * 0.62) / 2 };
      if (way === 'sun') pergolaStation(a, def, group, near, NORTH, mat('citSand', { color: '#c9a877', roughness: 0.95, detail: 0.3, scale: 1.3 }), M.sandSmooth(), { sand: mask, cs: 0.62, height: 2.6, y: a.y(at.x, at.z) });
      else if (way === 'leaves') leavesStation(a, def, group, P, face, at, NORTH, stone, slab, { seen: mask, cs: 0.62 });
      else if (way === 'paddies') fieldStation(a, def, group, P, face, at, NORTH, { show: 'harvest', seen: mask, cs: 0.62 });
      else if (way === 'sockets') socketStation(a, def, group, P, face, at, SOUTH, { seen: mask, cs: 0.55 });
      else if (way === 'parterre') {
        const [A, B] = (l.parterre ?? ';').split(';');
        drawFlowers(a, A, at, NORTH, 'same', 0.62, 5);
        drawFlowers(a, B, spots[k++], NORTH, 'same', 0.62, 9);
      } else if (way === 'lens') flashWall(a, def, lens, at, { seen: mask, cs: 0.55 });
      else if (way === 'cloth') clothLine(a, def, at, SOUTH, { front: Array.from({ length: def.h }, () => '0'.repeat(def.w)).join('/'), seen: mask, cs: 0.4 });
      else if (way === 'ice') iceBlock(a, def, at, NORTH, { layers: l.layers ?? [], seen: mask, cs: 0.4 });
      else if (way === 'cards' || way === 'trail') {
        const rows = mask.split('/');
        const hidden = rows.map((r, ri) => (r.includes('?') ? ri : -1)).filter((ri) => ri >= 0);
        if (way === 'trail') trailRotor(a, def, at, { x: P.x - at.x, z: P.z - at.z }, { hideRows: hidden, y: a.y(at.x, at.z) + 1.0, R: 1.3 });
        else {
          // the cards of the rows that are left, lying about the spot (the others are lost)
          const spotsR = rows.map((_, ri) => (hidden.includes(ri) ? null : { x: at.x + Math.cos(ri * 2.4) * (0.6 + (ri % 3) * 0.7), z: at.z + Math.sin(ri * 2.4) * (0.6 + (ri % 3) * 0.7) }));
          scatterCards(a, def, spotsR, rows.map((_, ri) => (ri % 3 === 1 ? 'F' : 'R')).join(''), 0.24);
        }
      }
    });
    if (l.echo) echoStation(a, def, group, P, face, { show: 'cells', at: spots[k++], far: NORTH, cs: 0.55 });
  } finally {
    SHARE.panel = null;
  }
  void THREE;
  return panel;
}

/**
 * Lays the Citadel's panels out (gate → court → halls in the courtyard and the two halls; the crown's
 * panels on the keep, their ways scattered round the ring outside the walls). C: the centre, Y: the
 * courtyard's floor, kz: the keep's z, crownY: its roof.
 */
export function placeCitadel(a: AreaCtx, C: V2, Y: number, kz: number, crownY: number, lens: Lens, layoutOf: (id: string) => CitadelLayout): Panel[][] {
  const inner: V2[] = [], halls: V2[] = [], outer: V2[] = [];
  for (let x = -30; x <= 30; x += 6) for (let z = -30; z <= 33; z += 6) {
    if (Math.hypot(x, z) > 32.5) continue;
    if (Math.hypot(x, z - 6) < 10) continue; // the basin
    if (z < -6 && Math.abs(x) < 15.5) continue; // the keep and its stairs
    if (Math.abs(x) > 13.5 && Math.abs(x) < 30 && z > -22 && z < 14) continue; // the halls (their own spots)
    if (Math.abs(x) < 3.5 && z > 10) continue; // the way in from the gate
    inner.push({ x: C.x + x, z: C.z + z });
  }
  for (const sx of [-22, 22]) for (const z of [-15.5, -9.3, -3.1, 3.1, 9.3]) halls.push({ x: C.x + sx, z: C.z + z });
  const hallSet = new Set(halls);
  for (let k = 0; k < 44; k++) {
    const th = (k / 44) * Math.PI * 2;
    const x = Math.cos(th) * 47, z = Math.sin(th) * 47;
    if (z > 0 && Math.abs(x) < 8) continue; // where the bridge lands
    if (z < -40 && Math.abs(x) < 7) continue; // the lens's tower
    outer.push({ x: C.x + x, z: C.z + z });
  }
  /** n spots from the pool, the nearest to `from` (taken out of it) */
  const take = (pools: V2[][], from: V2, n: number): V2[] => {
    const out: V2[] = [];
    let cur = from;
    for (let k = 0; k < n; k++) {
      // (from the first pool that still has room)
      const pool = pools.find((p) => p.length);
      if (!pool) throw new Error('the Citadel is full');
      let best = 0;
      pool.forEach((q, j) => { if (Math.hypot(q.x - cur.x, q.z - cur.z) < Math.hypot(pool[best].x - cur.x, pool[best].z - cur.z)) best = j; });
      out.push(pool.splice(best, 1)[0]);
      cur = out[out.length - 1];
    }
    return out;
  };
  const S: V2 = { x: 0, z: 1 };
  const out: Panel[][] = [];
  const ground = (defs: PuzzleDef[], key: string, pool: V2[][], anchors: V2[]) => defs.map((d, i) => {
    const l = layoutOf(d.id);
    const spots = take(pool, anchors[i % anchors.length], spotsFor(l) + 1);
    // the first spot holds the panel; the others its ways — the sun never under a hall's roof
    const ways = l.ways.flatMap((w) => (w === 'parterre' ? [w, w] : [w])).concat(l.echo ? ['echo' as Way] : []);
    const inHall = (q: V2) => hallSet.has(q);
    ways.forEach((w, j) => {
      if (w !== 'sun' || !inHall(spots[j + 1])) return;
      const k = [0, ...ways.map((_, x) => x + 1)].find((x) => x !== j + 1 && !inHall(spots[x]));
      if (k !== undefined) [spots[j + 1], spots[k]] = [spots[k], spots[j + 1]];
    });
    return citadelStation(a, d, key, spots[0], S, spots.slice(1), l, lens);
  });
  out.push(ground(a.group('gate'), 'gate', [inner, outer], [{ x: C.x - 14, z: C.z + 26 }, { x: C.x + 14, z: C.z + 26 }, { x: C.x - 22, z: C.z + 18 }, { x: C.x + 22, z: C.z + 18 }]));
  out.push(ground(a.group('court'), 'court', [inner, outer], [{ x: C.x - 10, z: C.z + 2 }, { x: C.x + 10, z: C.z + 2 }, { x: C.x - 8, z: C.z + 20 }, { x: C.x + 8, z: C.z + 20 }, { x: C.x - 22, z: C.z - 26 }, { x: C.x + 22, z: C.z - 26 }]));
  out.push(ground(a.group('halls'), 'halls', [halls, inner, outer], [{ x: C.x - 22, z: C.z - 15 }, { x: C.x + 22, z: C.z - 15 }, { x: C.x - 22, z: C.z + 3 }, { x: C.x + 22, z: C.z + 3 }, { x: C.x - 22, z: C.z + 9 }, { x: C.x + 22, z: C.z + 9 }]));
  // the crown: panels on the keep, their ways far round the walls
  const roof = [{ x: C.x - 8, z: kz + 5 }, { x: C.x + 8, z: kz + 5 }, { x: C.x - 9, z: kz - 5 }, { x: C.x + 9, z: kz - 5 }];
  const quarters = [{ x: C.x - 47, z: C.z }, { x: C.x + 47, z: C.z }, { x: C.x - 30, z: C.z - 36 }, { x: C.x + 30, z: C.z + 36 }];
  out.push(a.group('crown').map((d, i) => {
    const l = layoutOf(d.id);
    return citadelStation(a, d, 'crown', roof[i], S, take([outer], quarters[i], spotsFor(l)), l, lens);
  }));
  void Y; void crownY;
  return out;
}
