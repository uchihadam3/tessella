/**
 * The Windmill Vale's stations — "the wind and the loom". The mills drive a weaving house; the path
 * is in the weaving:
 *
 *   cards   punched cards of a loom: a card a row, a hole a cell of the path, a brass eyelet a well;
 *           the clipped corner is top left when the card is read the right way (a card lying face
 *           down shows it top right, and its holes mirrored); notches on its bottom edge count its
 *           row (one notch = the first row). Hung in order, fed one at a time through a loom, blown
 *           about the vale.
 *   cloth   woven cloth on a line: the front is embroidered with a pattern that means nothing (or a
 *           path that is wrong); the path's thread shows on the back — mirrored, as seen from behind;
 *           a fold or a pinned rag covers part of it ('?').
 *   gears   a mill's gear train on a timber wall: gears on the front plane (brass), the back plane
 *           (iron), or both on one axle; side by side on the same plane they mesh; the sails' shaft
 *           and the millstone's are the wells; an empty axle ('?') lost its gear.
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import { G, mtx } from '../arch';
import { M, mat } from '../materials';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { type V2, unit, lonePanel, cellsOf, rand } from './desert';

const cardM = () => mat('vCard', { color: '#d9c08f', roughness: 0.85, detail: 0.15, scale: 3 });
const HOLE = new THREE.MeshBasicMaterial({ color: '#17110b' });
const holeM = () => HOLE;

/** a still object put into the area's merged geometry (few draw calls), not drawn on its own */
function bake(a: AreaCtx, o: THREE.Object3D) {
  o.updateMatrixWorld(true);
  o.traverse((m) => { const mm = m as THREE.Mesh; if (mm.isMesh) a.build.batch.add(mm.geometry, mm.material as THREE.Material, mm.matrixWorld); });
}
const brassM = () => mat('vBrass', { color: '#e0b04a', roughness: 0.35, metalness: 0.6, detail: 0.1, scale: 2 });
const ironM = () => mat('vIron', { color: '#8e9aa6', roughness: 0.45, metalness: 0.55, detail: 0.15, scale: 2 });
const timberM = () => mat('vTimber', { color: '#5a4029', roughness: 0.85, detail: 0.25, scale: 1.2, pattern: 'grain' });

// ───────────────────────── a punched card ─────────────────────────

/**
 * One card: row `r` of the drawing, `cs` a cell, lying in its own x (columns) / y (up) plane, front
 * towards +z. The clipped corner top left; notches on the bottom edge (r+1); holes through.
 */
export function cardMesh(def: PuzzleDef, r: number, cs = 0.26): THREE.Group {
  const g = new THREE.Group();
  const w = def.w, W = w * cs + cs * 0.6, H = cs * 1.5;
  const k = cs * 0.45;
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2, -H / 2); shape.lineTo(W / 2, -H / 2); shape.lineTo(W / 2, H / 2); shape.lineTo(-W / 2 + k, H / 2); shape.lineTo(-W / 2, H / 2 - k); shape.lineTo(-W / 2, -H / 2);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }).translate(0, 0, -0.006), cardM());
  body.castShadow = true;
  g.add(body);
  const { on, wells } = cellsOf(def);
  const hole = new THREE.CircleGeometry(cs * 0.28, 12);
  const eye = new THREE.RingGeometry(cs * 0.2, cs * 0.36, 16);
  const notch = new THREE.PlaneGeometry(cs * 0.16, cs * 0.22);
  for (const side of [1, -1]) {
    const z = side * 0.0075;
    const put = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number) => {
      const mm = new THREE.Mesh(geo, m);
      mm.position.set(x, y, z);
      if (side < 0) mm.rotation.y = Math.PI;
      g.add(mm);
    };
    for (let c = 0; c < w; c++) {
      const i = r * w + c;
      const x = (c - (w - 1) / 2) * cs;
      if (wells.includes(i)) { put(hole, holeM(), x, 0); put(eye, brassM(), x, 0); }
      else if (on(i)) put(hole, holeM(), x, 0);
    }
    // the notches: one for the first row, two for the second…
    for (let n = 0; n <= r; n++) put(notch, holeM(), -W / 2 + cs * 0.5 + n * cs * 0.32, -H / 2 + cs * 0.1);
  }
  return g;
}

