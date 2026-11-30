/**
 * The Lighthouse Cliffs' stations — "time and the turning light". Every panel is a path between two
 * wells; here it shows only in time, and only to someone who waits and watches:
 *
 *   lamp    a signal lamp flashes the moves from a well: a colour a way (north = the panel's top:
 *           red N, green E, yellow S, blue W); one flash a step, or one a straight stretch ('runs');
 *           a broken colour never shows. A long white flash starts the message again.
 *   beam    a lighthouse beam turns and stops on each way in turn (the same, with no colours)
 *   tide    a rock pool where the tide comes and goes: at high water only the path's rocks stand out
 *           ('?': surf over the rock); `foam` cells stay under water: the big wave breaks over them
 *   foam    rocks just under the sea: only the big wave breaks white over them ('?': mist)
 *   flash   the turning lens of the lighthouse throws the drawing on a whitewashed wall, for an
 *           instant each turn ('?': mist in front of the wall)
 *   trail   a bar of lamps turning round a post draws the drawing with the trail it leaves
 *
 * Grids: frame() — row 0 towards `far` (north), column 0 on the left looking along it (west).
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import { G, mtx, floorSlab } from '../arch';
import { M, mat } from '../materials';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { type V2, frame, flat, unit, lonePanel, pathOrder, cellsOf, rand, levelOver } from './desert';

export const COLOURS: Record<string, string> = { N: '#ff3b30', E: '#34c759', S: '#ffcc00', W: '#3a8bff' };
const rockM = () => mat('cliffRock', { color: '#8d8a82', roughness: 0.95, detail: 0.45, scale: 1.1 });
const wetM = () => mat('cliffWet', { color: '#5f5c57', roughness: 0.6, detail: 0.4, scale: 1.1 });
const limeM = () => mat('cliffLime', { color: '#f3f0e8', roughness: 0.9, detail: 0.15, scale: 2 });

/** the moves of the path from its first well, as the lamp shows them */
export function signal(def: PuzzleDef, kind: 'steps' | 'runs', broken = ''): string {
  const o = pathOrder(def);
  let out = '', prev = '';
  for (let k = 1; k < o.length; k++) {
    const d = o[k] === o[k - 1] - def.w ? 'N' : o[k] === o[k - 1] + def.w ? 'S' : o[k] === o[k - 1] + 1 ? 'E' : 'W';
    if (!(kind === 'runs' && d === prev) && d !== broken) out += d;
    prev = d;
  }
  return out;
}

/** the time line of a message: a long white flash, then each symbol (on, then off), then a pause */
function timeline(seq: string, on = 0.6, off = 0.4, lead = 1.4, pause = 3.2) {
  const total = lead + 0.8 + seq.length * (on + off) + pause;
  return {
    total,
    /** what shows at time t: 'start', a symbol, or '' (dark) */
    at(t: number): string {
      let u = t % total;
      if (u < lead) return 'start';
      u -= lead + 0.8;
      if (u < 0) return '';
      const k = Math.floor(u / (on + off));
      if (k >= seq.length) return '';
      return u - k * (on + off) < on ? seq[k] : '';
    },
  };
}

// ───────────────────────── the signal lamp ─────────────────────────

export interface LampOpts {
  kind: 'steps' | 'runs';
  broken?: string;
  /** a compass rose on the ground at R (north along -face) */
  rose?: V2;
  height?: number;
}

