/**
 * The Autumn Grove's stations — "the life of the grove shows the way". Every panel is a path
 * between two wells; here it is the grove's living things that show it, each its own way:
 *
 *   leaves     red leaves gathered by the wind on the path's flagstones (shown openly)
 *   mushrooms  mushrooms growing on the path's cells of a moss bed (shown openly)
 *   birds      birds perched on the path's posts — they fly off if you come close
 *   stones     stepping stones in a pool: the path's hold, the others sink under you
 *   ants       a thin trail of tiny ants between two anthills — only seen looking down
 *   shed       in a planted grove only the path's trees are dropping leaves (amid the falling leaves)
 *   lean       each tree of the path leans towards the next; the others lean any which way
 *   squirrel   now and then a squirrel runs from one hole to the other, stump to stump
 *   fireflies  fireflies blink, rarely, over the path's bushes
 *   frogs      now and then a frog climbs onto one of the path's lily pads, then slips back
 *   flock      now and then a flock flies over in the path's formation
 *   bark       a deer has rubbed the bark of the path's trees, at its height
 *   drips      drops from the canopy fall only into the path's puddles
 *   fog        the ground fog is thinner where water runs below — the path
 *
 * Grids are laid out with frame(): row 0 towards `far`, column 0 on the left looking along it.
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import { G, mtx, floorSlab } from '../arch';
import { M, mat } from '../materials';
import { audio } from '../../audio';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { type V2, frame, flat, unit, rightOf, groundY, lonePanel, pathOrder, stoneRing, cellsOf, rand, levelOver, wellMouth } from './desert';

const cellPos = (def: PuzzleDef, at: (r: number, c: number) => V2, i: number) => at(Math.floor(i / def.w), i % def.w);
const camOf = (a: AreaCtx) => a.world.engine.camera.position;

// ───────────────────────── trees, bushes, stumps ─────────────────────────

const AUTUMN = ['#d4562b', '#e08a2c', '#c23b22', '#e9b13c', '#b5462a'];
const barkM = () => mat('groveBark', { color: '#5e4330', roughness: 0.95, detail: 0.3, scale: 1.2, pattern: 'grain' });
const crownMats = () => AUTUMN.map((c, i) => mat('groveCrown' + i, { color: c, roughness: 0.9, detail: 0.25, scale: 2 }));

/**
 * A small autumn tree at q: a trunk and a few blobs of leaves. `lean` tilts it (radians) towards
 * `dir`. Returns where its crown is (for leaves to fall from) and its trunk's axis.
 */
function tree(a: AreaCtx, q: V2, y: number, h: number, seed: number, lean = 0, dir: V2 = { x: 1, z: 0 }) {
  const rnd = rand(seed);
  const axis = new THREE.Vector3(dir.x, 0, dir.z).normalize().multiplyScalar(Math.sin(lean)).setY(Math.cos(lean)).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
  const base = new THREE.Matrix4().compose(new THREE.Vector3(q.x, y - 0.1, q.z), quat, new THREE.Vector3(1, 1, 1));
  const local = (x: number, yy: number, z: number, sx = 1, sy = 1, sz = 1, ry = 0) => base.clone().multiply(mtx(x, yy, z, ry, sx, sy, sz));
  a.build.batch.add(G.cyl(0.13, 0.22, h, 8), barkM(), local(0, h / 2, 0));
  const crowns = crownMats();
  const blobs = 3 + Math.floor(rnd() * 2);
  for (let k = 0; k < blobs; k++) {
    const ang = (k / blobs) * Math.PI * 2 + rnd();
    const r = k === 0 ? 0 : 0.55 + rnd() * 0.3;
    const s = 0.9 + rnd() * 0.5;
    a.build.batch.add(G.sphere(1, 8), crowns[Math.floor(rnd() * crowns.length)], local(Math.cos(ang) * r, h + 0.2 + rnd() * 0.6, Math.sin(ang) * r, s, s * 0.85, s));
  }
  a.world.collision.addBlocker({ x: q.x, z: q.z, r: 0.28, y0: y, y1: y + h });
  const crown = new THREE.Vector3(0, h + 0.5, 0).applyMatrix4(base);
  return { crown, base };
}

function stump(a: AreaCtx, q: V2, y: number, h: number, r: number, hole: boolean) {
  a.build.batch.add(G.cyl(r, r * 1.15, h, 12), barkM(), mtx(q.x, y + h / 2, q.z));
  const top = new THREE.Mesh(flat(new THREE.CircleGeometry(r * 0.92, 16)), new THREE.MeshStandardMaterial({ color: hole ? '#1e140c' : '#b38a5c', roughness: 1 }));
  top.position.set(q.x, y + h + 0.005, q.z);
  a.dynamic.add(top);
  if (hole) {
    const rim = new THREE.Mesh(flat(new THREE.RingGeometry(r * 0.5, r * 0.92, 16)), new THREE.MeshStandardMaterial({ color: '#b38a5c', roughness: 1 }));
    rim.position.set(q.x, y + h + 0.007, q.z);
    a.dynamic.add(rim);
  }
  a.world.collision.addBlocker({ x: q.x, z: q.z, r: r + 0.05, y0: y, y1: y + h });
}

function bush(a: AreaCtx, q: V2, y: number, seed: number) {
  const rnd = rand(seed);
  const m = mat('groveBush', { color: '#6d6a2c', roughness: 0.95, detail: 0.3, scale: 2 });
  for (let k = 0; k < 3; k++) {
    const s = 0.35 + rnd() * 0.2;
    a.build.batch.add(G.sphere(1, 8), m, mtx(q.x + (rnd() - 0.5) * 0.4, y + 0.3 + rnd() * 0.15, q.z + (rnd() - 0.5) * 0.4, rnd() * 3, s, s * 0.8, s));
  }
  a.world.collision.addBlocker({ x: q.x, z: q.z, r: 0.4, y0: y, y1: y + 0.8 });
}

/** a ring of stones around a trunk or a bush: the mark of a well */
function wellRing(a: AreaCtx, stone: THREE.Material, q: V2, y: number, r = 0.55) {
  stoneRing(a, stone, q, y - 0.04, r, 0.16, 0.14, 12);
}

