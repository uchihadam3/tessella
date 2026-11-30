/**
 * The Terraces' stations — "the measure". Every panel is a path between two wells; here nothing
 * draws it. A paddy field over the panel's grid gives *measures* instead, and the path is worked out
 * from them with the path's rules (one wide, never touching itself, well to well):
 *
 *   harvest    the path's paddies harvested, the others standing (shown openly)
 *   rows       a rack of sheaves at the end of each row: how many cells of the path the row has
 *   cols       flood marks on the wall at the head of each column: how many in the column
 *   levels     the water stands at the wells' mark in the path's paddies, higher or lower elsewhere
 *   runs       bamboo pipes of the aqueduct (nodes) or flights of a stair (steps): how many steps
 *              each straight stretch takes, in order, from the well with the spring
 *   neighbours tufts of seedlings in each paddy: how many of its neighbours are on the path
 *   growth     the rice grows a hand taller at every step from the spring's well; elsewhere at random
 *   flooded    ('?' in `seen`) paddies under deep water: nothing to see there
 *
 * Grids: frame() — row 0 towards `far`, column 0 on the left looking along it.
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import { G, mtx, floorSlab } from '../arch';
import { M, mat } from '../materials';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { type V2, frame, flat, unit, rightOf, lonePanel, pathOrder, cellsOf, rand, levelOver, stoneRing } from './desert';

export type Measure = 'rows' | 'cols' | 'neighbours';
export interface FieldOpts {
  /** what the field shows in each paddy */
  show: 'harvest' | 'levels' | 'growth' | 'neighbours' | 'plain';
  /** extra measures shown around it */
  rows?: boolean;
  cols?: boolean;
  runs?: 'bamboo' | 'stairs';
  /** '?' = flooded (nothing to see) */
  seen?: string;
  /** levels: how far the other paddies' water stands from the mark (m) */
  delta?: number;
  /** growth: how alike the loose heights are to the path's */
  tight?: boolean;
  /** cell size (a small field, as in the Citadel) */
  cs?: number;
}

const mud = () => mat('terMud', { color: '#5c4a34', roughness: 1, detail: 0.35, scale: 2.5 });
const bundM = () => mat('terBund', { color: '#7a6446', roughness: 1, detail: 0.3, scale: 2 });
const riceM = () => mat('terRice', { color: '#6f9a3a', roughness: 0.9, detail: 0.2, scale: 3 });
const stubM = () => mat('terStub', { color: '#c9a95a', roughness: 0.95, detail: 0.2, scale: 3 });
const sheafM = () => mat('terSheaf', { color: '#d8b45c', roughness: 0.9, detail: 0.25, scale: 3 });
const waterM = () => new THREE.MeshStandardMaterial({ color: '#6e9aa0', roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.78 });
const deepM = () => new THREE.MeshStandardMaterial({ color: '#4c6f78', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.96 });

/** clumps of rice blades (one InstancedMesh): each entry a clump at q, h tall */
function rice(a: AreaCtx, clumps: { q: V2; y: number; h: number; m: THREE.Material }[], seed: number) {
  const byMat = new Map<THREE.Material, THREE.Matrix4[]>();
  const rnd = rand(seed);
  const blade = new THREE.ConeGeometry(0.025, 1, 4).translate(0, 0.5, 0);
  for (const c of clumps) {
    const list = byMat.get(c.m) ?? [];
    for (let k = 0; k < 6; k++) {
      const ang = rnd() * 6.3, r = rnd() * 0.07;
      list.push(mtx(c.q.x + Math.cos(ang) * r, c.y, c.q.z + Math.sin(ang) * r, rnd() * 6.3, 1, c.h * (0.85 + rnd() * 0.3), 1, (rnd() - 0.5) * 0.35, (rnd() - 0.5) * 0.35));
    }
    byMat.set(c.m, list);
  }
  for (const [m, list] of byMat) {
    const im = new THREE.InstancedMesh(blade, m, list.length);
    list.forEach((x, k) => im.setMatrixAt(k, x));
    a.dynamic.add(im);
  }
}

