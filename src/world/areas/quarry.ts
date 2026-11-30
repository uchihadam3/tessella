/**
 * The Quarry's stations — "the pieces". Every panel is a path between two wells; here the path has
 * been cut into pieces of stone, each the shape of a stretch of it, with the wells drilled through.
 * Nothing shows the whole: find the pieces (lying about, giant among the quarry's blocks, flush in a
 * floor, leaning against a face, hanging from a crane, under the water of the pit — one may be
 * missing) and put them together in the head. The mine cart's rails show a way by their switches.
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import { G, mtx, floorSlab } from '../arch';
import { M, mat } from '../materials';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { type V2, frame, flat, unit, rightOf, lonePanel, pathOrder, cellsOf, rand, levelOver, neighbours, edgeKey } from './desert';

const pieceM = () => mat('qPiece', { color: '#e6ddcb', roughness: 0.7, detail: 0.2, scale: 1.2, pattern: 'veins' });
const holeM = () => new THREE.MeshBasicMaterial({ color: '#1a140e' });

/** the path's pieces: cell lists, cut in order from the first well */
export function cutPieces(def: PuzzleDef, sizes: number[]): number[][] {
  const start = def.cells.findIndex((c) => c.glyph?.kind === 'well');
  const order = pathOrder(def, start);
  const out: number[][] = [];
  let k = 0;
  for (const n of sizes) { out.push(order.slice(k, k + n)); k += n; }
  return out;
}

/**
 * One stone piece: a slab per cell (cs wide, `thick` high), its wells drilled through. Built around
 * its own corner, turned by `turn` quarter turns (and flipped if `flip`), lying flat, or upright.
 */
export function pieceMesh(def: PuzzleDef, cells: number[], cs: number, thick: number, turn: number, flip: boolean, material: THREE.Material = pieceM()): THREE.Group {
  const g = new THREE.Group();
  const { wells } = cellsOf(def);
  const rc = cells.map((i) => [Math.floor(i / def.w), i % def.w] as [number, number]);
  const r0 = Math.min(...rc.map((p) => p[0])), c0 = Math.min(...rc.map((p) => p[1]));
  const box = new THREE.BoxGeometry(cs * 0.98, thick, cs * 0.98);
  const hole = flat(new THREE.CircleGeometry(cs * 0.2, 14));
  rc.forEach(([r, c], k) => {
    let x = c - c0, z = r - r0;
    if (flip) x = -x;
    for (let t = 0; t < turn; t++) [x, z] = [-z, x];
    const m = new THREE.Mesh(box, material);
    m.position.set(x * cs, thick / 2, z * cs);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    if (wells.includes(cells[k])) {
      const h = new THREE.Mesh(hole, holeM());
      h.position.set(x * cs, thick + 0.004, z * cs);
      g.add(h);
    }
  });
  return g;
}

/** put a piece down at q (on the ground), turned some way; returns it */
function layPiece(a: AreaCtx, def: PuzzleDef, cells: number[], q: V2, cs: number, seed: number, y?: number, thick = 0.22, material?: THREE.Material) {
  const rnd = rand(seed);
  const p = pieceMesh(def, cells, cs, thick, Math.floor(rnd() * 4), rnd() < 0.5, material);
  const gy = y ?? a.y(q.x, q.z) - 0.03;
  p.position.set(q.x, gy, q.z);
  p.rotation.y = rnd() * 0.5 - 0.25;
  a.dynamic.add(p);
  return p;
}

/** an empty stone tray of the panel's grid, its wells drilled (where the pieces would go) */
function tray(a: AreaCtx, def: PuzzleDef, A: V2, v: V2, cs: number) {
  const n = Math.max(def.w, def.h), rot = Math.atan2(-v.x, -v.z);
  const fy = levelOver(a, A, n * cs / 2 + 0.4) + 0.05;
  floorSlab(a.build, M.stone(), A.x, fy, A.z, n * cs + 0.5, n * cs + 0.5, rot, 1);
  const at = frame(def.w, def.h, A, v, cs);
  const groove = new THREE.MeshBasicMaterial({ color: '#8f877a' });
  for (let k = 0; k <= def.h; k++) { const q = at(k - 0.5, (def.w - 1) / 2); const l = new THREE.Mesh(flat(new THREE.PlaneGeometry(def.w * cs, 0.03)), groove); l.position.set(q.x, fy + 0.003, q.z); l.rotation.y = rot; a.dynamic.add(l); }
  for (let k = 0; k <= def.w; k++) { const q = at((def.h - 1) / 2, k - 0.5); const l = new THREE.Mesh(flat(new THREE.PlaneGeometry(0.03, def.h * cs)), groove); l.position.set(q.x, fy + 0.003, q.z); l.rotation.y = rot; a.dynamic.add(l); }
  for (const i of cellsOf(def).wells) { const q = at(Math.floor(i / def.w), i % def.w); const h = new THREE.Mesh(flat(new THREE.CircleGeometry(cs * 0.2, 14)), holeM()); h.position.set(q.x, fy + 0.004, q.z); a.dynamic.add(h); }
}