// ───────────────────────── small creatures ─────────────────────────

function birdMesh(color = '#4a3b33', breast = '#c0623a') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
  body.scale.set(1, 0.85, 1.35);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: breast, roughness: 0.8 }));
  chest.position.set(0, -0.01, 0.06);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), body.material);
  head.position.set(0, 0.08, 0.1);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 6), new THREE.MeshStandardMaterial({ color: '#d9a43a' }));
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.075, 0.17);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.015, 0.12), body.material);
  tail.position.set(0, 0.02, -0.15);
  tail.rotation.x = -0.4;
  const wingG = new THREE.BoxGeometry(0.16, 0.012, 0.09).translate(0.08, 0, 0);
  const wl = new THREE.Mesh(wingG, body.material), wr = new THREE.Mesh(wingG, body.material);
  wl.position.set(0.04, 0.03, 0);
  wr.position.set(-0.04, 0.03, 0);
  wr.rotation.y = Math.PI;
  g.add(body, chest, head, beak, tail, wl, wr);
  g.userData.wings = [wl, wr];
  return g;
}
const flap = (b: THREE.Object3D, t: number, on: boolean) => {
  const [wl, wr] = b.userData.wings as THREE.Mesh[];
  const f = on ? Math.sin(t * 22) * 0.9 : -0.15;
  wl.rotation.z = f;
  wr.rotation.z = -f;
};

// ───────────────────────── 1. leaves ─────────────────────────

/** a stone floor with the two wells; the wind has gathered red leaves only on the path's cells */
export function leavesStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, slab: THREE.Material, o: { seen?: string; cs?: number } = {}): Panel {
  const v = unit(far);
  const cs = o.cs ?? 1.0, n = Math.max(def.w, def.h);
  const hidden = (o.seen ?? '').replace(/\//g, '');
  const fy = levelOver(a, A, n * cs / 2 + 0.6) + 0.08;
  floorSlab(a.build, stone, A.x, fy, A.z, n * cs + 1, n * cs + 1, Math.atan2(-v.x, -v.z), 1.2);
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    a.build.batch.add(G.box(cs * 0.95, 0.04, cs * 0.95, 0.01), slab, mtx(q.x, fy + 0.02, q.z, Math.atan2(-v.x, -v.z)));
  }
  for (const i of wells) wellMouth(a, stone, cellPos(def, at, i), fy + 0.04);
  const rnd = rand(def.id.length * 41);
  const leaf = flat(new THREE.PlaneGeometry(0.16, 0.11));
  const reds = ['#b8321f', '#cf4a25', '#a8291c', '#d9622c'];
  const list: { q: THREE.Vector3; r: number; c: string }[] = [];
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    if (hidden[i] === '?') {
      // a heap of every colour, swept up there: what lies under it cannot be told
      for (let j = 0; j < 40; j++) list.push({ q: new THREE.Vector3(q.x + (rnd() - 0.5) * cs * 0.9, fy + 0.05 + rnd() * 0.12, q.z + (rnd() - 0.5) * cs * 0.9), r: rnd() * 6.3, c: ['#b8321f', '#d9a441', '#8a6a3a', '#cf4a25', '#a5802f'][j % 5] });
      continue;
    }
    const k = on(i) && !wells.includes(i) ? 9 : rnd() < 0.25 ? 1 : 0;
    for (let j = 0; j < k; j++) list.push({ q: new THREE.Vector3(q.x + (rnd() - 0.5) * cs * 0.8, fy + 0.045 + j * 0.002, q.z + (rnd() - 0.5) * cs * 0.8), r: rnd() * 6.3, c: on(i) ? reds[Math.floor(rnd() * reds.length)] : '#d9a441' });
  }
  const im = new THREE.InstancedMesh(leaf, new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), list.length);
  list.forEach((l, k) => { im.setMatrixAt(k, mtx(l.q.x, l.q.y, l.q.z, l.r)); im.setColorAt(k, new THREE.Color(l.c)); });
  a.dynamic.add(im);
  a.exclude(A.x, A.z, n * cs / 2 + 1.5);
  return lonePanel(a, def, group, P, face, fy);
}

// ───────────────────────── 2. mushrooms ─────────────────────────

/** a bed of moss between two hollow stumps (the wells); mushrooms grow only on the path's cells */
export function mushroomStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2): Panel {
  const v = unit(far);
  const cs = 0.95, n = Math.max(def.w, def.h);
  const fy = levelOver(a, A, n * cs / 2 + 0.4) + 0.05;
  const moss = mat('groveMoss', { color: '#5f6b2e', roughness: 1, detail: 0.35, scale: 2.5 });
  floorSlab(a.build, moss, A.x, fy, A.z, n * cs + 0.6, n * cs + 0.6, Math.atan2(-v.x, -v.z), 1.0, 'grass');
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const rnd = rand(def.id.length * 17);
  const stems: THREE.Matrix4[] = [], caps: THREE.Matrix4[] = [];
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    if (wells.includes(i)) { stump(a, q, fy, 0.45, 0.34, true); continue; }
    if (!on(i)) continue;
    for (let j = 0; j < 4; j++) {
      const x = q.x + (rnd() - 0.5) * cs * 0.7, z = q.z + (rnd() - 0.5) * cs * 0.7, s = 0.7 + rnd() * 0.6;
      stems.push(mtx(x, fy + 0.06 * s, z, 0, s, s, s));
      caps.push(mtx(x, fy + 0.12 * s, z, 0, s, s * 0.6, s));
    }
  }
  const stem = new THREE.InstancedMesh(G.cyl(0.02, 0.025, 0.12, 6), new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.8 }), stems.length);
  const cap = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b8331f', roughness: 0.7 }), caps.length);
  stems.forEach((m, k) => stem.setMatrixAt(k, m));
  caps.forEach((m, k) => cap.setMatrixAt(k, m));
  a.dynamic.add(stem, cap);
  a.exclude(A.x, A.z, n * cs / 2 + 1.2);
  return lonePanel(a, def, group, P, face, fy);
}

// ───────────────────────── 3. birds on posts ─────────────────────────