/** a signal lamp at Lp on a post, flashing the path's moves; the panel at P (north = -face) */
export function lampStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, Lp: V2, o: LampOpts): Panel {
  const y = a.y(Lp.x, Lp.z);
  const H = o.height ?? 3.6;
  a.build.batch.add(G.cyl(0.12, 0.16, H, 10), M.iron(), mtx(Lp.x, y + H / 2, Lp.z));
  a.build.batch.add(G.cyl(0.32, 0.32, 0.08, 14), M.iron(), mtx(Lp.x, y + H + 0.04, Lp.z));
  a.build.batch.add(G.cone(0.36, 0.3, 14), M.iron(), mtx(Lp.x, y + H + 0.78, Lp.z));
  a.world.collision.addBlocker({ x: Lp.x, z: Lp.z, r: 0.3, y0: y - 1, y1: y + H + 1 });
  a.exclude(Lp.x, Lp.z, 4);
  a.exclude((Lp.x + P.x) / 2, (Lp.z + P.z) / 2, 4);
  const glass = new THREE.MeshStandardMaterial({ color: '#222', emissive: '#000', emissiveIntensity: 3, roughness: 0.2 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), glass);
  bulb.position.set(Lp.x, y + H + 0.35, Lp.z);
  a.dynamic.add(bulb);
  const seq = signal(def, o.kind, o.broken ?? '');
  const tl = timeline(seq, o.kind === 'runs' ? 0.8 : 0.55, o.kind === 'runs' ? 0.5 : 0.35);
  const col = new THREE.Color();
  a.onUpdate((dt, t) => {
    const s = tl.at(t + def.id.length * 1.7);
    if (!s) { glass.emissive.set('#000'); glass.color.set('#222'); return; }
    col.set(s === 'start' ? '#ffffff' : COLOURS[s]);
    glass.emissive.copy(col);
    glass.color.copy(col);
  });
  if (o.rose) rose(a, o.rose, { x: -face.x, z: -face.z });
  return lonePanel(a, def, group, P, face);
}

/** a compass rose painted on a stone disc: four coloured arrows, north along n */
function rose(a: AreaCtx, R: V2, n: V2) {
  const y = levelOver(a, R, 1.8) + 0.05;
  floorSlab(a.build, limeM(), R.x, y, R.z, 3.4, 3.4, Math.atan2(n.x, n.z), 0.3);
  const v = unit(n), u = { x: -v.z, z: v.x };
  const dirs: [string, V2][] = [['N', v], ['E', u], ['S', { x: -v.x, z: -v.z }], ['W', { x: -u.x, z: -u.z }]];
  for (const [k, d] of dirs) {
    const arrow = new THREE.Shape();
    arrow.moveTo(-0.28, 0.25); arrow.lineTo(0, 1.55); arrow.lineTo(0.28, 0.25); arrow.lineTo(-0.28, 0.25);
    const geo = new THREE.ShapeGeometry(arrow).rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: COLOURS[k], roughness: 0.8 }));
    m.position.set(R.x, y + 0.006, R.z);
    // the arrow points along -z after the turn: face it along d
    m.rotation.y = Math.atan2(-d.x, -d.z);
    a.dynamic.add(m);
  }
}

// ───────────────────────── the beam that points ─────────────────────────