// ───────────────────────── 1. the sockets in the face ─────────────────────────

/** a stretch of quarry face with the sockets the blocks left: the path, recessed; wells drilled */
export function socketStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, C: V2, toward: V2, o: { seen?: string; cs?: number } = {}): Panel {
  const n = unit(toward), right = { x: n.z, z: -n.x };
  const cs = o.cs ?? 0.9, w = def.w, h = def.h;
  const hidden = (o.seen ?? '').replace(/\//g, '');
  const gy = a.y(C.x, C.z) - 0.2;
  const rot = Math.atan2(n.x, n.z);
  const stone = M.stone();
  const { on, wells } = cellsOf(def);
  const W = w * cs + 1.6, H = h * cs + 1.4;
  // back of the face, then a block over every cell that was not cut
  a.build.batch.add(G.box(W, H, 1.2, 0.03), stone, mtx(C.x - n.x * 0.9, gy + H / 2, C.z - n.z * 0.9, rot));
  a.world.collision.addBlocker({ x: C.x - n.x * 0.6, z: C.z - n.z * 0.6, hw: W / 2, hd: 0.9, rot, y0: gy, y1: gy + H });
  const top = gy + H - 0.7;
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    const q = { x: C.x + right.x * (c - (w - 1) / 2) * cs, z: C.z + right.z * (c - (w - 1) / 2) * cs };
    const y = top - (r + 0.5) * cs;
    if (hidden[i] === '?') {
      // filled back with rubble: flush with the face, socket or not
      a.build.batch.add(G.box(cs * 0.98, cs * 0.98, 0.6), mat('qRubble', { color: '#8d8578', roughness: 1, detail: 0.6, scale: 0.6 }), mtx(q.x + n.x * 0.04, y, q.z + n.z * 0.04, rot));
      continue;
    }
    if (!on(i)) a.build.batch.add(G.box(cs * 0.98, cs * 0.98, 0.6), stone, mtx(q.x, y, q.z, rot));
    else if (wells.includes(i)) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(cs * 0.22, 14), holeM());
      d.position.set(q.x - n.x * 0.29, y, q.z - n.z * 0.29);
      d.rotation.y = rot;
      a.dynamic.add(d);
    }
  }
  // the rim of blocks around
  a.build.batch.add(G.box(W, 0.7, 0.6), stone, mtx(C.x, gy + H - 0.35, C.z, rot));
  a.build.batch.add(G.box(W, top - h * cs - gy, 0.6), stone, mtx(C.x, gy + (top - h * cs - gy) / 2, C.z, rot));
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 2. pieces ─────────────────────────

export interface PiecesOpts {
  sizes: number[];
  /** where each piece lies (one spot each; a missing piece has none) */
  spots: (V2 | null)[];
  cs?: number;
  /** a tray of the grid by the panel */
  tray?: { A: V2; far: V2 };
  /** how the pieces are shown */
  how?: 'lying' | 'giant' | 'flush' | 'leaning' | 'hanging' | 'sunk';
  /** for 'leaning': the face they lean on looks this way */
  lean?: V2;
}

/** the pieces of a panel's path, put about the quarry as `o` says (and its panel at P) */
export function piecesStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, o: PiecesOpts): Panel {
  placePieces(a, def, o);
  return lonePanel(a, def, group, P, face);
}

