/**
 * The Resonant Hollow's stations — "the cave answers". Nothing in the cave shows the path. Send a
 * drawing that is a real path from well to well (and wrong): the cave echoes it back.
 *
 *   cells   a bed of crystals (one a cell) rings along your path, cell after cell: blue where it is
 *           right, red where it is wrong
 *   turns   the same, but only the cells where your path turns ring
 *   half    the same, but half the crystals are broken: no echo on that side
 *   count   a pillar of crystal rings: as many light as your path's cells that are right
 *   misses  the same, counting the wrong ones
 * `mirror`: the bed is on the far wall, the echo come back mirrored; `delay`: the echo comes late.
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import { G, mtx, floorSlab } from '../arch';
import { mat } from '../materials';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { check } from '../../puzzle/rules';
import { type V2, frame, unit, lonePanel, cellsOf } from './desert';
import { audio } from '../../audio';

export type EchoShow = 'cells' | 'turns' | 'half' | 'count' | 'misses';
export interface EchoOpts {
  show: EchoShow;
  /** where the bed of crystals (or the pillar) stands, and which way its row 0 lies */
  at: V2;
  far: V2;
  y?: number;
  cs?: number;
  mirror?: boolean;
  delay?: number;
  /** a counting pillar too (with 'half') */
  pillar?: V2;
}

const RIGHT = new THREE.Color('#5fe8ff'), WRONG = new THREE.Color('#ff4a5c'), DARK = new THREE.Color('#000000');

/** the cells of a drawing in order from a well, if it is a single path from well to well */
function drawnPath(def: PuzzleDef, state: Uint8Array): number[] | null {
  // (the drawing must keep the path's rules; only the answer may be wrong)
  const bare = { ...def, target: undefined } as PuzzleDef;
  if (!check(bare, state).ok) return null;
  const { wells } = cellsOf(def);
  const w = def.w;
  const out = [wells[0]];
  const seen = new Set(out);
  for (;;) {
    const i = out[out.length - 1], r = Math.floor(i / w), c = i % w;
    const nx = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && a < def.h && b >= 0 && b < w).map(([a, b]) => a * w + b).find((j) => state[j] && !seen.has(j));
    if (nx === undefined) break;
    out.push(nx);
    seen.add(nx);
  }
  return out;
}

/** lights that can be set one by one (one instanced mesh: few draw calls) */
interface Lights { set(k: number, c: THREE.Color): void; dark(): void; n: number }
const OFF = new THREE.Color('#2e2c40');
function lights(a: AreaCtx, geo: THREE.BufferGeometry, mats: THREE.Matrix4[]): Lights {
  const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), Math.max(1, mats.length));
  im.count = mats.length;
  mats.forEach((m, k) => { im.setMatrixAt(k, m); im.setColorAt(k, OFF); });
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  a.dynamic.add(im);
  const bright = new THREE.Color();
  return {
    n: mats.length,
    set(k, c) { if (k < 0 || k >= mats.length) return; im.setColorAt(k, bright.copy(c).multiplyScalar(1.8)); im.instanceColor!.needsUpdate = true; },
    dark() { for (let k = 0; k < mats.length; k++) im.setColorAt(k, OFF); if (im.instanceColor) im.instanceColor.needsUpdate = true; },
  };
}

/** a bed of crystals over the grid at A (row 0 towards far); returns them, one a cell (-1: none) */
function crystalBed(a: AreaCtx, def: PuzzleDef, A: V2, far: V2, y: number, cs: number, broken: (i: number) => boolean): { l: Lights; slot: number[] } {
  const w = def.w, h = def.h;
  const v = unit(far), rot = Math.atan2(-v.x, -v.z);
  floorSlab(a.build, mat('hlDais', { color: '#2c2a3c', roughness: 0.5, detail: 0.2, scale: 2 }), A.x, y + 0.25, A.z, w * cs + 0.6, h * cs + 0.6, rot, 0.3, 'crystal');
  const at = frame(w, h, A, v, cs);
  const geo = new THREE.OctahedronGeometry(cs * 0.3, 0);
  const mats: THREE.Matrix4[] = [];
  const slot: number[] = [];
  const { wells } = cellsOf(def);
  for (let i = 0; i < w * h; i++) {
    const q = at(Math.floor(i / w), i % w);
    slot.push(-1);
    if (wells.includes(i)) {
      a.build.batch.add(G.cyl(cs * 0.3, cs * 0.34, 0.18, 12), mat('hlWell', { color: '#8a6bff', roughness: 0.3 }), mtx(q.x, y + 0.34, q.z));
      continue;
    }
    if (broken(i)) {
      a.build.batch.add(new THREE.CylinderGeometry(cs * 0.08, cs * 0.16, cs * 0.18, 5), mat('hlStump', { color: '#2a283a', roughness: 0.7 }), mtx(q.x, y + 0.34, q.z));
      continue;
    }
    slot[i] = mats.length;
    mats.push(mtx(q.x, y + 0.4 + cs * 0.28, q.z, (i * 0.7) % 3, 1, 1.7, 1));
  }
  a.exclude(A.x, A.z, (Math.max(w, h) * cs) / 2 + 1.5);
  return { l: lights(a, geo, mats), slot };
}