/** the cards of the drawing hung one under the other on a rack at C, facing `toward` (in order) */
export function cardRack(a: AreaCtx, def: PuzzleDef, C: V2, toward: V2, cs = 0.3) {
  const t = unit(toward), rot = Math.atan2(t.x, t.z);
  const y0 = a.y(C.x, C.z);
  const H = def.h * cs * 1.7 + 0.6;
  const W = def.w * cs + 0.8;
  for (const s of [-1, 1]) a.build.batch.add(G.box(0.12, H + 1.2, 0.12), timberM(), mtx(C.x + Math.cos(rot) * s * W / 2, y0 + (H + 1.2) / 2, C.z - Math.sin(rot) * s * W / 2));
  a.build.batch.add(G.box(W + 0.3, 0.1, 0.1), timberM(), mtx(C.x, y0 + H + 1.15, C.z, rot));
  a.world.collision.addBlocker({ x: C.x, z: C.z, hw: W / 2 + 0.1, hd: 0.15, rot, y0: y0 - 1, y1: y0 + H + 1.2 });
  for (let r = 0; r < def.h; r++) {
    const card = cardMesh(def, r, cs);
    card.position.set(C.x, y0 + H + 0.9 - (r + 0.5) * cs * 1.7, C.z);
    card.rotation.y = rot;
    bake(a, card);
  }
  a.exclude(C.x, C.z, 3);
}

/** cards lying about: spots[r] for row r (null: that card is missing); 'F' in flips: face down */
export function scatterCards(a: AreaCtx, def: PuzzleDef, spots: (V2 | null)[], flips = '', cs = 0.3) {
  const rnd = rand(def.id.length * 29);
  spots.forEach((q, r) => {
    if (!q) return;
    const card = cardMesh(def, r, cs);
    const y = a.y(q.x, q.z);
    // lying on the grass, turned any way; face down if flipped
    card.rotation.set(-Math.PI / 2 + (flips[r] === 'F' ? Math.PI : 0), 0, rnd() * Math.PI * 2);
    card.position.set(q.x, y + 0.05, q.z);
    bake(a, card);
    a.exclude(q.x, q.z, 1.6);
  });
}

/** a loom at C facing `toward`: it feeds the given rows' cards past its reading head, one at a time */
export function loom(a: AreaCtx, def: PuzzleDef, C: V2, toward: V2, rows: number[], period = 2.8, cs = 0.34) {
  const t = unit(toward), rot = Math.atan2(t.x, t.z);
  const y0 = a.y(C.x, C.z);
  const W = def.w * cs + 1.0;
  const tm = timberM();
  for (const s of [-1, 1]) for (const d of [-0.7, 0.7]) a.build.batch.add(G.box(0.16, 2.4, 0.16), tm, mtx(C.x + Math.cos(rot) * s * W / 2 - t.x * d, y0 + 1.2, C.z - Math.sin(rot) * s * W / 2 - t.z * d));
  for (const h of [0.9, 2.35]) for (const d of [-0.7, 0.7]) a.build.batch.add(G.box(W + 0.2, 0.12, 0.12), tm, mtx(C.x - t.x * d, y0 + h, C.z - t.z * d, rot));
  // the warp: threads running back from the head
  for (let k = 0; k < 24; k++) {
    const x = (k / 23 - 0.5) * (W - 0.4);
    a.build.batch.add(G.box(0.012, 0.012, 1.4), mat('vWarp', { color: '#efe6d2', roughness: 1 }), mtx(C.x + Math.cos(rot) * x, y0 + 1.0, C.z - Math.sin(rot) * x, rot));
  }
  a.world.collision.addBlocker({ x: C.x, z: C.z, hw: W / 2 + 0.2, hd: 0.9, rot, y0: y0 - 1, y1: y0 + 2.5 });
  a.exclude(C.x, C.z, 3.5);
  // the reading head: the current card stands in it
  const cards = rows.map((r) => {
    const c = cardMesh(def, r, cs);
    c.position.set(C.x + t.x * 0.75, y0 + 1.7, C.z + t.z * 0.75);
    c.rotation.y = rot;
    c.visible = false;
    a.dynamic.add(c);
    return c;
  });
  // the stack of cards waiting, behind
  for (let k = 0; k < 6; k++) a.build.batch.add(G.box(def.w * cs + 0.2, 0.012, cs * 1.5), cardM(), mtx(C.x - t.x * 0.4, y0 + 2.45 + k * 0.02, C.z - t.z * 0.4, rot));
  a.onUpdate((dt, time) => {
    const k = Math.floor((time + def.id.length) / period) % (rows.length + 1);
    // (one empty beat after the last card: the chain begins again)
    cards.forEach((c, j) => (c.visible = j === k));
  });
}

// ───────────────────────── the cloth on the line ─────────────────────────