/**
 * Posts in a grid; birds perch on the path's ones (the wells' posts carry a little nest box).
 * Come within `scare` metres and they all fly up and circle until you back off.
 */
export function birdsStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, wood: THREE.Material, scare = 7): Panel {
  const v = unit(far);
  const cs = 1.7;
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const birds: { m: THREE.Group; home: THREE.Vector3; ph: number }[] = [];
  const rnd = rand(def.id.length * 7 + 1);
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const gy = groundY(a, q.x, q.z);
    const h = 1.25 + rnd() * 0.15;
    a.build.batch.add(G.box(0.14, h, 0.14), wood, mtx(q.x, gy + h / 2 - 0.1, q.z, rnd()));
    a.world.collision.addBlocker({ x: q.x, z: q.z, r: 0.12, y0: gy, y1: gy + h });
    if (wells.includes(i)) a.build.batch.add(G.box(0.26, 0.22, 0.26, 0.02), wood, mtx(q.x, gy + h + 0.0, q.z));
    if (!on(i)) continue;
    const b = birdMesh();
    const home = new THREE.Vector3(q.x + (wells.includes(i) ? 0.1 : 0), gy + h - 0.02 + (wells.includes(i) ? 0.13 : 0), q.z);
    b.position.copy(home);
    b.rotation.y = rnd() * 6.28;
    a.dynamic.add(b);
    birds.push({ m: b, home, ph: rnd() * 6.28 });
  }
  let away = 0, calm = 3;
  a.onUpdate((dt, t) => {
    const c = camOf(a);
    const near = Math.hypot(c.x - A.x, c.z - A.z) < scare;
    calm = near ? 0 : calm + dt;
    const target = near || calm < 2.5 ? 1 : 0;
    away += (target - away) * Math.min(1, dt * (target ? 1.6 : 0.5));
    for (const b of birds) {
      const ang = t * 0.9 + b.ph;
      const sky = new THREE.Vector3(A.x + Math.cos(ang) * 6, b.home.y + 7 + Math.sin(t * 1.3 + b.ph) * 0.6, A.z + Math.sin(ang) * 6);
      b.m.position.lerpVectors(b.home, sky, away);
      flap(b.m, t + b.ph, away > 0.02);
      if (away > 0.02) b.m.rotation.y = -ang;
    }
  });
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 2);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 4. stepping stones ─────────────────────────

/**
 * A sunken pool with a stone to step on over each cell. The path's stones hold; any other gives way
 * under you (and you drop into the water, to wade out by the steps). The wells are wide flat
 * stones with a ring cut in them. `ants`: ants walk the first `ants` cells of the path.
 */
export function stonesStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, ants = 0): Panel {
  const v = unit(far), u = rightOf(v);
  const cs = 1.3, n = Math.max(def.w, def.h), half = (n * cs) / 2;
  const rot = Math.atan2(-v.x, -v.z);
  const top = levelOver(a, A, half + 2) + 0.15;
  const bed = top - 1.0, wy = top - 0.3;
  // the banks around the pool, and its bed
  const bank = 1.6;
  for (const s of [-1, 1]) {
    floorSlab(a.build, stone, A.x + v.x * s * (half + bank / 2), top, A.z + v.z * s * (half + bank / 2), n * cs + 2 * bank, bank, rot, 1.6);
    floorSlab(a.build, stone, A.x + u.x * s * (half + bank / 2), top, A.z + u.z * s * (half + bank / 2), bank, n * cs, rot, 1.6);
  }
  floorSlab(a.build, mat('groveBed', { color: '#5b5240', roughness: 1, detail: 0.3, scale: 2 }), A.x, bed, A.z, n * cs, n * cs, rot, 0.6, 'water');
  // steps out of the water at two corners
  for (const s of [-1, 1]) {
    const q = { x: A.x + v.x * s * (half - 0.45) + u.x * s * (half - 0.45), z: A.z + v.z * s * (half - 0.45) + u.z * s * (half - 0.45) };
    floorSlab(a.build, stone, q.x, top - 0.5, q.z, 0.9, 0.9, rot, 0.5);
  }
  const water = new THREE.Mesh(flat(new THREE.PlaneGeometry(n * cs, n * cs)), new THREE.MeshStandardMaterial({ color: '#3f7f86', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.82 }));
  water.position.set(A.x, wy, A.z);
  water.rotation.y = rot;
  a.dynamic.add(water);
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const rnd = rand(def.id.length * 13 + 2);
  type St = { m: THREE.Mesh; floor: ReturnType<AreaCtx['world']['collision']['addFloor']>; q: V2; firm: boolean; sink: number; t: number };
  const stones: St[] = [];
  const sm = mat('groveStep', { color: '#8d8473', roughness: 0.9, detail: 0.3, scale: 1.5 });
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const well = wells.includes(i);
    const g = well ? G.cyl(cs * 0.56, cs * 0.6, top - bed, 18) : new THREE.CylinderGeometry(cs * 0.42, cs * 0.48, top - bed, 9);
    const m = new THREE.Mesh(g, sm);
    m.position.set(q.x, (top + bed) / 2 + 0.02, q.z);
    m.rotation.y = rnd() * 6.3;
    m.castShadow = m.receiveShadow = true;
    a.dynamic.add(m);
    if (well) stoneRing(a, stone, q, top + 0.01, cs * 0.3, 0.06, 0.04, 14);
    const floor = a.world.collision.addFloor({ x: q.x, z: q.z, hw: cs / 2, hd: cs / 2, rot, top: top + 0.02, bottom: bed, surface: 'stone' });
    stones.push({ m, floor, q, firm: on(i), sink: 0, t: 0 });
  }
  a.onUpdate((dt) => {
    const c = camOf(a);
    for (const s of stones) {
      if (s.firm) continue;
      const onIt = Math.hypot(c.x - s.q.x, c.z - s.q.z) < cs * 0.5 && Math.abs(c.y - 1.62 - top) < 0.25;
      if (onIt && s.t <= 0) { s.t = 4; audio.soundAt('splash', s.q.x, top, s.q.z); }
      if (s.t > 0) {
        s.t -= dt;
        s.sink = Math.min(1, s.sink + dt * 3);
        if (s.sink > 0.35) s.floor.enabled = false;
      } else if (s.sink > 0) {
        s.sink = Math.max(0, s.sink - dt * 0.8);
        if (s.sink === 0) s.floor.enabled = true;
      }
      s.m.position.y = (top + bed) / 2 + 0.02 - s.sink * 0.7;
    }
  });
  if (ants > 0) antTrail(a, pathOrder(def).slice(0, ants).map((i) => { const q = cellPos(def, at, i); return new THREE.Vector3(q.x, top + 0.025, q.z); }), 40);
  a.exclude(A.x, A.z, half + bank + 1);
  return lonePanel(a, def, group, P, face, top);
}