/** a carved well-stone in a paddy (with `spring`, water spills from it: the start of the counts) */
function wellStone(a: AreaCtx, q: V2, y: number, spring = false) {
  const st = M.stone();
  a.build.batch.add(G.cyl(0.18, 0.22, 0.5, 10), st, mtx(q.x, y + 0.25, q.z));
  stoneRing(a, st, q, y + 0.5, 0.13, 0.06, 0.04, 10);
  const hole = new THREE.Mesh(flat(new THREE.CircleGeometry(0.09, 12)), new THREE.MeshBasicMaterial({ color: spring ? '#7fb7c2' : '#1d140c' }));
  hole.position.set(q.x, y + 0.505, q.z);
  a.dynamic.add(hole);
  if (spring) {
    const jet = new THREE.Mesh(G.cyl(0.02, 0.05, 0.35, 6), new THREE.MeshStandardMaterial({ color: '#cfe8ec', transparent: true, opacity: 0.6, roughness: 0.1 }));
    jet.position.set(q.x, y + 0.68, q.z);
    a.dynamic.add(jet);
  }
}

/** the counts of the path's cells in each row / column, its runs, and each cell's path neighbours */
function measures(def: PuzzleDef) {
  const { on } = cellsOf(def);
  const w = def.w, h = def.h;
  const rows = Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => +on(r * w + c)).reduce((s, x) => s + x, 0));
  const cols = Array.from({ length: w }, (_, c) => Array.from({ length: h }, (_, r) => +on(r * w + c)).reduce((s, x) => s + x, 0));
  const start = def.cells.findIndex((c) => c.glyph?.kind === 'well');
  const order = pathOrder(def, start);
  const runs: number[] = [];
  for (let k = 1; k < order.length; k++) {
    const d = order[k] - order[k - 1];
    if (k > 1 && d === order[k - 1] - order[k - 2]) runs[runs.length - 1]++;
    else runs.push(1);
  }
  const nb = (i: number) => { const r = Math.floor(i / w), c = i % w; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && a < h && b >= 0 && b < w && on(a * w + b)).length; };
  return { rows, cols, runs, order, start, nb };
}

/**
 * A paddy field on its own terrace over the panel's grid, and around it whatever measures `o` asks
 * for. The panel stands at P.
 */