/** a drawing (rows '/') as a woven texture: lit cells as thick dark-red thread, wells as rings */
function weaveTexture(rows: string[], mirror: boolean, cover?: string, base = '#e8dcc2', thread = '#7a1f2b'): THREE.Texture {
  const px = 48, h = rows.length, w = rows[0].length;
  const cv = document.createElement('canvas');
  cv.width = w * px + px; cv.height = h * px + px;
  const g = cv.getContext('2d')!;
  g.fillStyle = base; g.fillRect(0, 0, cv.width, cv.height);
  // the weave's grain
  g.strokeStyle = 'rgba(0,0,0,0.06)';
  for (let k = 0; k < cv.width; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, cv.height); g.stroke(); }
  for (let k = 0; k < cv.height; k += 4) { g.beginPath(); g.moveTo(0, k); g.lineTo(cv.width, k); g.stroke(); }
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const ch = rows[r][c];
    const cc = mirror ? w - 1 - c : c;
    const x = px / 2 + cc * px, y = px / 2 + r * px;
    if (ch === 'W') { g.strokeStyle = thread; g.lineWidth = 7; g.beginPath(); g.arc(x + px / 2, y + px / 2, px * 0.3, 0, Math.PI * 2); g.stroke(); }
    else if (ch === '1') {
      g.fillStyle = thread; g.fillRect(x + 4, y + 4, px - 8, px - 8);
      g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1;
      for (let k = 6; k < px - 6; k += 5) { g.beginPath(); g.moveTo(x + 4, y + k); g.lineTo(x + px - 4, y + k); g.stroke(); }
    }
  }
  if (cover) for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (cover[r * w + c] === '?') {
    const cc = mirror ? w - 1 - c : c;
    g.fillStyle = '#b9a98a'; g.fillRect(px / 2 + cc * px - 3, px / 2 + r * px - 3, px + 6, px + 6);
    g.strokeStyle = '#8c7a5a'; g.lineWidth = 2; g.strokeRect(px / 2 + cc * px - 3, px / 2 + r * px - 3, px + 6, px + 6);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface ClothOpts {
  /** what the front shows: an embroidered pattern or a wrong path (rows '/') */
  front: string;
  /** '?': covered on the back (a fold, a pinned rag) */
  seen?: string;
  cs?: number;
}

/** the drawing woven into a cloth on a line between two posts at C; the front faces `toward` */
export function clothLine(a: AreaCtx, def: PuzzleDef, C: V2, toward: V2, o: ClothOpts) {
  const t = unit(toward), rot = Math.atan2(t.x, t.z);
  const cs = o.cs ?? 0.42, w = def.w, h = def.h;
  const W = (w + 1) * cs, H = (h + 1) * cs;
  const y0 = a.y(C.x, C.z);
  const top = y0 + H + 0.6;
  for (const s of [-1, 1]) a.build.batch.add(G.box(0.12, top - y0 + 0.2, 0.12), timberM(), mtx(C.x + Math.cos(rot) * s * (W / 2 + 0.4), y0 + (top - y0 + 0.2) / 2, C.z - Math.sin(rot) * s * (W / 2 + 0.4)));
  a.build.batch.add(G.box(W + 0.9, 0.025, 0.025), M.iron(), mtx(C.x, top, C.z, rot));
  const flatT = (def.target ?? '').replace(/\//g, '');
  const truth = Array.from({ length: h }, (_, ri) => [...flatT.slice(ri * w, ri * w + w)].map((ch, ci) => (def.cells[ri * w + ci].glyph?.kind === 'well' ? 'W' : ch)).join(''));
  const front = o.front.split('/');
  const geo = new THREE.PlaneGeometry(W, H, 6, 6);
  const fm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: weaveTexture(front, false), roughness: 0.95, side: THREE.FrontSide }));
  // the back: the path's thread, mirrored as seen from behind
  const bm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: weaveTexture(truth, true, (o.seen ?? '').replace(/\//g, ''), '#ddd0b4', '#6b1a25'), roughness: 0.95, side: THREE.FrontSide }));
  bm.rotation.y = Math.PI;
  bm.position.z = -0.012;
  for (const m of [fm, bm]) { m.castShadow = false; m.receiveShadow = false; }
  const cloth = new THREE.Group();
  cloth.add(fm, bm);
  cloth.position.set(C.x, top - H / 2 - 0.02, C.z);
  cloth.rotation.y = rot;
  a.dynamic.add(cloth);
  a.world.collision.addBlocker({ x: C.x, z: C.z, hw: W / 2 + 0.5, hd: 0.15, rot, y0: y0 - 1, y1: top + 0.1 });
  a.exclude(C.x, C.z, W / 2 + 2);
  a.onUpdate((dt, time) => { cloth.rotation.x = 0.05 * Math.sin(time * 1.3 + C.x); });
}

/** a cloth, and its panel */
export function clothStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, C: V2, toward: V2, o: ClothOpts): Panel {
  clothLine(a, def, C, toward, o);
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── the gear train ─────────────────────────

/** a toothed gear (in its own x/y plane), radius r */
function gearGeo(r: number, teeth: number, thick: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const n = teeth * 2;
  for (let k = 0; k <= n; k++) {
    const ang = (k / n) * Math.PI * 2;
    const rr = k % 2 ? r : r * 0.86;
    const a0 = ang - Math.PI / n * 0.5, a1 = ang + Math.PI / n * 0.5;
    if (k === 0) s.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr); else s.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr);
    s.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, r * 0.14, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -thick / 2);
}