// ───────────────────────── 5. ants ─────────────────────────

/** tiny ants walking a route back and forth (wiggling a little); one InstancedMesh */
function antTrail(a: AreaCtx, route: THREE.Vector3[], count: number, size = 1) {
  const seg: number[] = [0];
  for (let k = 1; k < route.length; k++) seg.push(seg[k - 1] + route[k].distanceTo(route[k - 1]));
  const L = seg[seg.length - 1];
  const geo = new THREE.BoxGeometry(0.022 * size, 0.012 * size, 0.05 * size);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#1c120c', roughness: 0.6 }), count);
  im.frustumCulled = false;
  a.dynamic.add(im);
  const rnd = rand(Math.round(route[0].x * 31 + route[0].z * 7));
  const ants = Array.from({ length: count }, (_, k) => ({ s: rnd() * L, dir: k % 2 ? 1 : -1, sp: 0.18 + rnd() * 0.1, side: (rnd() - 0.5) * 0.12 }));
  const p = new THREE.Vector3(), d = new THREE.Vector3();
  const cam = a.world.engine.camera.position;
  a.onUpdate((dt, t) => {
    if (Math.hypot(cam.x - route[0].x, cam.z - route[0].z) > 60) return;
    ants.forEach((an, k) => {
      an.s += an.dir * an.sp * dt;
      if (an.s > L) an.s -= L;
      if (an.s < 0) an.s += L;
      let j = 1;
      while (j < seg.length - 1 && seg[j] < an.s) j++;
      const f = (an.s - seg[j - 1]) / Math.max(1e-6, seg[j] - seg[j - 1]);
      p.lerpVectors(route[j - 1], route[j], f);
      d.subVectors(route[j], route[j - 1]).normalize();
      const w = an.side + Math.sin(t * 9 + k) * 0.015;
      im.setMatrixAt(k, mtx(p.x - d.z * w, p.y, p.z + d.x * w, Math.atan2(d.x * an.dir, d.z * an.dir)));
    });
    im.instanceMatrix.needsUpdate = true;
  });
}

/**
 * Two anthills on the forest floor, no floor or grid to say where to look; a thin trail of tiny ants
 * walks between them. Only someone looking down at the soil, close, sees it — and works out the
 * cells from the hills' spacing and the trail's turns.
 */
export function antsStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2): Panel {
  const v = unit(far);
  const cs = 1.0;
  const at = frame(def.w, def.h, A, v, cs);
  const { wells } = cellsOf(def);
  const dirt = mat('groveDirt', { color: '#6d5236', roughness: 1, detail: 0.4, scale: 3 });
  for (const i of wells) {
    const q = cellPos(def, at, i);
    const y = groundY(a, q.x, q.z);
    a.build.batch.add(G.cone(0.3, 0.2, 12), dirt, mtx(q.x, y + 0.08, q.z));
    const hole = new THREE.Mesh(flat(new THREE.CircleGeometry(0.04, 10)), new THREE.MeshBasicMaterial({ color: '#120b06' }));
    hole.position.set(q.x, y + 0.181, q.z);
    a.dynamic.add(hole);
  }
  antTrail(a, pathOrder(def).map((i) => { const q = cellPos(def, at, i); return new THREE.Vector3(q.x, groundY(a, q.x, q.z) + 0.012, q.z); }), 30, 0.45);
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 1);
  const panel = lonePanel(a, def, group, P, face);
  panel.view.root.userData.clue = { x: A.x - v.x * ((def.h * cs) / 2 + 0.6), z: A.z - v.z * ((def.h * cs) / 2 + 0.6), tx: A.x, tz: A.z, look: 'down' };
  return panel;
}

// ───────────────────────── 6. the trees that shed ─────────────────────────

/** falling leaves from a set of crowns (a Points cloud that keeps falling and starting again) */
function shedding(a: AreaCtx, crowns: THREE.Vector3[], groundAt: (x: number, z: number) => number, per = 10) {
  const count = crowns.length * per;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), seed = new Float32Array(count);
  const rnd = rand(count * 97 + 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const cr = crowns[Math.floor(i / per)];
    pos.set([cr.x + (rnd() - 0.5) * 1.6, cr.y - rnd() * (cr.y - groundAt(cr.x, cr.z)), cr.z + (rnd() - 0.5) * 1.6], i * 3);
    c.set(AUTUMN[i % AUTUMN.length]);
    col.set([c.r, c.g, c.b], i * 3);
    seed[i] = rnd() * 100;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false }));
  pts.frustumCulled = false;
  a.dynamic.add(pts);
  a.onUpdate((dt, t) => {
    for (let i = 0; i < count; i++) {
      const cr = crowns[Math.floor(i / per)];
      let y = pos[i * 3 + 1] - 0.6 * dt;
      pos[i * 3] += Math.sin(t * 0.7 + seed[i]) * dt * 0.5;
      pos[i * 3 + 2] += Math.cos(t * 0.5 + seed[i] * 1.3) * dt * 0.35;
      if (y < groundAt(pos[i * 3], pos[i * 3 + 2])) {
        y = cr.y - (seed[i] % 1) * 0.4;
        pos[i * 3] = cr.x + Math.sin(seed[i] * 7) * 0.8;
        pos[i * 3 + 2] = cr.z + Math.cos(seed[i] * 5) * 0.8;
      }
      pos[i * 3 + 1] = y;
    }
    geo.attributes.position.needsUpdate = true;
  });
}