/** a lamp room on a tower (or a sea stack) whose beam turns to each way in turn and stops there */
export function beamStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, B: V2, o: { kind: 'steps' | 'runs'; y?: number; tower?: number }): Panel {
  const y0 = o.y ?? a.y(B.x, B.z);
  const H = o.tower ?? 7;
  const white = limeM();
  a.build.batch.add(G.cyl(1.0, 1.5, H, 16), white, mtx(B.x, y0 + H / 2, B.z));
  a.build.batch.add(G.cyl(1.3, 1.3, 0.2, 16), M.iron(), mtx(B.x, y0 + H + 0.1, B.z));
  a.build.batch.add(G.cone(1.1, 1.0, 16), M.iron(), mtx(B.x, y0 + H + 1.9, B.z));
  a.world.collision.addBlocker({ x: B.x, z: B.z, r: 1.5, y0: y0 - 2, y1: y0 + H + 2.4 });
  a.exclude(B.x, B.z, 3);
  a.exclude(P.x, P.z, 4);
  const head = new THREE.Group();
  head.position.set(B.x, y0 + H + 0.8, B.z);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffe39a', emissiveIntensity: 2.5 }));
  head.add(lamp);
  // the beam: a long faint cone along +z of the head
  const beamGeo = new THREE.ConeGeometry(2.2, 34, 20, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 17);
  const beamMat = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.rotation.x = 0.12;
  head.add(beam);
  a.dynamic.add(head);
  // north = -face (the panel's top, for someone looking at it); east to their right
  const v = unit({ x: -face.x, z: -face.z }), u = { x: -v.z, z: v.x };
  const bearing: Record<string, number> = {};
  for (const [k, d] of [['N', v], ['E', u], ['S', { x: -v.x, z: -v.z }], ['W', { x: -u.x, z: -u.z }]] as [string, V2][]) bearing[k] = Math.atan2(d.x, d.z);
  const seq = signal(def, o.kind);
  const step = o.kind === 'runs' ? 2.2 : 1.6, lead = 2.4, pause = 4;
  const total = lead + seq.length * step + pause;
  let cur = 0;
  a.onUpdate((dt, t) => {
    let u2 = (t + def.id.length) % total;
    let target = cur, glow = 0;
    if (u2 < lead) { target = cur + dt * 2.2; glow = 0.12; } // the message begins: the beam sweeps round, dim
    else {
      u2 -= lead;
      const k = Math.floor(u2 / step);
      if (k < seq.length) {
        target = bearing[seq[k]];
        const f = (u2 - k * step) / step;
        // turn, then shine, then dim before the next
        glow = f < 0.3 ? 0.02 : f < 0.85 ? 0.32 : 0.02;
      } else glow = 0;
    }
    // turn the short way
    let d = target - cur;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    cur += d * Math.min(1, dt * 7);
    head.rotation.y = cur;
    beamMat.opacity += (glow - beamMat.opacity) * Math.min(1, dt * 10);
  });
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── the tide pool ─────────────────────────

export interface TideOpts {
  cs?: number;
  /** '?' = surf over that rock */
  seen?: string;
  /** cells of the path that stay under water: the big wave breaks over them */
  foam?: number[];
}

/** a rock pool with a rock on every cell; the tide comes and goes; at high water only the path's stand out */
export function tideStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, o: TideOpts = {}): Panel {
  const cs = o.cs ?? 1.3, w = def.w, h = def.h;
  const half = (Math.max(w, h) * cs) / 2 + 0.8;
  const y0 = levelOver(a, A, half) + 0.05;
  const at = frame(w, h, A, unit(far), cs);
  const rnd = rand(def.id.length * 37);
  const { on, wells } = cellsOf(def);
  const seen = (o.seen ?? '').replace(/\//g, '');
  const foam = new Set(o.foam ?? []);
  // the basin: a floor, and a rim of rocks round it
  floorSlab(a.build, wetM(), A.x, y0, A.z, 2 * half, 2 * half, Math.atan2(-unit(far).x, -unit(far).z), 0.6);
  for (let k = 0; k < 28; k++) {
    const ang = (k / 28) * Math.PI * 2;
    const r = half * 1.08 + rnd() * 0.3;
    const x = A.x + Math.cos(ang) * r, z = A.z + Math.sin(ang) * r;
    const s = 0.7 + rnd() * 0.5;
    a.build.batch.add(new THREE.DodecahedronGeometry(s * 0.7, 0), rockM(), mtx(x, y0 + 0.05 + rnd() * 0.08, z, rnd() * 6, 1.3, 0.75, 1));
  }
  a.world.collision.addBlocker({ x: A.x, z: A.z, r: half * 1.05, y0: y0 - 1, y1: y0 + 1.2 });
  a.exclude(A.x, A.z, half + 2);
  const HIGH = 0.6, LOW = 0.15;
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    const q = at(r, c);
    // the path's rocks stand a hand above high water; the others just under it (all much alike at low water)
    const top = wells.includes(i) ? HIGH + 0.22 : on(i) && !foam.has(i) ? HIGH + 0.06 : on(i) ? LOW + 0.05 : LOW + 0.07 + rnd() * (HIGH - LOW - 0.12);
    const geo = new THREE.CylinderGeometry(cs * 0.36, cs * 0.44, top + 0.2, 7);
    a.build.batch.add(geo, rockM(), mtx(q.x, y0 + (top + 0.2) / 2 - 0.2, q.z, rnd() * 6));
    if (wells.includes(i)) a.build.batch.add(G.cyl(cs * 0.2, cs * 0.2, 0.06, 12), M.iron(), mtx(q.x, y0 + top + 0.03, q.z));
    if (seen[i] === '?') surf(a, q, y0 + HIGH + 0.1, cs, rnd);
  }
  // the water, coming and going (a minute a tide)
  const water = new THREE.Mesh(flat(new THREE.PlaneGeometry(2 * half, 2 * half)), new THREE.MeshStandardMaterial({ color: '#3f7f8f', roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.86 }));
  water.rotation.y = Math.atan2(-unit(far).x, -unit(far).z);
  water.position.set(A.x, y0 + LOW, A.z);
  a.dynamic.add(water);
  // the big wave over the cells that stay under
  const foams: THREE.Mesh[] = [];
  const foamMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false });
  for (const i of foam) {
    const m = new THREE.Mesh(flat(new THREE.CircleGeometry(cs * 0.42, 10)), foamMat);
    const q = at(Math.floor(i / w), i % w);
    m.position.set(q.x, 0, q.z);
    m.renderOrder = 10;
    foams.push(m);
    a.dynamic.add(m);
  }
  a.onUpdate((dt, t) => {
    const tide = 0.5 - 0.5 * Math.cos((t / 60) * Math.PI * 2);
    water.position.y = y0 + LOW + (HIGH - LOW) * tide;
    // a big wave every 15 s: white for a moment over the rocks just under
    const wv = (t % 15) / 15;
    foamMat.opacity = wv < 0.08 ? Math.sin((wv / 0.08) * Math.PI) * 0.92 : 0;
    for (const m of foams) m.position.y = water.position.y + 0.02;
  });
  return lonePanel(a, def, group, P, face);
}