export function fieldStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, o: FieldOpts): Panel {
  const v = unit(far), u = rightOf(v);
  const cs = o.cs ?? 1.35, w = def.w, h = def.h, n = Math.max(w, h), half = (n * cs) / 2;
  const rot = Math.atan2(-v.x, -v.z);
  const fy = levelOver(a, A, half + 2.2) + 0.15;
  // the terrace: a stone-edged platform of mud, bunds between the paddies
  floorSlab(a.build, M.stone(), A.x, fy, A.z, n * cs + (o.cs ? 1.2 : 4), n * cs + (o.cs ? 1.2 : 4), rot, 2.4);
  floorSlab(a.build, mud(), A.x, fy + 0.02, A.z, n * cs, n * cs, rot, 0.05, 'gravel');
  // steps down from the terrace on the panel's side, as far as the ground (not for a small field)
  if (!o.cs) {
    const d = { x: P.x - A.x, z: P.z - A.z };
    const alongV = Math.abs(d.x * v.x + d.z * v.z) > Math.abs(d.x * u.x + d.z * u.z);
    const sgn = Math.sign(alongV ? d.x * v.x + d.z * v.z : d.x * u.x + d.z * u.z) || 1;
    const ax = alongV ? v : u, across = alongV ? u : v;
    const off = (alongV ? 0 : 0) + (d.x * across.x + d.z * across.z);
    const edge = half + 2;
    for (let k = 0; k < 14; k++) {
      const top = fy - 0.28 * (k + 1);
      const q = { x: A.x + ax.x * sgn * (edge + 0.34 * (k + 0.5)) + across.x * off, z: A.z + ax.z * sgn * (edge + 0.34 * (k + 0.5)) + across.z * off };
      if (top < a.y(q.x, q.z) - 0.05) break;
      floorSlab(a.build, M.stone(), q.x, top, q.z, alongV ? 2.4 : 0.34, alongV ? 0.34 : 2.4, rot, top - a.y(q.x, q.z) + 1);
    }
  }
  const at = frame(w, h, A, v, cs);
  const bund = bundM();
  for (let k = 0; k <= h; k++) { const q = at(k - 0.5, (w - 1) / 2); a.build.batch.add(G.box(w * cs + 0.2, 0.22, 0.16), bund, mtx(q.x, fy + 0.1, q.z, rot)); }
  for (let k = 0; k <= w; k++) { const q = at((h - 1) / 2, k - 0.5); a.build.batch.add(G.box(0.16, 0.22, h * cs + 0.2), bund, mtx(q.x, fy + 0.1, q.z, rot)); }
  const { on, wells } = cellsOf(def);
  const m = measures(def);
  const hide = (o.seen ?? '').replace(/\//g, '');
  const rnd = rand(def.id.length * 101 + 7);
  const clumps: { q: V2; y: number; h: number; m: THREE.Material }[] = [];
  const rM = riceM(), sM = stubM();
  const water = waterM(), deep = deepM();
  const sub = (q: V2, k: number, of: number) => {
    // k-th of `of` spots inside a paddy
    if (of <= 1) return q;
    const ang = (k / of) * Math.PI * 2 + 0.6;
    return { x: q.x + Math.cos(ang) * cs * 0.24, z: q.z + Math.sin(ang) * cs * 0.24 };
  };
  // growth: heights along the path from the spring's well, loose heights elsewhere
  const step = 0.09;
  const growth = new Map<number, number>();
  m.order.forEach((i, k) => growth.set(i, 0.25 + k * step));
  for (let i = 0; i < w * h; i++) {
    const q = at(Math.floor(i / w), i % w);
    const flooded = hide[i] === '?';
    // water: one plane per paddy (its level can differ)
    let wy = fy + 0.12;
    if (o.show === 'levels' && !on(i)) wy += (rnd() < 0.5 ? -1 : 1) * (o.delta ?? 0.12);
    const pl = new THREE.Mesh(flat(new THREE.PlaneGeometry(cs - 0.16, cs - 0.16)), flooded ? deep : water);
    pl.position.set(q.x, flooded ? fy + 0.2 : wy, q.z);
    pl.rotation.y = rot;
    a.dynamic.add(pl);
    if (wells.includes(i)) wellStone(a, q, fy + 0.02, (o.runs || o.show === 'growth') && i === m.start);
    if (flooded) continue;
    if (o.show === 'harvest') {
      const cut = on(i) && !wells.includes(i);
      for (let k = 0; k < 5; k++) clumps.push({ q: sub(q, k, 5), y: fy + 0.02, h: cut ? 0.1 : 0.75, m: cut ? sM : rM });
    } else if (o.show === 'levels' || o.show === 'plain') {
      if (!wells.includes(i)) for (let k = 0; k < 5; k++) clumps.push({ q: sub(q, k, 5), y: fy + 0.02, h: 0.6, m: rM });
    } else if (o.show === 'neighbours') {
      const c = m.nb(i);
      for (let k = 0; k < c; k++) clumps.push({ q: sub(q, k, c), y: fy + 0.02, h: 0.3, m: rM });
    } else if (o.show === 'growth') {
      let hh = growth.get(i);
      if (hh === undefined) {
        // a loose height that never continues a neighbour of the path by one step
        const near = [i - w, i + w, i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1].filter((j) => j >= 0 && j < w * h && growth.has(j)).map((j) => growth.get(j)!);
        for (let t = 0; t < 40; t++) {
          const c = o.tight ? 0.25 + Math.floor(rnd() * m.order.length) * step + step * 0.5 : 0.25 + rnd() * m.order.length * step;
          if (near.every((g) => Math.abs(Math.abs(c - g) - step) > step * 0.35)) { hh = c; break; }
        }
        hh ??= 0.2;
      }
      if (!wells.includes(i) || i !== m.start) for (let k = 0; k < 4; k++) clumps.push({ q: sub(q, k, 4), y: fy + 0.02, h: hh, m: rM });
    }
  }
  // levels: the mark on the wells' stones
  if (o.show === 'levels') for (const i of wells) {
    const q = at(Math.floor(i / w), i % w);
    a.build.batch.add(G.box(0.4, 0.025, 0.4), M.iron(), mtx(q.x, fy + 0.12, q.z, rot));
  }
  rice(a, clumps, def.id.length * 13 + 1);
  const wood = M.woodDark();
  // rows: a rack at the left end of each row, a sheaf for each cell of the path in it
  if (o.rows) for (let r = 0; r < h; r++) {
    const q = at(r, -1.25);
    for (const s of [-1, 1]) a.build.batch.add(G.box(0.08, 1.3, 0.08), wood, mtx(q.x + v.x * s * 0.5, fy + 0.65, q.z + v.z * s * 0.5, rot));
    a.build.batch.add(G.box(0.06, 0.06, 1.1), wood, mtx(q.x, fy + 1.25, q.z, rot));
    const k = m.rows[r];
    for (let j = 0; j < k; j++) {
      const t = k === 1 ? 0 : (j / (k - 1) - 0.5) * 0.8;
      a.build.batch.add(G.cone(0.09, 0.55, 7), sheafM(), mtx(q.x + v.x * t, fy + 0.95, q.z + v.z * t, 0, 1, 1, 1, Math.PI));
    }
  }
  // cols: the wall at the head of the field, with a flood mark for each cell of the path in the column
  if (o.cols) {
    const wq = at(-1.1, (w - 1) / 2);
    a.build.batch.add(G.box(w * cs + 0.6, 1.8, 0.4, 0.02), M.stone(), mtx(wq.x, fy + 0.9, wq.z, rot));
    a.world.collision.addBlocker({ x: wq.x, z: wq.z, hw: (w * cs + 0.6) / 2, hd: 0.2, rot, y0: fy, y1: fy + 1.8 });
    const stain = new THREE.MeshStandardMaterial({ color: '#4e4232', roughness: 1 });
    for (let c = 0; c < w; c++) {
      const q = at(-1.1, c);
      for (let j = 0; j < m.cols[c]; j++) {
        const s = new THREE.Mesh(new THREE.PlaneGeometry(cs * 0.6, 0.05), stain);
        s.position.set(q.x - v.x * 0.205, fy + 0.25 + j * 0.24, q.z - v.z * 0.205);
        s.rotation.y = Math.atan2(-v.x, -v.z);
        a.dynamic.add(s);
      }
    }
  }
  // runs: the bamboo aqueduct along the right side, from a spring by the field's near corner
  if (o.runs === 'bamboo') {
    const unitL = 0.7;
    let d = 0;
    const base = at(h - 0.5 + 0.9, w - 0.5 + 0.9);
    const spring = new THREE.Mesh(G.cyl(0.4, 0.45, 0.5, 14), M.stone());
    spring.position.set(base.x, fy + 0.25, base.z);
    a.dynamic.add(spring);
    const bam = mat('terBamboo', { color: '#a9a24f', roughness: 0.7, detail: 0.15, scale: 3 });
    const node = mat('terNode', { color: '#6f6a2c', roughness: 0.8, detail: 0.1, scale: 3 });
    const dir = { x: v.x, z: v.z };
    m.runs.forEach((k) => {
      const L = k * unitL;
      const c0 = { x: base.x + dir.x * (d + 0.6 + L / 2), z: base.z + dir.z * (d + 0.6 + L / 2) };
      const pipe = new THREE.Mesh(G.cyl(0.07, 0.07, L - 0.04, 10).clone().rotateX(Math.PI / 2), bam);
      pipe.position.set(c0.x, fy + 0.95, c0.z);
      pipe.rotation.y = Math.atan2(dir.x, dir.z);
      a.dynamic.add(pipe);
      for (let j = 1; j < k; j++) a.build.batch.add(G.cyl(0.085, 0.085, 0.05, 10), node, mtx(base.x + dir.x * (d + 0.6 + j * unitL), fy + 0.95, base.z + dir.z * (d + 0.6 + j * unitL), Math.atan2(dir.x, dir.z), 1, 1, 1, Math.PI / 2, 0));
      // a clay joint between pipes, on a stand
      const jq = { x: base.x + dir.x * (d + 0.6 + L), z: base.z + dir.z * (d + 0.6 + L) };
      a.build.batch.add(G.box(0.22, 0.22, 0.22, 0.04), M.roofTerracotta(), mtx(jq.x, fy + 0.95, jq.z));
      a.build.batch.add(G.box(0.08, 0.95, 0.08), wood, mtx(jq.x, fy + 0.47, jq.z));
      d += L + 0.25;
    });
  }
  // runs: a stair up the side of the terrace, a flight for each straight stretch, landings between
  if (o.runs === 'stairs') {
    const rise = 0.2, run = 0.34;
    let y = fy, d = 0;
    const base = at(h - 0.5 + 1.6, -0.5 - 1.4);
    const dir = { x: v.x, z: v.z };
    const stoneS = M.stone();
    const pushStep = (top: number, len: number) => {
      const q = { x: base.x + dir.x * (d + len / 2), z: base.z + dir.z * (d + len / 2) };
      floorSlab(a.build, stoneS, q.x, top, q.z, 1.4, len, rot, top - fy + 2.4);
      d += len;
    };
    m.runs.forEach((k) => {
      for (let j = 0; j < k; j++) { y += rise; pushStep(y, run); }
      pushStep(y, 1.1); // the landing
    });
  }
  a.exclude(A.x, A.z, half + 3.5);
  const panel = lonePanel(a, def, group, P, face);
  panel.view.root.userData.clue = { x: A.x - v.x * (half + 1.2) + u.x * 1.5, z: A.z - v.z * (half + 1.2) + u.z * 1.5, tx: A.x, tz: A.z, look: 'down', floor: fy };
  return panel;
}