/** the pieces of a panel's path, put about the quarry as `o` says */
export function placePieces(a: AreaCtx, def: PuzzleDef, o: PiecesOpts) {
  const pieces = cutPieces(def, o.sizes);
  const how = o.how ?? 'lying';
  const cs = o.cs ?? (how === 'giant' ? 1.9 : 0.7);
  if (o.tray) tray(a, def, o.tray.A, unit(o.tray.far), 0.7);
  const block = mat('moldBlock', { color: '#e9e2d3', roughness: 0.75, detail: 0.2, scale: 1.1, pattern: 'veins' });
  pieces.forEach((cells, k) => {
    const q = o.spots[k];
    if (!q) return;
    const seed = def.id.length * 37 + k * 11;
    if (how === 'giant') {
      const p = layPiece(a, def, cells, q, cs, seed, a.y(q.x, q.z) - 0.25, cs * 0.98, block);
      p.updateMatrixWorld(true);
      for (const m of p.children) {
        const wp = new THREE.Vector3();
        m.getWorldPosition(wp);
        a.world.collision.addBlocker({ x: wp.x, z: wp.z, r: cs * 0.6, y0: wp.y - cs, y1: wp.y + cs });
      }
      a.exclude(q.x, q.z, cs * 3);
    } else if (how === 'flush') {
      // flush in the floor: only a thin groove round it and a slightly warmer stone
      layPiece(a, def, cells, q, cs, seed, a.y(q.x, q.z) + 0.035, 0.02, mat('qWarm', { color: '#eadbc4', roughness: 0.72, detail: 0.22, scale: 1.2, pattern: 'veins' }));
    } else if (how === 'leaning') {
      const n = unit(o.lean ?? { x: 0, z: 1 });
      const p = pieceMesh(def, cells, cs, 0.18, Math.floor(rand(seed)() * 4), false);
      p.rotation.order = 'YXZ';
      p.rotation.y = Math.atan2(n.x, n.z);
      p.rotation.x = -1.35;
      p.position.set(q.x, a.y(q.x, q.z), q.z);
      a.dynamic.add(p);
    } else if (how === 'hanging') {
      const p = pieceMesh(def, cells, cs, 0.18, 0, false);
      const gy = a.y(q.x, q.z);
      const pivot = new THREE.Group();
      pivot.position.set(q.x, gy + 6.5 + (k % 2) * 0.8, q.z);
      p.position.set(-cs, 0, -cs);
      pivot.add(p);
      a.dynamic.add(pivot);
      a.build.batch.add(G.cyl(0.015, 0.015, 3.5, 4), M.iron(), mtx(q.x, gy + 6.5 + (k % 2) * 0.8 + 1.75, q.z));
      a.build.batch.add(G.box(0.35, 0.35, 0.35), M.wood(), mtx(q.x, gy + 10.3, q.z));
      const sp = 0.08 + k * 0.03;
      a.onUpdate((_, t) => { pivot.rotation.y = t * sp + k; });
    } else if (how === 'sunk') {
      layPiece(a, def, cells, q, cs, seed, a.y(q.x, q.z) - 1.55);
    } else layPiece(a, def, cells, q, cs, seed);
  });
}

/** a crane: two legs and a beam, over a point (the pieces hang from its beam) */
export function crane(a: AreaCtx, q: V2, span: V2) {
  const s = unit(span), r = rightOf(s);
  const y = a.y(q.x, q.z);
  const wood = M.wood();
  for (const sg of [-1, 1]) {
    const lx = q.x + r.x * sg * 3, lz = q.z + r.z * sg * 3;
    a.build.batch.add(G.box(0.35, 11, 0.35), wood, mtx(lx, y + 5.3, lz));
    a.world.collision.addBlocker({ x: lx, z: lz, r: 0.35, y0: y, y1: y + 11 });
  }
  a.build.batch.add(G.box(0.4, 0.4, 6.5), wood, mtx(q.x, y + 10.6, q.z, Math.atan2(r.x, r.z)));
}

/** a flooded pit: steep stone sides, deep green water; its bottom is about 1.6 m down */
export function pit(a: AreaCtx, q: V2, size: number) {
  const y = a.y(q.x, q.z);
  const stone = M.stone();
  for (const [dx, dz, w, d] of [[0, size / 2 + 0.3, size + 1.2, 0.6], [0, -size / 2 - 0.3, size + 1.2, 0.6], [size / 2 + 0.3, 0, 0.6, size], [-size / 2 - 0.3, 0, 0.6, size]] as const) {
    a.build.batch.add(G.box(w, 2.2, d), stone, mtx(q.x + dx, y - 0.9, q.z + dz));
    a.world.collision.addBlocker({ x: q.x + dx, z: q.z + dz, hw: w / 2, hd: d / 2, rot: 0, y0: y - 2, y1: y + 0.25 });
  }
  floorSlab(a.build, mat('qPitBed', { color: '#6c6658', roughness: 1, detail: 0.3, scale: 2 }), q.x, y - 1.6, q.z, size, size, 0, 0.4);
  const water = new THREE.Mesh(flat(new THREE.PlaneGeometry(size, size)), new THREE.MeshStandardMaterial({ color: '#3f7f7a', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }));
  water.position.set(q.x, y - 0.1, q.z);
  water.renderOrder = 2;
  a.dynamic.add(water);
  a.world.collision.addBlocker({ x: q.x, z: q.z, hw: size / 2, hd: size / 2, rot: 0, y0: y - 2, y1: y + 0.2 });
  a.exclude(q.x, q.z, size);
}

// ───────────────────────── 3. rails and switches ─────────────────────────

/**
 * Mine-cart rails over the grid: a network with branches and loops that holds the path. At every
 * junction a switch's arrow points one way; from the well where the cart stands, following the
 * arrows leads along the path to the other well.
 */