/** surf thrown up over a rock, always there: what is under it cannot be seen */
function surf(a: AreaCtx, q: V2, y: number, cs: number, rnd: () => number) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.92 });
  const g = new THREE.Group();
  for (let k = 0; k < 5; k++) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(cs * (0.22 + rnd() * 0.12), 1), m);
    s.position.set(q.x + (rnd() - 0.5) * cs * 0.4, y + rnd() * 0.25, q.z + (rnd() - 0.5) * cs * 0.4);
    g.add(s);
  }
  a.dynamic.add(g);
  a.onUpdate((dt, t) => (g.position.y = 0.06 * Math.sin(t * 2.3 + q.x)));
}

// ───────────────────────── the big wave ─────────────────────────

/** rocks just under the sea at A; only the big wave breaks over them ('?': a bank of mist) */
export function foamStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, o: { cs?: number; seen?: string } = {}): Panel {
  const cs = o.cs ?? 2.2, w = def.w, h = def.h;
  const at = frame(w, h, A, unit(far), cs);
  const { on, wells } = cellsOf(def);
  const seen = (o.seen ?? '').replace(/\//g, '');
  const rnd = rand(def.id.length * 53);
  const foamMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false });
  const patches: { m: THREE.Mesh; d: number }[] = [];
  const v = unit(far);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    const q = at(r, c);
    if (wells.includes(i)) {
      // a well: a buoy, always seen
      a.build.batch.add(G.cyl(0.45, 0.55, 1.2, 12), mat('buoy', { color: '#d9412b', roughness: 0.6 }), mtx(q.x, 0.3, q.z));
      a.build.batch.add(G.cyl(0.08, 0.08, 1.2, 6), M.iron(), mtx(q.x, 1.4, q.z));
      continue;
    }
    if (seen[i] === '?') continue;
    if (!on(i)) continue;
    const m = new THREE.Mesh(flat(new THREE.CircleGeometry(cs * 0.5, 12)), foamMat);
    m.position.set(q.x + (rnd() - 0.5) * 0.3, 0.25, q.z + (rnd() - 0.5) * 0.3);
    m.renderOrder = 10;
    m.scale.set(1, 1, 0.8 + rnd() * 0.3);
    // (the wave comes in from the sea: farther rows first)
    patches.push({ m, d: r / h });
    a.dynamic.add(m);
  }
  // mist over the hidden cells
  if (seen.includes('?')) {
    const mist = new THREE.MeshBasicMaterial({ color: '#eef2f4', transparent: true, opacity: 0.94, depthWrite: false });
    for (let i = 0; i < w * h; i++) if (seen[i] === '?') {
      const q = at(Math.floor(i / w), i % w);
      for (let k = 0; k < 3; k++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(cs * (0.7 + rnd() * 0.25), 10, 8), mist);
        s.position.set(q.x + (rnd() - 0.5) * cs * 0.4, 0.6 + rnd() * 0.6, q.z + (rnd() - 0.5) * cs * 0.4);
        s.scale.y = 0.6;
        a.dynamic.add(s);
      }
    }
  }
  void v;
  const mats = patches.map(() => foamMat.clone());
  patches.forEach((p, k) => (p.m.material = mats[k]));
  a.onUpdate((dt, t) => {
    const u = (t + def.id.length * 2) % 17;
    patches.forEach((p, k) => {
      const f = (u - p.d * 1.2) / 1.6;
      mats[k].opacity = f > 0 && f < 1 ? Math.sin(f * Math.PI) * 0.95 : 0;
    });
  });
  return lonePanel(a, def, group, P, face);
}