/** a planted grove; only the path's trees are dropping their leaves */
export function shedStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material): Panel {
  const v = unit(far);
  const cs = 2.8;
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const crowns: THREE.Vector3[] = [];
  const rnd = rand(def.id.length * 5 + 9);
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const y = groundY(a, q.x, q.z);
    const t = tree(a, q, y, 3.6 + rnd() * 0.8, i * 31 + 7, (rnd() - 0.5) * 0.06, { x: rnd() - 0.5, z: rnd() - 0.5 });
    if (on(i)) crowns.push(t.crown);
    if (wells.includes(i)) wellRing(a, stone, q, y);
  }
  shedding(a, crowns, (x, z) => groundY(a, x, z), 4);
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 2);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 7. the leaning trees ─────────────────────────

/**
 * A planted grove where every tree leans. Each tree of the path leans towards the next one (the
 * last towards the one before); the others lean any which way — follow from a well.
 */
export function leanStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, rows?: [number, number], fromEnd = false): Panel {
  const v = unit(far);
  const cs = 2.7;
  const at = frame(def.w, def.h, A, v, cs);
  const { wells } = cellsOf(def);
  const order = pathOrder(def, fromEnd ? wells[1] : wells[0]);
  const next = new Map<number, number>();
  order.forEach((i, k) => next.set(i, k + 1 < order.length ? order[k + 1] : order[k - 1]));
  const rnd = rand(def.id.length * 11 + 4);
  const [r0, r1] = rows ?? [0, def.h - 1];
  for (let i = 0; i < def.w * def.h; i++) {
    const r = Math.floor(i / def.w);
    if (r < r0 || r > r1) continue;
    const q = cellPos(def, at, i);
    const y = groundY(a, q.x, q.z);
    let dir: V2;
    const nx = next.get(i);
    if (nx !== undefined) {
      const t = cellPos(def, at, nx);
      dir = { x: t.x - q.x, z: t.z - q.z };
    } else {
      const ang = Math.floor(rnd() * 8) * (Math.PI / 4);
      dir = { x: Math.cos(ang), z: Math.sin(ang) };
    }
    tree(a, q, y, 3.8 + rnd() * 0.6, i * 17 + 3, 0.12 + rnd() * 0.05, dir);
    if (wells.includes(i)) wellRing(a, stone, q, y);
  }
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 2);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 8. the squirrel ─────────────────────────

function squirrelMesh() {
  const g = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: '#a4521f', roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), fur);
  body.scale.set(0.9, 0.9, 1.5);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), fur);
  head.position.set(0, 0.07, 0.13);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), fur);
  tail.scale.set(0.8, 1.6, 0.8);
  tail.position.set(0, 0.13, -0.14);
  tail.rotation.x = -0.5;
  g.add(body, head, tail);
  return g;
}

/**
 * Stumps in a grid, two of them hollow (the wells). Every so often a squirrel pops out of one
 * hollow and runs to the other hopping stump to stump along the path — then hides again.
 * `shy`: it only comes out while nobody is within that many metres.
 */
export function squirrelStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, shy = 0, wood?: THREE.Material): Panel {
  const v = unit(far);
  const cs = 1.5;
  const at = frame(def.w, def.h, A, v, cs);
  const { wells } = cellsOf(def);
  const rnd = rand(def.id.length * 19 + 5);
  const tops = new Map<number, THREE.Vector3>();
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const y = groundY(a, q.x, q.z);
    const h = 0.4 + rnd() * 0.35;
    stump(a, q, y, h, 0.3 + rnd() * 0.06, wells.includes(i));
    tops.set(i, new THREE.Vector3(q.x, y + h, q.z));
  }
  const order = pathOrder(def);
  const s = squirrelMesh();
  s.visible = false;
  a.dynamic.add(s);
  const hop = 0.33, rest = 62, wait = 20;
  const runT = (order.length - 1) * hop;
  const cycle = rest + runT + wait + runT;
  let clock = rnd() * cycle, calm = 99;
  // (with `shy`, a few birds on posts nearby give the alarm: they fly up while you are close)
  if (shy > 0 && wood) {
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + 0.4;
      const q = { x: A.x + Math.cos(ang) * (def.w * cs * 0.75), z: A.z + Math.sin(ang) * (def.w * cs * 0.75) };
      const y = groundY(a, q.x, q.z);
      a.build.batch.add(G.box(0.14, 1.4, 0.14), wood, mtx(q.x, y + 0.6, q.z));
      const b = birdMesh('#3d3d46', '#9a9aa6');
      const home = new THREE.Vector3(q.x, y + 1.32, q.z);
      b.position.copy(home);
      a.dynamic.add(b);
      let up = 0;
      a.onUpdate((dt, t) => {
        up += ((calm < 3 ? 1 : 0) - up) * Math.min(1, dt * (calm < 3 ? 2 : 0.5));
        const ang2 = t * 1.1 + k * 1.6;
        b.position.lerpVectors(home, new THREE.Vector3(A.x + Math.cos(ang2) * 5, home.y + 6, A.z + Math.sin(ang2) * 5), up);
        flap(b, t + k, up > 0.02);
      });
    }
  }
  a.onUpdate((dt) => {
    const c = camOf(a);
    if (shy > 0) calm = Math.hypot(c.x - A.x, c.z - A.z) < shy ? 0 : calm + dt;
    // (while scared it stays in its hole: the clock waits at the start of the rest)
    if (shy > 0 && calm < 3 && clock % cycle < rest) { s.visible = false; return; }
    clock += dt;
    const k = clock % cycle;
    let route: number[] | null = null, tt = 0;
    if (k >= rest && k < rest + runT) { route = order; tt = k - rest; }
    else if (k >= rest + runT + wait && k < cycle) { route = [...order].reverse(); tt = k - rest - runT - wait; }
    s.visible = !!route;
    if (!route) return;
    const j = Math.min(route.length - 2, Math.floor(tt / hop));
    const f = (tt - j * hop) / hop;
    const p0 = tops.get(route[j])!, p1 = tops.get(route[j + 1])!;
    s.position.lerpVectors(p0, p1, f);
    s.position.y += Math.sin(f * Math.PI) * 0.35 + 0.08;
    s.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);
  });
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 2);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 9. fireflies ─────────────────────────