export function railsStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, loops: number, onY?: number): Panel {
  const v = unit(far);
  const cs = 1.5, n = Math.max(def.w, def.h);
  const rot = Math.atan2(-v.x, -v.z);
  const fy = onY ?? levelOver(a, A, n * cs / 2 + 0.6) + 0.05;
  floorSlab(a.build, mat('qGravel', { color: '#a49c8c', roughness: 1, detail: 0.4, scale: 3 }), A.x, fy, A.z, n * cs + 1.2, n * cs + 1.2, rot, onY !== undefined ? 0.06 : 1.2, 'gravel');
  const at = frame(def.w, def.h, A, v, cs);
  const { wells } = cellsOf(def);
  // the network: the path, branches off it, a few loops (built like the desert's water channels)
  const order = pathOrder(def, def.cells.findIndex((c) => c.glyph?.kind === 'well'));
  const edges = new Set<string>();
  for (let k = 1; k < order.length; k++) edges.add(edgeKey(order[k - 1], order[k]));
  const rnd = rand(def.id.length * 53 + 9);
  const inNet = new Set(order);
  for (let guard = 0; guard < 400 && inNet.size < def.w * def.h * 0.8; guard++) {
    const from = [...inNet][Math.floor(rnd() * inNet.size)];
    if (wells.includes(from)) continue;
    const nb = neighbours(def, from).filter((j) => !inNet.has(j));
    if (!nb.length) continue;
    const j = nb[Math.floor(rnd() * nb.length)];
    edges.add(edgeKey(from, j));
    inNet.add(j);
  }
  for (let k = 0, guard = 0; k < loops && guard < 300; guard++) {
    const i = [...inNet][Math.floor(rnd() * inNet.size)];
    const nb = neighbours(def, i).filter((j) => inNet.has(j) && !edges.has(edgeKey(i, j)) && !wells.includes(j) && !wells.includes(i));
    if (!nb.length) continue;
    edges.add(edgeKey(i, nb[Math.floor(rnd() * nb.length)]));
    k++;
  }
  const iron = M.iron(), wood = M.woodDark();
  for (const e of edges) {
    const [i, j] = e.split('-').map(Number);
    const p = at(Math.floor(i / def.w), i % def.w), q = at(Math.floor(j / def.w), j % def.w);
    const d = unit({ x: q.x - p.x, z: q.z - p.z }), s = rightOf(d);
    const ry = Math.atan2(d.x, d.z);
    for (const sg of [-1, 1]) a.build.batch.add(G.box(0.05, 0.06, cs, 0), iron, mtx((p.x + q.x) / 2 + s.x * sg * 0.22, fy + 0.08, (p.z + q.z) / 2 + s.z * sg * 0.22, ry));
    for (const t of [0.25, 0.75]) a.build.batch.add(G.box(0.7, 0.05, 0.12), wood, mtx(p.x + (q.x - p.x) * t, fy + 0.03, p.z + (q.z - p.z) * t, ry));
  }
  // switches: at every cell with three or more ways, an arrow pointing out one of them
  const next = new Map<number, number>();
  order.forEach((i, k) => { if (k + 1 < order.length) next.set(i, order[k + 1]); });
  const arrowM = M.roofTerracotta();
  for (let i = 0; i < def.w * def.h; i++) {
    const ways = neighbours(def, i).filter((j) => edges.has(edgeKey(i, j)));
    if (ways.length < 3) continue;
    const to = next.get(i) ?? ways[Math.floor(rnd() * ways.length)];
    const p = at(Math.floor(i / def.w), i % def.w), q = at(Math.floor(to / def.w), to % def.w);
    const d = unit({ x: q.x - p.x, z: q.z - p.z });
    const lever = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 3).rotateX(Math.PI / 2), arrowM);
    lever.position.set(p.x + d.x * 0.35, fy + 0.45, p.z + d.z * 0.35);
    lever.rotation.y = Math.atan2(d.x, d.z);
    a.dynamic.add(lever);
    a.build.batch.add(G.cyl(0.04, 0.04, 0.42, 6), iron, mtx(p.x + d.x * 0.35, fy + 0.21, p.z + d.z * 0.35));
  }
  // buffers at the wells, and the cart at the first
  for (const i of wells) {
    const q = at(Math.floor(i / def.w), i % def.w);
    a.build.batch.add(G.box(0.7, 0.45, 0.25), wood, mtx(q.x, fy + 0.22, q.z, rot));
  }
  const s0 = at(Math.floor(order[0] / def.w), order[0] % def.w);
  a.build.batch.add(G.box(0.6, 0.45, 0.8, 0.04), iron, mtx(s0.x, fy + 0.4, s0.z, rot));
  a.exclude(A.x, A.z, n * cs / 2 + 2);
  return lonePanel(a, def, group, P, face, onY);
}