export interface GearOpts {
  /** the layout (rows '/'): a b x . ? and the wells A B X */
  lay: string;
  /** the wind blows: the gears meshed with the sails' shaft turn */
  motion?: boolean;
  cs?: number;
}

/** a timber wall at C facing `toward`, with the gear train on it; returns nothing */
export function gearWall(a: AreaCtx, def: PuzzleDef, C: V2, toward: V2, o: GearOpts) {
  const t = unit(toward), rot = Math.atan2(t.x, t.z);
  const cs = o.cs ?? 0.62, w = def.w, h = def.h;
  const rows = o.lay.split('/');
  const y0 = a.y(C.x, C.z);
  const W = w * cs + 1.2, H = h * cs + 1.6;
  const tm = timberM();
  a.build.batch.add(G.box(W, H, 0.3, 0.03), tm, mtx(C.x - t.x * 0.15, y0 + H / 2, C.z - t.z * 0.15, rot));
  a.world.collision.addBlocker({ x: C.x - t.x * 0.15, z: C.z - t.z * 0.15, hw: W / 2, hd: 0.2, rot, y0: y0 - 1, y1: y0 + H });
  a.exclude(C.x, C.z, W / 2 + 2);
  const right = { x: Math.cos(rot), z: -Math.sin(rot) };
  const at = (r: number, c: number, d: number) => ({ x: C.x + right.x * (c - (w - 1) / 2) * cs + t.x * d, y: y0 + 1.0 + (h - 0.5 - r) * cs, z: C.z + right.z * (c - (w - 1) / 2) * cs + t.z * d });
  const R = cs * 0.585;
  // (own geometries: the shared ones must not be turned)
  const axleGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8).rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(cs * 0.22, cs * 0.22, 0.2, 16).rotateX(Math.PI / 2);
  const geo = gearGeo(R, 10, 0.09);
  const spinning: { m: THREE.Object3D; dir: number }[] = [];
  // the gears meshed with the sails' shaft (for the motion)
  const turning = new Set<number>();
  const planes = (ch: string) => ({ a: 'a', b: 'b', x: 'ab', A: 'a', B: 'b', X: 'ab' } as Record<string, string>)[ch] ?? '';
  const flat = rows.join('');
  const { wells } = cellsOf(def);
  if (o.motion) {
    const src = wells[0];
    turning.add(src);
    for (let grow = true; grow;) {
      grow = false;
      for (const i of [...turning]) for (const j of [i - w, i + w, i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1]) {
        if (j < 0 || j >= w * h || turning.has(j)) continue;
        if ([...planes(flat[i])].some((c) => planes(flat[j]).includes(c))) { turning.add(j); grow = true; }
      }
    }
  }
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c, ch = rows[r][c];
    // the axle
    const ax = at(r, c, 0.12);
    a.build.batch.add(axleGeo, ironM(), mtx(ax.x, ax.y, ax.z, rot));
    if (ch === '.' || ch === '?') continue;
    const dir = (r + c) % 2 ? 1 : -1;
    const ps = planes(ch);
    for (const p of ps) {
      const d = p === 'a' ? 0.34 : 0.08;
      const q = at(r, c, d);
      const g = new THREE.Mesh(geo, p === 'a' ? brassM() : ironM());
      g.position.set(q.x, q.y, q.z);
      g.rotation.y = rot;
      g.castShadow = true;
      g.rotation.z = (r * 7 + c * 3) * 0.3;
      if (turning.has(i)) { a.dynamic.add(g); spinning.push({ m: g, dir }); }
      else bake(a, g);
    }
    if ('ABX'.includes(ch)) {
      // a well: the sails' shaft or the millstone's — a big hub
      const q = at(r, c, 0.46);
      const hub = new THREE.Mesh(hubGeo, mat('vHub', { color: '#2b2f33', roughness: 0.4, metalness: 0.8 }));
      hub.position.set(q.x, q.y, q.z);
      hub.rotation.y = rot;
      bake(a, hub);
    }
  }
  if (spinning.length) a.onUpdate((dt) => { for (const s of spinning) s.m.rotation.z += s.dir * dt * 0.9; });
}

/** a gear wall, and its panel */
export function gearStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, C: V2, toward: V2, o: GearOpts): Panel {
  gearWall(a, def, C, toward, o);
  return lonePanel(a, def, group, P, face);
}