/** a soft round dot texture for glowing specks */
let dotTex: THREE.Texture | null = null;
function glowDot() {
  if (dotTex) return dotTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const g = cv.getContext('2d')!;
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.35, 'rgba(255,255,255,0.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 32, 32);
  dotTex = new THREE.CanvasTexture(cv);
  return dotTex;
}

/** fireflies hovering over some points; each lights for a moment now and then */
function fireflies(a: AreaCtx, spots: THREE.Vector3[], per = 2) {
  const count = spots.length * per;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.13, map: glowDot(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  pts.frustumCulled = false;
  a.dynamic.add(pts);
  const rnd = rand(count * 13 + 1);
  const fl = Array.from({ length: count }, () => ({ next: rnd() * 6, on: 0, ph: rnd() * 6.3 }));
  a.onUpdate((dt, t) => {
    for (let i = 0; i < count; i++) {
      const s = spots[Math.floor(i / per)], f = fl[i];
      pos.set([s.x + Math.sin(t * 0.6 + f.ph) * 0.3, s.y + 0.25 + Math.sin(t * 0.9 + f.ph * 2) * 0.15, s.z + Math.cos(t * 0.5 + f.ph) * 0.3], i * 3);
      f.next -= dt;
      if (f.next <= 0) { f.on = 0.3; f.next = 6 + rnd() * 9; }
      f.on = Math.max(0, f.on - dt);
      const k = Math.min(1, f.on / 0.15);
      col.set([1.6 * k, 2.0 * k, 0.5 * k], i * 3);
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  });
}

/** bushes in a grid; fireflies blink, rarely, over the path's ones */
export function firefliesStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material): Panel {
  const v = unit(far);
  const cs = 1.5;
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const spots: THREE.Vector3[] = [];
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const y = groundY(a, q.x, q.z);
    bush(a, q, y, i * 7 + 1);
    if (wells.includes(i)) wellRing(a, stone, q, y, 0.6);
    if (on(i)) spots.push(new THREE.Vector3(q.x, y + 0.7, q.z));
  }
  fireflies(a, spots, 1);
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 2);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 10. frogs (heard) ─────────────────────────

/** a pond of lily pads; now and then a frog climbs up onto one of the path's pads, croaks and slips back. `fog`: a ground fog lies on it */
export function frogsStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, fog = false): Panel {
  const v = unit(far);
  const cs = 1.25, n = Math.max(def.w, def.h), half = (n * cs) / 2;
  const rot = Math.atan2(-v.x, -v.z);
  const wy = levelOver(a, A, half + 1) - 0.1;
  floorSlab(a.build, mat('groveBed', { color: '#5b5240', roughness: 1, detail: 0.3, scale: 2 }), A.x, wy - 0.6, A.z, n * cs + 1.2, n * cs + 1.2, rot, 0.4);
  const water = new THREE.Mesh(flat(new THREE.PlaneGeometry(n * cs + 1.2, n * cs + 1.2)), new THREE.MeshStandardMaterial({ color: '#35666b', roughness: 0.08, metalness: 0.25 }));
  water.position.set(A.x, wy, A.z);
  water.rotation.y = rot;
  a.dynamic.add(water);
  // reeds and stones around it, and nothing to walk on
  const u = rightOf(v);
  for (const s of [-1, 1]) {
    a.build.batch.add(G.box(n * cs + 1.8, 0.3, 0.3, 0.04), stone, mtx(A.x + v.x * s * (half + 0.75), wy + 0.05, A.z + v.z * s * (half + 0.75), rot));
    a.build.batch.add(G.box(0.3, 0.3, n * cs + 1.2, 0.04), stone, mtx(A.x + u.x * s * (half + 0.75), wy + 0.05, A.z + u.z * s * (half + 0.75), rot));
  }
  a.world.collision.addBlocker({ x: A.x, z: A.z, hw: half + 0.9, hd: half + 0.9, rot, y0: wy - 1, y1: wy + 0.3 });
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const rnd = rand(def.id.length * 23 + 1);
  const pad = new THREE.CircleGeometry(0.38, 16, 0.3, Math.PI * 2 - 0.3);
  const padM = new THREE.MeshStandardMaterial({ color: '#4f7a2e', roughness: 0.6, side: THREE.DoubleSide });
  const croakers: { q: V2; next: number; frog: THREE.Group; up: number }[] = [];
  const frogM = new THREE.MeshStandardMaterial({ color: '#5f7d33', roughness: 0.6 });
  const makeFrog = () => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), frogM);
    body.scale.set(1, 0.6, 1.2);
    const eyeG = new THREE.SphereGeometry(0.025, 8, 6);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(eyeG, frogM); e.position.set(s * 0.045, 0.05, 0.06); g.add(e); }
    g.add(body);
    g.visible = false;
    return g;
  };
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const m = new THREE.Mesh(flat(pad.clone()), padM);
    m.position.set(q.x + (rnd() - 0.5) * 0.15, wy + 0.012, q.z + (rnd() - 0.5) * 0.15);
    m.rotation.y = rnd() * 6.3;
    a.dynamic.add(m);
    if (wells.includes(i)) {
      // a white water-lily stands on the wells' pads
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 8, 1, true), new THREE.MeshStandardMaterial({ color: '#f4eee6', roughness: 0.6, side: THREE.DoubleSide }));
      fl.position.set(q.x, wy + (fog ? 1.05 : 0.1), q.z);
      fl.rotation.x = Math.PI;
      a.dynamic.add(fl);
      if (fog) a.build.batch.add(G.cyl(0.015, 0.015, 1.0, 4), padM, mtx(q.x, wy + 0.5, q.z));
    }
    if (on(i)) { const frog = makeFrog(); a.dynamic.add(frog); croakers.push({ q, next: 2 + rnd() * 12, frog, up: 0 }); }
  }
  const cam = camOf(a);
  a.onUpdate((dt) => {
    if (Math.hypot(cam.x - A.x, cam.z - A.z) > 30) return;
    // now and then a frog climbs up onto its pad (and croaks), then slips back into the water
    for (const f of croakers) {
      f.next -= dt;
      if (f.next <= 0) { f.next = 9 + rnd() * 14; f.up = 2.2; audio.soundAt('frog', f.q.x, wy + 0.05, f.q.z); }
      f.up = Math.max(0, f.up - dt);
      f.frog.visible = f.up > 0;
      if (f.up > 0) f.frog.position.set(f.q.x, wy + 0.03 + Math.min(1, f.up * 3, (2.2 - f.up) * 6) * 0.04, f.q.z);
    }
  });
  if (fog) groundFog(a, A, v, n * cs + 1.4, wy + 0.05, def, null);
  a.exclude(A.x, A.z, half + 2);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 11. the flock ─────────────────────────