/** a pillar of n crystal rings at C; returns them, bottom first */
function ringPillar(a: AreaCtx, C: V2, y: number, n: number): Lights {
  a.build.batch.add(G.cyl(0.12, 0.16, n * 0.34 + 0.8, 10), mat('hlCore', { color: '#24222f', roughness: 0.5 }), mtx(C.x, y + (n * 0.34 + 0.8) / 2, C.z));
  a.world.collision.addBlocker({ x: C.x, z: C.z, r: 0.5, y0: y - 1, y1: y + n * 0.34 + 1 });
  const mats = Array.from({ length: n }, (_, k) => mtx(C.x, y + 0.5 + k * 0.34, C.z));
  a.exclude(C.x, C.z, 2);
  return lights(a, new THREE.TorusGeometry(0.36, 0.08, 8, 20).rotateX(Math.PI / 2), mats);
}

/** a panel whose wrong (but well-formed) answers the cave echoes, as `o` says */
export function echoStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, o: EchoOpts): Panel {
  const panel = lonePanel(a, def, group, P, face);
  const y = o.y ?? a.y(o.at.x, o.at.z);
  const cs = o.cs ?? 0.8, w = def.w;
  const { on, wells } = cellsOf(def);
  const pathLen = [...Array(w * def.h).keys()].filter((i) => on(i) && !wells.includes(i)).length;
  // (mirrored: the bed is laid out with its columns the other way)
  const mapCell = (i: number) => (o.mirror ? Math.floor(i / w) * w + (w - 1 - (i % w)) : i);
  const broken = (i: number) => o.show === 'half' && (i % w) >= Math.ceil(w / 2);
  const bed = o.show === 'count' || o.show === 'misses' ? null : crystalBed(a, def, o.at, o.far, y, cs, (i) => broken(mapCell(i)));
  const pillarAt = o.show === 'count' || o.show === 'misses' ? o.at : o.pillar;
  const pillar = pillarAt ? ringPillar(a, pillarAt, o.y ?? a.y(pillarAt.x, pillarAt.z), pathLen + 2) : null;
  // the echo: a list of (time, what to light)
  let events: { t: number; fn: () => void }[] = [];
  let clock = 0;
  const allDark = () => { bed?.l.dark(); pillar?.dark(); };
  panel.onFailed.push((p) => {
    const path = drawnPath(def, p.state);
    if (!path) return;
    allDark();
    events = [];
    const t0 = clock + (o.delay ?? 0.4);
    const inner = path.slice(1, -1);
    if (bed) {
      let k = 0;
      for (let j = 1; j < path.length - 1; j++) {
        const i = path[j];
        if (o.show === 'turns') {
          const a0 = path[j - 1], a1 = path[j + 1];
          if (a1 - i === i - a0) continue;
        }
        const target = mapCell(i);
        if (broken(target)) continue;
        const right = on(i);
        events.push({ t: t0 + k * 0.16, fn: () => { bed.l.set(bed.slot[target], right ? RIGHT : WRONG); audio.tile(right, 0, 0, 1, 1, 'echo'); } });
        k++;
      }
    }
    if (pillar) {
      const n = o.show === 'misses' ? inner.filter((i) => !on(i)).length : inner.filter((i) => on(i)).length;
      for (let k = 0; k < n; k++) events.push({ t: t0 + (bed ? inner.length * 0.16 : 0) + k * 0.22, fn: () => pillar.set(k, o.show === 'misses' ? WRONG : RIGHT) });
    }
    // and the echo dies away
    events.push({ t: t0 + 14, fn: allDark });
  });
  a.onUpdate((dt) => {
    clock += dt;
    if (!events.length) return;
    const due = events.filter((e) => e.t <= clock);
    if (!due.length) return;
    events = events.filter((e) => e.t > clock);
    for (const e of due) e.fn();
  });
  return panel;
}
