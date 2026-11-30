/**
 * The Mirror Lake's stations — "the still water keeps it":
 *
 *   bottom  the path's stones on the lake's bottom. Still water shows its bottom only to an eye
 *           looking down steeply — from a pier over it, a lookout, the island's tower; lower, it
 *           mirrors the sky. Mud clouds some cells ('?'). The wells: two posts out of the water.
 *   ice     a block of lake ice from the ice house, bubbles caught at several depths, each layer a
 *           drawing; the path is the deepest layer, level with the lines cut in the block's floor.
 *           Cracks hide some cells ('?').
 *   nets    the twin fishermen's two nets: the great fish tore through both; each net also has its
 *           own wear. Torn in both = the path; a mended mesh ('m') tells nothing.
 *
 * Grids: frame() — row 0 towards `far`, column 0 on the left looking along it.
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import { G, mtx, floorSlab, solidBox } from '../arch';
import { M, mat } from '../materials';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { type V2, frame, flat, unit, lonePanel, cellsOf, rand } from './desert';

const postM = () => mat('lkPost', { color: '#5b3d2a', roughness: 0.85, detail: 0.25, scale: 1.2, pattern: 'grain' });

// ───────────────────────── the bottom, seen from above ─────────────────────────

const bottomVert = /* glsl */ `
varying vec3 vW; varying vec2 vUv;
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const bottomFrag = /* glsl */ `
uniform sampler2D uMap;
varying vec3 vW; varying vec2 vUv;
void main() {
  vec3 V = normalize(cameraPosition - vW);
  // still water: from low it mirrors the sky; only a steep look goes through to the bottom
  float through = smoothstep(0.5, 0.72, V.y);
  vec4 c = texture2D(uMap, vUv);
  gl_FragColor = vec4(c.rgb * 0.8, c.a * through * 0.92);
}`;

/** the bottom's drawing: the path's stones; mud where '?' */
function bottomTexture(def: PuzzleDef, seen: string): THREE.Texture {
  const px = 64, w = def.w, h = def.h;
  const cv = document.createElement('canvas');
  cv.width = w * px; cv.height = h * px;
  const g = cv.getContext('2d')!;
  g.clearRect(0, 0, cv.width, cv.height);
  const { on } = cellsOf(def);
  const rnd = rand(def.id.length * 13);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c, x = c * px, y = r * px;
    if (seen[i] === '?') {
      for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(${70 + rnd() * 20},${55 + rnd() * 15},${35},${0.5 + rnd() * 0.3})`; g.beginPath(); g.arc(x + px * (0.2 + rnd() * 0.6), y + px * (0.2 + rnd() * 0.6), px * (0.25 + rnd() * 0.2), 0, Math.PI * 2); g.fill(); }
      continue;
    }
    if (!on(i)) continue;
    g.fillStyle = `rgb(${200 + rnd() * 20},${196 + rnd() * 20},${182 + rnd() * 20})`;
    g.beginPath();
    g.ellipse(x + px / 2, y + px / 2, px * 0.42, px * 0.38, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** the path's stones on the bottom under the water at A (level y), and posts for the wells */
export function bottomStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, y: number, o: { seen?: string; cs?: number } = {}): Panel {
  const cs = o.cs ?? 1.0, w = def.w, h = def.h;
  const v = unit(far), rot = Math.atan2(-v.x, -v.z);
  const m = new THREE.Mesh(flat(new THREE.PlaneGeometry(w * cs, h * cs)), new THREE.ShaderMaterial({ uniforms: { uMap: { value: bottomTexture(def, (o.seen ?? '').replace(/\//g, '')) } }, vertexShader: bottomVert, fragmentShader: bottomFrag, transparent: true, depthWrite: false }));
  m.position.set(A.x, y + 0.03, A.z);
  m.rotation.y = rot;
  m.renderOrder = 6;
  a.dynamic.add(m);
  const at = frame(w, h, A, v, cs);
  for (const i of cellsOf(def).wells) {
    const q = at(Math.floor(i / w), i % w);
    a.build.batch.add(G.cyl(0.13, 0.16, 2.4, 10), postM(), mtx(q.x, y - 0.6, q.z));
    a.build.batch.add(G.cyl(0.2, 0.2, 0.08, 12), M.iron(), mtx(q.x, y + 0.62, q.z));
  }
  return lonePanel(a, def, group, P, face);
}

/** a wooden lookout: a platform H over the ground at C, a ladder of steps going up from `back` */
export function lookout(a: AreaCtx, C: V2, back: V2, H: number, size = 3, baseY?: number) {
  const v = unit(back), rot = Math.atan2(-v.x, -v.z);
  const y = baseY ?? a.y(C.x, C.z);
  const wood = postM();
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const u = { x: -v.z, z: v.x };
    const p = { x: C.x + (u.x * sx + v.x * sz) * (size / 2 - 0.15), z: C.z + (u.z * sx + v.z * sz) * (size / 2 - 0.15) };
    a.build.batch.add(G.box(0.22, H + 1.4, 0.22), wood, mtx(p.x, y - 1.4 + (H + 1.4) / 2, p.z));
  }
  floorSlab(a.build, wood, C.x, y + H, C.z, size, size, rot, 0.2, 'wood');
  // a rail on three sides
  for (const [dx, dz, along] of [[0, -1, true], [1, 0, false], [-1, 0, false]] as [number, number, boolean][]) {
    const u = { x: -v.z, z: v.x };
    const cx = C.x + (u.x * dx + v.x * dz) * (size / 2 - 0.06), cz = C.z + (u.z * dx + v.z * dz) * (size / 2 - 0.06);
    a.build.batch.add(G.box(along ? size : 0.08, 0.08, along ? 0.08 : size), wood, mtx(cx, y + H + 0.95, cz, rot));
    a.world.collision.addBlocker({ x: cx, z: cz, hw: along ? size / 2 : 0.05, hd: along ? 0.05 : size / 2, rot, y0: y + H, y1: y + H + 1.0 });
  }
  const steps = Math.ceil(H / 0.25);
  const base = { x: C.x + v.x * (size / 2 + steps * 0.3), z: C.z + v.z * (size / 2 + steps * 0.3) };
  stairsWood(a, base, y, Math.atan2(v.x, v.z), 1.1, H / steps, 0.3, steps);
  a.exclude(C.x, C.z, size + 1);
}
function stairsWood(a: AreaCtx, b0: V2, y: number, ry: number, width: number, rise: number, run: number, steps: number) {
  const fx = -Math.sin(ry), fz = -Math.cos(ry);
  for (let i = 0; i < steps; i++) {
    const hh = rise * (i + 1);
    const px = b0.x + fx * run * (i + 0.5), pz = b0.z + fz * run * (i + 0.5);
    a.build.batch.add(G.box(width, 0.06, run), postM(), mtx(px, y + hh - 0.03, pz, ry));
  }
  const total = run * steps;
  a.world.collision.addFloor({ x: b0.x + fx * total / 2, z: b0.z + fz * total / 2, hw: width / 2, hd: total / 2, rot: ry, top: (_u: number, vv: number) => y + rise * steps * ((1 - vv) / 2) + rise * 0.5, bottom: y - 1, surface: 'wood' });
}

// ───────────────────────── the ice ─────────────────────────

export interface IceOpts {
  /** the shallower layers: other drawings (rows '/'), from the second-deepest up */
  layers: string[];
  /** '?': cracks */
  seen?: string;
  cs?: number;
}

/** a block of lake ice lying at C (row 0 towards `far`), bubbles caught in layers; the path's at the bottom */
export function iceBlock(a: AreaCtx, def: PuzzleDef, C: V2, far: V2, o: IceOpts) {
  const cs = o.cs ?? 0.42, w = def.w, h = def.h;
  const v = unit(far), rot = Math.atan2(-v.x, -v.z);
  const n = o.layers.length + 1, gap = 0.16;
  const T = n * gap + 0.22;
  const y0 = a.y(C.x, C.z) + 0.02;
  // the block, on a bed of sawdust
  floorSlab(a.build, mat('lkSawdust', { color: '#c9a66b', roughness: 1, detail: 0.4, scale: 4 }), C.x, y0 + 0.05, C.z, w * cs + 1.2, h * cs + 1.2, rot, 0.1, 'wood');
  const ice = new THREE.Mesh(new THREE.BoxGeometry(w * cs + 0.3, T, h * cs + 0.3), new THREE.MeshStandardMaterial({ color: '#cfe8f2', roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.32, depthWrite: false }));
  ice.position.set(C.x, y0 + 0.05 + T / 2, C.z);
  ice.rotation.y = rot;
  ice.renderOrder = 5;
  a.dynamic.add(ice);
  a.world.collision.addBlocker({ x: C.x, z: C.z, hw: (w * cs + 0.3) / 2, hd: (h * cs + 0.3) / 2, rot, y0: y0 - 1, y1: y0 + T });
  a.exclude(C.x, C.z, Math.max(w, h) * cs / 2 + 2);
  const at = frame(w, h, C, v, cs);
  const floorY = y0 + 0.08;
  // the lines cut in the block's floor
  const line = new THREE.MeshBasicMaterial({ color: '#7fa8b8' });
  for (let k = 0; k <= h; k++) { const q = at(k - 0.5, (w - 1) / 2); const l = new THREE.Mesh(flat(new THREE.PlaneGeometry(w * cs, 0.02)), line); l.position.set(q.x, floorY, q.z); l.rotation.y = rot; a.dynamic.add(l); }
  for (let k = 0; k <= w; k++) { const q = at((h - 1) / 2, k - 0.5); const l = new THREE.Mesh(flat(new THREE.PlaneGeometry(0.02, h * cs)), line); l.position.set(q.x, floorY, q.z); l.rotation.y = rot; a.dynamic.add(l); }
  // the bubbles: the path's layer right on the floor, the others higher up (in random order of look)
  const truth = (def.target ?? '').replace(/\//g, '');
  const drawings = [truth.replace(/[^0]/g, '1'), ...o.layers.map((l) => l.replace(/\//g, '').replace(/W/g, '1'))];
  const seen = (o.seen ?? '').replace(/\//g, '');
  const rnd = rand(def.id.length * 61);
  const mats: THREE.Matrix4[] = [];
  drawings.forEach((d, layer) => {
    const yy = floorY + 0.05 + layer * gap;
    for (let i = 0; i < w * h; i++) {
      if (d[i] !== '1' || seen[i] === '?') continue;
      const q = at(Math.floor(i / w), i % w);
      for (let k = 0; k < 9; k++) {
        const s = 0.025 + rnd() * 0.035;
        mats.push(mtx(q.x + (rnd() - 0.5) * cs * 0.7, yy + (rnd() - 0.5) * 0.04, q.z + (rnd() - 0.5) * cs * 0.7, 0, s, s * 0.8, s));
      }
    }
  });
  const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2, transparent: true, opacity: 0.85 }), mats.length);
  mats.forEach((m, k) => bub.setMatrixAt(k, m));
  bub.renderOrder = 4;
  a.dynamic.add(bub);
  // cracks: white sheets through the block over the hidden cells
  const crack = new THREE.MeshStandardMaterial({ color: '#f4fbff', roughness: 0.6, transparent: true, opacity: 0.93 });
  for (let i = 0; i < w * h; i++) if (seen[i] === '?') {
    const q = at(Math.floor(i / w), i % w);
    const c = new THREE.Mesh(new THREE.BoxGeometry(cs * 1.02, T * 0.98, cs * 1.02), crack);
    c.position.set(q.x, y0 + 0.05 + T / 2, q.z);
    c.rotation.y = rot;
    a.dynamic.add(c);
  }
  // the wells: a hole bored through the block
  for (const i of cellsOf(def).wells) {
    const q = at(Math.floor(i / w), i % w);
    const hole = new THREE.Mesh(G.cyl(cs * 0.22, cs * 0.22, T + 0.02, 14), new THREE.MeshStandardMaterial({ color: '#2a4250', roughness: 0.3 }));
    hole.position.set(q.x, y0 + 0.05 + T / 2, q.z);
    a.dynamic.add(hole);
  }
}

/** an ice block and its panel */
export function iceStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, C: V2, far: V2, o: IceOpts): Panel {
  iceBlock(a, def, C, far, o);
  return lonePanel(a, def, group, P, face);
}

/** the ice house: a low stone house with a dark door, where the blocks are kept */
export function iceHouse(a: AreaCtx, C: V2, toward: V2) {
  const t = unit(toward), rot = Math.atan2(t.x, t.z);
  const y = a.y(C.x, C.z) - 0.3;
  const stone = mat('lkStone', { color: '#a8a296', roughness: 0.9, detail: 0.3, scale: 1.2, pattern: 'blocks' });
  solidBox(a.build, stone, C.x, y, C.z, 6, 3, 5, rot, { walk: false });
  a.build.batch.add(G.box(6.6, 0.4, 5.6), mat('lkTurf', { color: '#5f7a3a', roughness: 1, detail: 0.3, scale: 2 }), mtx(C.x, y + 3.2, C.z, rot));
  a.build.batch.add(G.box(1.3, 2.0, 0.08), mat('lkDoor', { color: '#2b1e14', roughness: 0.9 }), mtx(C.x + t.x * 2.52, y + 1.3, C.z + t.z * 2.52, rot));
  a.exclude(C.x, C.z, 6);
}

// ───────────────────────── the nets ─────────────────────────

/** a net as a texture: cords round every mesh but the torn ones; mended meshes in new rope; floats at the wells */
function netTexture(lay: string[]): THREE.Texture {
  const px = 56, h = lay.length, w = lay[0].length;
  const cv = document.createElement('canvas');
  cv.width = w * px + 8; cv.height = h * px + 8;
  const g = cv.getContext('2d')!;
  g.clearRect(0, 0, cv.width, cv.height);
  const rnd = rand(lay.join('').length * 7 + lay[0].charCodeAt(0));
  g.lineCap = 'round';
  const X = (c: number) => 4 + c * px, Y = (r: number) => 4 + r * px;
  // every mesh is its own loop of cord (a diamond), knotted to its neighbours at its corners
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const ch = lay[r][c];
    const cx = X(c) + px / 2, cy = Y(r) + px / 2, k = px * 0.42;
    const pts: [number, number][] = [[cx, cy - k], [cx + k, cy], [cx, cy + k], [cx - k, cy]];
    // the knots joining the neighbours
    g.fillStyle = '#efe4c8';
    for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill(); }
    if (ch === '1' || ch === 'W') {
      // torn: the loop broken, frayed ends hanging from the knots
      g.strokeStyle = '#efe4c8'; g.lineWidth = 2;
      for (let q = 0; q < 4; q++) {
        const [x0, y0] = pts[q], [x1, y1] = pts[(q + 1) % 4];
        const f = 0.15 + rnd() * 0.15;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + (x1 - x0) * f + (rnd() - 0.5) * 5, y0 + (y1 - y0) * f + 4 + rnd() * 4); g.stroke();
      }
    } else {
      g.strokeStyle = ch === 'm' ? '#d2a04a' : '#efe4c8'; g.lineWidth = ch === 'm' ? 4 : 3;
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let q = 1; q <= 4; q++) g.lineTo(pts[q % 4][0], pts[q % 4][1]); g.stroke();
      if (ch === 'm') {
        // mended: new rope wound across it
        g.lineWidth = 2;
        for (let q = -2; q <= 2; q++) { g.beginPath(); g.moveTo(cx - k * 0.6, cy + q * 6); g.lineTo(cx + k * 0.6, cy + q * 6); g.stroke(); }
      }
    }
    if (ch === 'W') {
      g.fillStyle = '#d9772b'; g.beginPath(); g.arc(cx, cy, px * 0.24, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#5a2f10'; g.lineWidth = 3; g.stroke();
    }
  }
  // the head rope round the whole net
  g.strokeStyle = '#efe4c8'; g.lineWidth = 4; g.strokeRect(3, 3, w * px + 2, h * px + 2);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** a net (rows '/') hung on a frame at C, facing `toward` (against a board: read from the front only) */
export function hangNet(a: AreaCtx, lay: string, C: V2, toward: V2, cs = 0.42) {
  const rows = lay.split('/');
  const h = rows.length, w = rows[0].length;
  const t = unit(toward), rot = Math.atan2(t.x, t.z);
  const y0 = a.y(C.x, C.z);
  const W = w * cs + 0.6, H = h * cs + 0.6;
  const wood = postM();
  // a board wall behind (the net is read from the front)
  a.build.batch.add(G.box(W + 0.4, H + 1.0, 0.12), mat('lkBoard', { color: '#3e2c1f', roughness: 0.9, detail: 0.25, scale: 1.2, pattern: 'grain' }), mtx(C.x - t.x * 0.1, y0 + (H + 1.0) / 2, C.z - t.z * 0.1, rot));
  for (const s of [-1, 1]) a.build.batch.add(G.box(0.16, H + 1.4, 0.16), wood, mtx(C.x + Math.cos(rot) * s * (W / 2 + 0.2), y0 + (H + 1.4) / 2, C.z - Math.sin(rot) * s * (W / 2 + 0.2)));
  a.world.collision.addBlocker({ x: C.x, z: C.z, hw: W / 2 + 0.3, hd: 0.15, rot, y0: y0 - 1, y1: y0 + H + 1 });
  a.exclude(C.x, C.z, W / 2 + 1.5);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * cs + 0.06, h * cs + 0.06), new THREE.MeshStandardMaterial({ map: netTexture(rows), transparent: true, alphaTest: 0.3, roughness: 0.9, side: THREE.FrontSide }));
  m.position.set(C.x + t.x * 0.02, y0 + 0.7 + (h * cs) / 2, C.z + t.z * 0.02);
  m.rotation.y = rot;
  a.dynamic.add(m);
}

/** the two nets, and the panel */
export function netsStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, N1: V2, t1: V2, N2: V2, t2: V2, lay: string): Panel {
  const [n1, n2] = lay.split(';');
  hangNet(a, n1, N1, t1);
  hangNet(a, n2, N2, t2);
  return lonePanel(a, def, group, P, face);
}