/**
 * Now and then a flock flies over, high, in the path's formation (row 0 leading, the wells two
 * white birds). With `rows`, only those rows of the path fly in it.
 */
export function flock(a: AreaCtx, def: PuzzleDef, A: V2, dir: V2, height: number, rows?: [number, number]) {
  const d = unit(dir), r = rightOf(d);
  const cs = 2.2;
  const { on, wells } = cellsOf(def);
  const [r0, r1] = rows ?? [0, def.h - 1];
  const birds: { m: THREE.Group; off: V2 }[] = [];
  for (let i = 0; i < def.w * def.h; i++) {
    const row = Math.floor(i / def.w), col = i % def.w;
    if (!on(i) || row < r0 || row > r1) continue;
    const b = birdMesh(wells.includes(i) ? '#f2f0ea' : '#2a2626', wells.includes(i) ? '#f2f0ea' : '#3a3434');
    b.scale.setScalar(4);
    b.visible = false;
    a.dynamic.add(b);
    // (row 0 at the front of the flock)
    birds.push({ m: b, off: { x: d.x * ((def.h - 1) / 2 - row) * cs + r.x * (col - (def.w - 1) / 2) * cs, z: d.z * ((def.h - 1) / 2 - row) * cs + r.z * (col - (def.w - 1) / 2) * cs } });
  }
  const span = 170, speed = 9, period = 150;
  const gy = groundY(a, A.x, A.z) + height;
  let clock = 20;
  a.onUpdate((dt, t) => {
    clock += dt;
    const k = clock % period;
    const s = k * speed - span / 2;
    const fly = s < span / 2;
    for (const b of birds) {
      b.m.visible = fly;
      if (!fly) continue;
      b.m.position.set(A.x + d.x * s + b.off.x, gy + Math.sin(t * 2 + b.off.x) * 0.2, A.z + d.z * s + b.off.z);
      b.m.rotation.y = Math.atan2(d.x, d.z);
      flap(b.m, t + b.off.z, Math.sin(t * 1.3 + b.off.x) > -0.3);
    }
  });
}

export function flockStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, dir: V2): Panel {
  flock(a, def, A, dir, 34);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 12. rubbed bark ─────────────────────────

/** a stand of trees; a deer has rubbed the bark of the path's trees pale at its height (moss and knots elsewhere) */
export function barkStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material): Panel {
  const v = unit(far);
  const cs = 2.4;
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const rnd = rand(def.id.length * 29 + 3);
  const pale = new THREE.MeshStandardMaterial({ color: '#9c8160', roughness: 0.9 });
  const mossM = new THREE.MeshStandardMaterial({ color: '#4b5a26', roughness: 1 });
  const knot = new THREE.MeshStandardMaterial({ color: '#3e2c1f', roughness: 1 });
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const y = groundY(a, q.x, q.z);
    tree(a, q, y, 4 + rnd() * 0.8, i * 13 + 5);
    if (wells.includes(i)) wellRing(a, stone, q, y);
    const side = rnd() * 6.3;
    // (a patch on the trunk, facing some way: rubbed pale, or moss, or a dark knot)
    const kind = on(i) ? 'rub' : rnd() < 0.55 ? 'moss' : rnd() < 0.8 ? 'knot' : 'none';
    if (kind === 'none') continue;
    const h0 = kind === 'rub' ? 0.85 + rnd() * 0.2 : 0.4 + rnd() * 1.6;
    const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.215, kind === 'rub' ? 0.28 : 0.3, 10, 1, true, 0, kind === 'rub' ? 1.0 : 1.2), kind === 'rub' ? pale : kind === 'moss' ? mossM : knot);
    patch.position.set(q.x, y + h0, q.z);
    patch.rotation.y = side;
    a.dynamic.add(patch);
  }
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 2);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 13. drips ─────────────────────────

/** ripples spreading on some puddles, from drops falling out of the canopy */
function drips(a: AreaCtx, spots: THREE.Vector3[]) {
  const ringG = flat(new THREE.RingGeometry(0.85, 1, 24));
  const rnd = rand(spots.length * 41 + 7);
  const items = spots.map((p) => {
    const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: '#dfeef0', transparent: true, opacity: 0, depthWrite: false }));
    m.position.set(p.x, p.y + 0.004, p.z);
    a.dynamic.add(m);
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), new THREE.MeshBasicMaterial({ color: '#cfe6ea', transparent: true, opacity: 0.8 }));
    drop.visible = false;
    a.dynamic.add(drop);
    return { m, drop, p, t: rnd() * 3, next: 1 + rnd() * 3 };
  });
  a.onUpdate((dt) => {
    for (const it of items) {
      it.next -= dt;
      if (it.next <= 0) { it.next = 5 + rnd() * 7; it.t = -0.5; }
      it.t += dt;
      if (it.t < 0) { it.drop.visible = true; it.drop.position.set(it.p.x, it.p.y + (-it.t / 0.5) * 2.5, it.p.z); }
      else it.drop.visible = false;
      const k = Math.max(0, it.t);
      const s = 0.05 + k * 0.5;
      it.m.scale.setScalar(s);
      (it.m.material as THREE.MeshBasicMaterial).opacity = it.t >= 0 && it.t < 1 ? 0.4 * (1 - it.t) : 0;
    }
  });
}