// ───────────────────────── the lens's flash on a wall ─────────────────────────

/** the lighthouse whose lens turns: where it stands and how fast */
export interface Lens { C: V2; y: number; period: number }

const flashVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const flashFrag = /* glsl */ `
uniform sampler2D uMap;
uniform float uI;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(uMap, vUv);
  gl_FragColor = vec4(vec3(1.0, 0.95, 0.78) * c.r * uI * 1.6, c.r * uI);
}`;

/** the drawing (rows r0..r1) as a texture: lit cells, wells as rings; mist where `seen` has '?' */
function drawingTexture(def: PuzzleDef, r0: number, r1: number, hideRows: number[] = []): THREE.Texture {
  const px = 64, w = def.w, rows = r1 - r0;
  const cv = document.createElement('canvas');
  cv.width = w * px; cv.height = rows * px;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
  const { on, wells } = cellsOf(def);
  for (let r = r0; r < r1; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    if (!on(i) || hideRows.includes(r)) continue;
    g.fillStyle = '#fff';
    if (wells.includes(i)) { g.beginPath(); g.arc(c * px + px / 2, (r - r0) * px + px / 2, px * 0.4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(c * px + px / 2, (r - r0) * px + px / 2, px * 0.18, 0, Math.PI * 2); g.fill(); }
    else g.fillRect(c * px + 3, (r - r0) * px + 3, px - 6, px - 6);
  }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.LinearFilter;
  return t;
}

/** a whitewashed wall at Wc facing the lighthouse; the lens throws rows r0..r1 of the drawing on it */
export function flashWall(a: AreaCtx, def: PuzzleDef, lens: Lens, Wc: V2, o: { rows?: [number, number]; cs?: number; seen?: string } = {}) {
  const [r0, r1] = o.rows ?? [0, def.h];
  const cs = o.cs ?? 0.8, w = def.w;
  const toL = unit({ x: lens.C.x - Wc.x, z: lens.C.z - Wc.z });
  const rot = Math.atan2(toL.x, toL.z);
  const y = a.y(Wc.x, Wc.z) - 0.3;
  const W = w * cs + 1.6, H = (r1 - r0) * cs + 2.2;
  a.build.batch.add(G.box(W, H, 0.6, 0.04), limeM(), mtx(Wc.x - toL.x * 0.3, y + H / 2, Wc.z - toL.z * 0.3, rot));
  a.world.collision.addBlocker({ x: Wc.x - toL.x * 0.3, z: Wc.z - toL.z * 0.3, hw: W / 2, hd: 0.3, rot, y0: y - 1, y1: y + H });
  // (nothing standing between the wall and the lighthouse's beam, or in front of it)
  for (let k = 0; k <= 8; k++) a.exclude(Wc.x + (lens.C.x - Wc.x) * (k / 8), Wc.z + (lens.C.z - Wc.z) * (k / 8), 4.5);
  const u = { uMap: { value: drawingTexture(def, r0, r1) }, uI: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * cs, (r1 - r0) * cs), new THREE.ShaderMaterial({ uniforms: u, vertexShader: flashVert, fragmentShader: flashFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.position.set(Wc.x + toL.x * 0.02, y + 1.2 + ((r1 - r0) * cs) / 2, Wc.z + toL.z * 0.02);
  m.rotation.y = rot;
  a.dynamic.add(m);
  // mist in front of the hidden cells
  const seen = (o.seen ?? '').replace(/\//g, '');
  if (seen.includes('?')) {
    const rnd = rand(def.id.length * 71);
    const mist = new THREE.MeshBasicMaterial({ color: '#e9eef0', transparent: true, opacity: 0.95, depthWrite: false });
    const right = { x: Math.cos(rot), z: -Math.sin(rot) };
    for (let r = r0; r < r1; r++) for (let c = 0; c < w; c++) if (seen[r * w + c] === '?') {
      const lx = (c - (w - 1) / 2) * cs, ly = y + 1.2 + ((r1 - r0) - 0.5 - (r - r0)) * cs;
      for (let k = 0; k < 2; k++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(cs * (0.62 + rnd() * 0.2), 10, 8), mist);
        s.position.set(Wc.x + right.x * lx + toL.x * (0.5 + rnd() * 0.3), ly + (rnd() - 0.5) * 0.2, Wc.z + right.z * lx + toL.z * (0.5 + rnd() * 0.3));
        s.scale.z = 0.5;
        s.rotation.y = rot;
        a.dynamic.add(s);
      }
    }
  }
  // the beam passes the wall once a turn: the drawing shows for a moment
  const bearing = Math.atan2(-toL.x, -toL.z);
  a.onUpdate((dt, t) => {
    const ang = ((t / lens.period) * Math.PI * 2) % (Math.PI * 2);
    let d = ang - bearing;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    u.uI.value = Math.exp(-((d / 0.13) ** 2));
  });
}

/** the main lighthouse: a tall tower whose lens turns with a long beam */
export function lensTower(a: AreaCtx, C: V2, H: number, period: number): Lens {
  const y = a.y(C.x, C.z) - 0.5;
  const white = mat('lhWhite', { color: '#f1eee8', roughness: 0.7, detail: 0.12, scale: 2 });
  const red = mat('lhRed', { color: '#c0392b', roughness: 0.7, detail: 0.12, scale: 2 });
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const r0 = 2.6 - (i / segs) * 1.1, r1 = 2.6 - ((i + 1) / segs) * 1.1;
    a.build.batch.add(G.cyl(r1, r0, H / segs, 24), i % 2 ? red : white, mtx(C.x, y + (H / segs) * (i + 0.5), C.z));
  }
  a.build.batch.add(G.cyl(1.9, 1.9, 0.3, 24), M.iron(), mtx(C.x, y + H + 0.15, C.z));
  a.build.batch.add(G.cone(1.4, 1.4, 16), red, mtx(C.x, y + H + 2.6, C.z));
  a.world.collision.addBlocker({ x: C.x, z: C.z, r: 2.7, y0: y - 2, y1: y + H + 3 });
  a.exclude(C.x, C.z, 5);
  const head = new THREE.Group();
  head.position.set(C.x, y + H + 1.1, C.z);
  head.add(new THREE.Mesh(G.cyl(1.0, 1.0, 1.6, 16), new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffd66b', emissiveIntensity: 2.6 })));
  const beamGeo = new THREE.ConeGeometry(3.2, 70, 20, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 35);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beam.rotation.x = 0.16;
  head.add(beam);
  a.dynamic.add(head);
  a.onUpdate((dt, t) => (head.rotation.y = ((t / period) * Math.PI * 2) % (Math.PI * 2)));
  return { C, y: y + H + 1.1, period };
}

// ───────────────────────── the trail of a turning bar of lamps ─────────────────────────

const trailVert = /* glsl */ `
varying vec3 vL;
void main() { vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const trailFrag = /* glsl */ `
uniform sampler2D uMap;
uniform float uA, uSpan, uRows, uH;
varying vec3 vL;
void main() {
  // the angle round the post (0 = the side facing the viewer's left), the row from the height
  float th = atan(vL.x, vL.z);
  float d = mod(uA - th, 6.2831853);
  float col = (th + uSpan * 0.5) / uSpan;
  if (col < 0.0 || col > 1.0) discard;
  float row = 1.0 - (vL.y + uH * 0.5) / uH;
  float lit = texture2D(uMap, vec2(col, 1.0 - row)).r;
  float fade = exp(-d * 1.1);
  float a = lit * fade;
  if (a < 0.02) discard;
  gl_FragColor = vec4(vec3(1.0, 0.92, 0.7) * a * 1.4, a);
}`;

/** a post with a bar of lamps going round it (rows r0..r1 of the drawing), drawing with its trail; the
 * drawing faces `toward` */
export function trailRotor(a: AreaCtx, def: PuzzleDef, C: V2, toward: V2, o: { rows?: [number, number]; y?: number; period?: number; R?: number; hideRows?: number[] } = {}) {
  const [r0, r1] = o.rows ?? [0, def.h];
  const rows = r1 - r0, R = o.R ?? 1.5, rh = 0.32, H = rows * rh;
  const y = o.y ?? a.y(C.x, C.z) + 1.3;
  const period = o.period ?? 3.6;
  const base = a.y(C.x, C.z);
  a.build.batch.add(G.cyl(0.14, 0.18, y + H + 0.6 - base, 10), M.iron(), mtx(C.x, base + (y + H + 0.6 - base) / 2, C.z));
  a.world.collision.addBlocker({ x: C.x, z: C.z, r: R + 0.3, y0: base - 1, y1: y + H + 0.8 });
  a.exclude(C.x, C.z, 5);
  a.exclude(C.x + toward.x * 5, C.z + toward.z * 5, 5);
  const g = new THREE.Group();
  g.position.set(C.x, y + H / 2, C.z);
  // the cylinder faces `toward` with its middle (angle 0 = +z local)
  g.rotation.y = Math.atan2(toward.x, toward.z);
  const span = Math.PI * 0.9;
  const u = { uMap: { value: drawingTexture(def, r0, r1, o.hideRows) }, uA: { value: 0 }, uSpan: { value: span }, uRows: { value: rows }, uH: { value: H } };
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 64, 1, true), new THREE.ShaderMaterial({ uniforms: u, vertexShader: trailVert, fragmentShader: trailFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  g.add(cyl);
  // a dark drum inside: the trail shows against it
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.08, R - 0.08, H + 0.2, 40), new THREE.MeshStandardMaterial({ color: '#1b1c20', roughness: 0.9 }));
  g.add(drum);
  // the bar and its lamps
  const bar = new THREE.Group();
  bar.add(new THREE.Mesh(G.box(0.08, H + 0.3, 0.08), M.iron()));
  bar.children[0].position.set(0, 0, R);
  const arm = new THREE.Mesh(G.box(0.06, 0.06, R), M.iron());
  arm.position.set(0, H / 2 + 0.1, R / 2);
  bar.add(arm);
  const lampMats: THREE.MeshStandardMaterial[] = [];
  for (let k = 0; k < rows; k++) {
    const lm = new THREE.MeshStandardMaterial({ color: '#333', emissive: '#000', emissiveIntensity: 3 });
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), lm);
    s.position.set(0, H / 2 - (k + 0.5) * rh, R + 0.06);
    bar.add(s);
    lampMats.push(lm);
  }
  g.add(bar);
  a.dynamic.add(g);
  const { on } = cellsOf(def);
  a.onUpdate((dt, t) => {
    // the bar goes round left to right for the viewer (the angle grows to their right); its trail lies behind
    const thb = Math.atan2(Math.sin(((t + def.id.length) / period) * Math.PI * 2), Math.cos(((t + def.id.length) / period) * Math.PI * 2));
    u.uA.value = thb;
    bar.rotation.y = thb;
    // the lamps light on the cells of the column the bar is passing
    const col = Math.floor(((thb + span / 2) / span) * def.w);
    for (let k = 0; k < rows; k++) {
      const lit = col >= 0 && col < def.w && on((r0 + k) * def.w + col) && !(o.hideRows ?? []).includes(r0 + k);
      lampMats[k].emissive.set(lit ? '#ffe7a8' : '#000');
    }
  });
}

/** a trail rotor (or two, one over the other) and the panel */
export function trailStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, C: V2, toward: V2, split?: number): Panel {
  if (split === undefined) trailRotor(a, def, C, toward);
  else {
    const base = a.y(C.x, C.z);
    trailRotor(a, def, C, toward, { rows: [0, split], y: base + 1.3 + (def.h - split) * 0.32 + 0.5, period: 4.4 });
    trailRotor(a, def, C, toward, { rows: [split, def.h], y: base + 1.3, period: 2.9, R: 1.2 });
  }
  return lonePanel(a, def, group, P, face);
}

/** a turning lens with its beam at the top of a tower that is already there (C, at height y) */
export function lensHead(a: AreaCtx, C: V2, y: number, period: number): Lens {
  const head = new THREE.Group();
  head.position.set(C.x, y, C.z);
  head.add(new THREE.Mesh(G.cyl(1.2, 1.2, 1.8, 16), new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffd66b', emissiveIntensity: 2.6 })));
  const beamGeo = new THREE.ConeGeometry(4, 90, 20, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 45);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beam.rotation.x = 0.35;
  head.add(beam);
  a.dynamic.add(head);
  a.onUpdate((dt, t) => (head.rotation.y = ((t / period) * Math.PI * 2) % (Math.PI * 2)));
  return { C, y, period };
}