/** puddles in a grid under the trees; drops fall only into the path's puddles */
export function dripsStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material): Panel {
  const v = unit(far);
  const cs = 1.3;
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const spots: THREE.Vector3[] = [];
  const pud = new THREE.MeshStandardMaterial({ color: '#4d6b6e', roughness: 0.05, metalness: 0.3 });
  const rnd = rand(def.id.length * 37 + 2);
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const y = groundY(a, q.x, q.z) + 0.03;
    const m = new THREE.Mesh(flat(new THREE.CircleGeometry(0.38 + rnd() * 0.08, 18)), pud);
    m.position.set(q.x, y, q.z);
    a.dynamic.add(m);
    if (wells.includes(i)) stoneRing(a, stone, q, y - 0.05, 0.5, 0.12, 0.1, 12);
    if (on(i)) spots.push(new THREE.Vector3(q.x, y, q.z));
  }
  drips(a, spots);
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 1.5);
  const panel = lonePanel(a, def, group, P, face);
  panel.view.root.userData.clue = { x: A.x - v.x * ((def.h * cs) / 2 + 1), z: A.z - v.z * ((def.h * cs) / 2 + 1), tx: A.x, tz: A.z, look: 'down' };
  return panel;
}

/**
 * Puddles where both drops and fireflies come — but some puddles get only drops and some only
 * fireflies: the path is where both are.
 */
export function dripsAndFliesStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material): Panel {
  const v = unit(far);
  const cs = 1.3;
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const pud = new THREE.MeshStandardMaterial({ color: '#4d6b6e', roughness: 0.05, metalness: 0.3 });
  const rnd = rand(def.id.length * 43 + 5);
  const dropAt: THREE.Vector3[] = [], flyAt: THREE.Vector3[] = [];
  for (let i = 0; i < def.w * def.h; i++) {
    const q = cellPos(def, at, i);
    const y = groundY(a, q.x, q.z) + 0.03;
    const m = new THREE.Mesh(flat(new THREE.CircleGeometry(0.38 + rnd() * 0.08, 18)), pud);
    m.position.set(q.x, y, q.z);
    a.dynamic.add(m);
    if (wells.includes(i)) stoneRing(a, stone, q, y - 0.05, 0.5, 0.12, 0.1, 12);
    const p = new THREE.Vector3(q.x, y, q.z);
    if (on(i)) { dropAt.push(p); flyAt.push(p.clone().setY(y + 0.2)); }
    else if (rnd() < 0.35) dropAt.push(p);
    else if (rnd() < 0.45) flyAt.push(p.clone().setY(y + 0.2));
  }
  drips(a, dropAt);
  fireflies(a, flyAt, 1);
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 1.5);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── 14. ground fog ─────────────────────────

const fogVert = /* glsl */ `
varying vec2 vUv;
varying vec3 vW;
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const fogFrag = /* glsl */ `
uniform sampler2D uHole;
uniform float uTime, uLayer;
varying vec2 vUv;
varying vec3 vW;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main() {
  vec2 p = vW.xz * 0.55 + vec2(uTime * 0.05, uTime * 0.03) + uLayer * 7.0;
  float n = noise(p) * 0.6 + noise(p * 2.3) * 0.4;
  float hole = texture2D(uHole, vUv).r;
  float edge = smoothstep(0.0, 0.12, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
  float a = (0.28 + 0.24 * n) * (1.0 - 0.35 * hole) * edge;
  gl_FragColor = vec4(vec3(0.93, 0.92, 0.9), a);
}`;

/**
 * A low fog over a square, in a few layers; thinner where `def`'s path runs (if `thin` is given:
 * the cells marked thin) — or, with thin = null, even everywhere (it only hides).
 */
function groundFog(a: AreaCtx, A: V2, v: V2, size: number, y: number, def: PuzzleDef, thin: number[] | null) {
  const px = 32, w = def.w, h = def.h, n = Math.max(w, h);
  const cv = document.createElement('canvas');
  cv.width = cv.height = n * px;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, cv.width, cv.height);
  g.filter = 'blur(6px)';
  g.fillStyle = '#fff';
  for (const i of thin ?? []) g.fillRect((i % w) * px + 3, Math.floor(i / w) * px + 3, px - 6, px - 6);
  const tex = new THREE.CanvasTexture(cv);
  const u = { uHole: { value: tex }, uTime: { value: 0 }, uLayer: { value: 0 } };
  // (the texture's top row is row 0, towards `far`: lay the plane with its top edge that way)
  const rot = Math.atan2(-v.x, -v.z);
  const mats: THREE.ShaderMaterial[] = [];
  for (let k = 0; k < 4; k++) {
    const m = new THREE.ShaderMaterial({ uniforms: { ...u, uLayer: { value: k } }, vertexShader: fogVert, fragmentShader: fogFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    mats.push(m);
    const pl = new THREE.Mesh(flat(new THREE.PlaneGeometry(size, size)), m);
    pl.position.set(A.x, y + 0.18 + k * 0.22, A.z);
    pl.rotation.y = rot;
    pl.renderOrder = 3;
    a.dynamic.add(pl);
  }
  a.onUpdate((_, t) => mats.forEach((m) => (m.uniforms.uTime.value = t)));
}

/** a meadow in a hollow under a low fog, thinner over the path (water runs below it, warmer) */
export function fogStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material): Panel {
  const v = unit(far);
  const cs = 1.4, n = Math.max(def.w, def.h);
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  const gy = levelOver(a, A, n * cs / 2) + 0.02;
  floorSlab(a.build, mat('groveMoss', { color: '#5f6b2e', roughness: 1, detail: 0.35, scale: 2.5 }), A.x, gy, A.z, n * cs + 1, n * cs + 1, Math.atan2(-v.x, -v.z), 1.2, 'grass');
  for (const i of wells) wellMouth(a, stone, cellPos(def, at, i), gy, 0.3);
  const thin = [...Array(def.w * def.h).keys()].filter((i) => on(i) && !wells.includes(i));
  groundFog(a, A, v, n * cs, gy, def, thin);
  a.exclude(A.x, A.z, n * cs / 2 + 1.5);
  return lonePanel(a, def, group, P, face);
}

