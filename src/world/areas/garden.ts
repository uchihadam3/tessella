/**
 * The Hedge Garden's stations — "reading the garden". Every panel is a path between two wells; here
 * it is in the garden's own design, read three ways:
 *
 *   hedge   a parterre whose every bed holds a piece of low hedge (straight, bent, a dead end with a
 *           clipped ball): the path's pieces join into one hedge from fountain to fountain, the
 *           others lie loose. '?' beds have grown over (a shaggy bush: deduce what is under it).
 *   rake    the same pieces raked into the gravel of the dry garden; '?' = a rock (raked around).
 *   knot    the knot garden: strands of hedge crossing one over the other (+); the path is the strand
 *           from fountain to fountain. '?' = a clipped box ball over the bed. Tall knots are read
 *           only from a raised walk (the mirante).
 *   twins   two flower parterres made one like the other (mirrored, or turned): the path is where
 *           they differ; '?' = a stone urn standing on that bed of that copy.
 *
 * Layout letters (tools/build-garden.ts): | - L J r 7 (straight, bends N+E N+W S+E S+W), + (crossing),
 * n s e w (a dead end going that way), ? (hidden), . (nothing), W (a fountain); flowers a b c d.
 * Grids: frame() — row 0 towards `far` (north), column 0 on the left looking along it (west).
 */
import * as THREE from 'three';
import type { AreaCtx } from './common';
import { G, mtx, floorSlab, solidBox, stairs } from '../arch';
import { M, mat } from '../materials';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import { type V2, frame, flat, unit, lonePanel, rand, levelOver } from './desert';

const gravelM = () => mat('gGravel', { color: '#ece6d6', roughness: 0.97, detail: 0.35, scale: 7 });
const grooveM = () => mat('gGroove', { color: '#c9bfa8', roughness: 1, detail: 0.2, scale: 5 });
const curbM = () => mat('gCurb', { color: '#e2dccf', roughness: 0.8, detail: 0.15, scale: 1.4 });
const rockM = () => mat('gRock', { color: '#8a857c', roughness: 0.9, detail: 0.45, scale: 1.2 });
const soilM = () => mat('gSoil', { color: '#4a3624', roughness: 1, detail: 0.35, scale: 3 });
const leafM = () => mat('gLeaf', { color: '#3f7a35', roughness: 0.9, detail: 0.3, scale: 3 });
const waterM = () => new THREE.MeshStandardMaterial({ color: '#7cc4d6', roughness: 0.05, metalness: 0.3 });
const FLOWER: Record<string, string> = { a: '#e5465b', b: '#f2cc3a', c: '#f6f3ee', d: '#8f5bd6' };

type Dir = 'n' | 's' | 'e' | 'w';
const DIRS: Record<string, Dir[]> = { '|': ['n', 's'], '-': ['e', 'w'], L: ['n', 'e'], J: ['n', 'w'], r: ['s', 'e'], '7': ['s', 'w'], n: ['n'], s: ['s'], e: ['e'], w: ['w'] };
const rows = (lay: string) => lay.split('/');

/** the cell frame of a bed: centre of (r,c), and the unit vectors north (row 0 side) and east */
function bedFrame(w: number, h: number, A: V2, far: V2, cs: number) {
  const v = unit(far), u = { x: -v.z, z: v.x };
  const at = frame(w, h, A, v, cs);
  const d = (k: Dir): V2 => (k === 'n' ? v : k === 's' ? { x: -v.x, z: -v.z } : k === 'e' ? u : { x: -u.x, z: -u.z });
  return { at, v, u, d };
}

/** a fountain basin on a bed */
function fountain(a: AreaCtx, q: V2, y: number, r: number) {
  a.build.batch.add(G.cyl(r, r * 1.08, 0.3, 20), curbM(), mtx(q.x, y + 0.15, q.z));
  const wtr = new THREE.Mesh(flat(new THREE.CircleGeometry(r * 0.82, 20)), waterM());
  wtr.position.set(q.x, y + 0.27, q.z);
  a.dynamic.add(wtr);
  a.build.batch.add(G.cyl(r * 0.12, r * 0.16, 0.42, 8), curbM(), mtx(q.x, y + 0.42, q.z));
  const jet = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e6f6fb', transparent: true, opacity: 0.6, roughness: 0.1 }));
  jet.position.set(q.x, y + 0.63, q.z);
  a.dynamic.add(jet);
}

export interface BedOpts {
  kind: 'hedge' | 'rake' | 'knot';
  /** the layout, rows joined by '/' */
  lay: string;
  cs?: number;
  /** hedges taller than a person (read only from above) */
  tall?: boolean;
  /** the bed's own level (default: the ground's, levelled) */
  y?: number;
  seed?: number;
}

/** draw a bed of pieces (hedge, raked, or a knot) centred at A, row 0 towards `far` */
export function drawBed(a: AreaCtx, A: V2, far: V2, o: BedOpts): number {
  const R = rows(o.lay);
  const h = R.length, w = R[0].length;
  const cs = o.cs ?? 1.1;
  const { at, d } = bedFrame(w, h, A, far, cs);
  const rot = Math.atan2(-unit(far).x, -unit(far).z);
  const half = (Math.max(w, h) * cs) / 2;
  const y = o.y ?? levelOver(a, A, half + 0.6) + 0.06;
  const rnd = rand(o.seed ?? 7);
  const b = a.build;
  a.exclude(A.x, A.z, half + 2.5);
  // the bed: gravel inside a stone curb
  floorSlab(b, gravelM(), A.x, y, A.z, w * cs + 0.2, h * cs + 0.2, rot, 0.5, 'gravel');
  const cw = 0.28;
  for (const s of [-1, 1]) {
    const v = unit(far), u = { x: -v.z, z: v.x };
    b.batch.add(G.box(w * cs + 0.2 + 2 * cw, 0.22, cw), curbM(), mtx(A.x + v.x * s * (h * cs / 2 + 0.1 + cw / 2), y + 0.05, A.z + v.z * s * (h * cs / 2 + 0.1 + cw / 2), rot));
    b.batch.add(G.box(cw, 0.22, h * cs + 0.2), curbM(), mtx(A.x + u.x * s * (w * cs / 2 + 0.1 + cw / 2), y + 0.05, A.z + u.z * s * (w * cs / 2 + 0.1 + cw / 2), rot));
  }
  const hedge = M.hedge();
  const H = o.tall ? 1.95 : o.kind === 'knot' ? 0.55 : 0.42;
  const hw = cs * (o.kind === 'knot' ? 0.3 : 0.34);
  /** a strip of hedge from q, length l along direction k */
  const strip = (q: V2, k: Dir, from: number, to: number) => {
    const dv = d(k);
    const m = (from + to) / 2, l = to - from;
    const cx = q.x + dv.x * m, cz = q.z + dv.z * m;
    const ry = Math.atan2(dv.x, dv.z);
    b.batch.add(G.box(hw, H, l, 0.06), hedge, mtx(cx, y + H / 2, cz, ry));
    if (o.tall) b.col.addBlocker({ x: cx, z: cz, hw: hw / 2, hd: l / 2, rot: ry, y0: y - 0.5, y1: y + H });
  };
  /** three raked grooves along a straight half from the centre toward k */
  const groovesHalf = (q: V2, k: Dir, from: number, to: number) => {
    const dv = d(k), side = { x: -dv.z, z: dv.x };
    for (const off of [-0.26, 0, 0.26]) {
      const m = (from + to) / 2, l = to - from;
      const cx = q.x + dv.x * m + side.x * off * cs, cz = q.z + dv.z * m + side.z * off * cs;
      b.batch.add(G.box(0.045, 0.02, l), grooveM(), mtx(cx, y + 0.005, cz, Math.atan2(dv.x, dv.z)));
    }
  };
  /** three raked arcs round the corner between directions k1 and k2 */
  const groovesBend = (q: V2, k1: Dir, k2: Dir) => {
    const d1 = d(k1), d2 = d(k2);
    const cx = q.x + (d1.x + d2.x) * cs / 2, cz = q.z + (d1.z + d2.z) * cs / 2;
    for (const off of [-0.26, 0, 0.26]) {
      const r = cs / 2 + off * cs;
      const arc = new THREE.TorusGeometry(r, 0.022, 3, 10, Math.PI / 2);
      arc.rotateX(-Math.PI / 2);
      // the arc spans from -d1 to -d2 (seen from the corner): orient it
      const a1 = Math.atan2(-(-d1.z), -d1.x), a2 = Math.atan2(-(-d2.z), -d2.x);
      let start = a1;
      let diff = a2 - a1;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      if (diff < 0) start = a2;
      b.batch.add(arc, grooveM(), mtx(cx, y + 0.005, cz, start));
    }
  };
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const ch = R[r][c];
    const q = at(r, c);
    if (ch === '.') continue;
    if (ch === 'W') { fountain(a, q, y, cs * 0.36); continue; }
    if (ch === '?') {
      if (o.kind === 'rake') {
        // a rock, raked round
        const rk = new THREE.DodecahedronGeometry(cs * 0.36, 0);
        b.batch.add(rk, rockM(), mtx(q.x, y + cs * 0.12, q.z, rnd() * 6, 1, 0.62, 1.1));
        for (const rr of [0.42, 0.48]) {
          const ring = new THREE.TorusGeometry(cs * rr, 0.02, 3, 22);
          ring.rotateX(-Math.PI / 2);
          b.batch.add(ring, grooveM(), mtx(q.x, y + 0.005, q.z));
        }
      } else if (o.kind === 'knot') {
        // a clipped box ball over the bed
        b.batch.add(new THREE.SphereGeometry(cs * 0.56, 14, 10), hedge, mtx(q.x, y + cs * (o.tall ? 1.05 : 0.42), q.z, 0, 1, o.tall ? 2.0 : 0.95, 1));
        if (o.tall) b.col.addBlocker({ x: q.x, z: q.z, r: cs * 0.5, y0: y - 0.5, y1: y + 2.2 });
      } else {
        // grown over: a shaggy bush
        for (let k = 0; k < 5; k++) {
          const ang = rnd() * 6.3, rr = rnd() * cs * 0.18;
          b.batch.add(new THREE.IcosahedronGeometry(cs * (0.3 + rnd() * 0.12), 1), hedge, mtx(q.x + Math.cos(ang) * rr, y + cs * (0.3 + rnd() * 0.25), q.z + Math.sin(ang) * rr, rnd() * 6, 1, 0.9 + rnd() * 0.3, 1));
        }
        if (o.tall) b.col.addBlocker({ x: q.x, z: q.z, r: cs * 0.5, y0: y - 0.5, y1: y + 2.2 });
      }
      continue;
    }
    if (ch === '+') {
      // a crossing: one strand runs on over, the other is cut short on both sides of it
      const over: Dir[] = rnd() < 0.5 ? ['n', 's'] : ['e', 'w'];
      const under: Dir[] = over[0] === 'n' ? ['e', 'w'] : ['n', 's'];
      if (o.kind === 'rake') {
        for (const k of over) groovesHalf(q, k, 0, cs / 2);
        for (const k of under) groovesHalf(q, k, cs * 0.36, cs / 2);
      } else {
        strip(q, over[0], -cs / 2, cs / 2);
        for (const k of under) strip(q, k, hw / 2 + cs * 0.1, cs / 2);
      }
      continue;
    }
    const ks = DIRS[ch];
    if (!ks) continue;
    if (o.kind === 'rake') {
      if (ks.length === 1) {
        groovesHalf(q, ks[0], 0, cs / 2);
        const ring = new THREE.TorusGeometry(cs * 0.26, 0.022, 3, 18);
        ring.rotateX(-Math.PI / 2);
        b.batch.add(ring, grooveM(), mtx(q.x, y + 0.005, q.z));
      } else if (ch === '|' || ch === '-') groovesHalf(q, ks[0], -cs / 2, cs / 2);
      else groovesBend(q, ks[0], ks[1]);
      continue;
    }
    if (ks.length === 1) {
      strip(q, ks[0], 0, cs / 2);
      b.batch.add(new THREE.SphereGeometry(hw * 0.95, 12, 8), hedge, mtx(q.x, y + H * 0.75, q.z, 0, 1, o.tall ? 2 : 1, 1));
    } else if (ch === '|' || ch === '-') strip(q, ks[0], -cs / 2, cs / 2);
    else { strip(q, ks[0], -hw / 2, cs / 2); strip(q, ks[1], hw / 2, cs / 2); }
  }
  return y;
}

/** a bed of pieces and its panel */
export function bedStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, o: BedOpts): Panel {
  const y = drawBed(a, A, far, o);
  const panel = lonePanel(a, def, group, P, face);
  const v = unit(far), half = (Math.max(def.w, def.h) * (o.cs ?? 1.1)) / 2;
  panel.view.root.userData.clue = { x: A.x - v.x * (half + 2.2), z: A.z - v.z * (half + 2.2), tx: A.x, tz: A.z, up: y, B: null };
  return panel;
}

// ───────────────────────── twins: two parterres of flowers ─────────────────────────

export type Xform = 'same' | 'mirror' | 'rot90' | 'rot180';

/** a parterre of flowers (rows joined by '/'), each bed's colour from its letter; '?' an urn */
export function drawFlowers(a: AreaCtx, lay: string, A: V2, far: V2, xf: Xform, cs = 1.0, seed = 3, y0?: number) {
  const R = rows(lay);
  const h = R.length, w = R[0].length;
  const { at } = bedFrame(w, h, A, far, cs);
  const rot = Math.atan2(-unit(far).x, -unit(far).z);
  const y = y0 ?? levelOver(a, A, (Math.max(w, h) * cs) / 2 + 0.6) + 0.06;
  const b = a.build;
  const rnd = rand(seed);
  a.exclude(A.x, A.z, (Math.max(w, h) * cs) / 2 + 2.5);
  // (where the cell (r,c) of the layout lies in this copy)
  const place = (r: number, c: number): [number, number] => (xf === 'mirror' ? [r, w - 1 - c] : xf === 'rot90' ? [c, h - 1 - r] : xf === 'rot180' ? [h - 1 - r, w - 1 - c] : [r, c]);
  floorSlab(b, soilM(), A.x, y, A.z, w * cs + 0.1, h * cs + 0.1, rot, 0.4, 'grass');
  // a low box hedge round the parterre, and between the beds
  const hedge = M.hedge();
  const v = unit(far), u = { x: -v.z, z: v.x };
  for (const s of [-1, 1]) {
    b.batch.add(G.box(w * cs + 0.7, 0.36, 0.3, 0.05), hedge, mtx(A.x + v.x * s * (h * cs / 2 + 0.2), y + 0.18, A.z + v.z * s * (h * cs / 2 + 0.2), rot));
    b.batch.add(G.box(0.3, 0.36, h * cs + 0.1, 0.05), hedge, mtx(A.x + u.x * s * (w * cs / 2 + 0.2), y + 0.18, A.z + u.z * s * (w * cs / 2 + 0.2), rot));
  }
  for (let k = 1; k < h; k++) { const q = at(k - 0.5, (w - 1) / 2); b.batch.add(G.box(w * cs, 0.14, 0.08), hedge, mtx(q.x, y + 0.07, q.z, rot)); }
  for (let k = 1; k < w; k++) { const q = at((h - 1) / 2, k - 0.5); b.batch.add(G.box(0.08, 0.14, h * cs), hedge, mtx(q.x, y + 0.07, q.z, rot)); }
  const heads = new Map<string, THREE.Matrix4[]>();
  const leaves: THREE.Matrix4[] = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const ch = R[r][c];
    const [pr, pc] = place(r, c);
    const q = at(pr, pc);
    if (ch === 'W') { fountain(a, q, y, cs * 0.34); continue; }
    if (ch === '?') {
      // a stone urn on its pedestal
      b.batch.add(G.box(cs * 0.62, 0.5, cs * 0.62, 0.03), curbM(), mtx(q.x, y + 0.25, q.z));
      b.batch.add(G.cyl(cs * 0.2, cs * 0.14, 0.3, 14), curbM(), mtx(q.x, y + 0.65, q.z));
      b.batch.add(new THREE.SphereGeometry(cs * 0.34, 16, 10), curbM(), mtx(q.x, y + 0.98, q.z, 0, 1, 0.85, 1));
      b.batch.add(G.cyl(cs * 0.3, cs * 0.22, 0.14, 16), curbM(), mtx(q.x, y + 1.24, q.z));
      b.batch.add(new THREE.SphereGeometry(cs * 0.24, 10, 8), M.hedge(), mtx(q.x, y + 1.36, q.z));
      a.world.collision.addBlocker({ x: q.x, z: q.z, r: cs * 0.36, y0: y - 0.2, y1: y + 1.4 });
      continue;
    }
    const col = FLOWER[ch];
    if (!col) continue;
    const list = heads.get(col) ?? [];
    for (let k = 0; k < 11; k++) {
      const ang = rnd() * 6.3, rr = Math.sqrt(rnd()) * cs * 0.36;
      const x = q.x + Math.cos(ang) * rr, z = q.z + Math.sin(ang) * rr;
      const hh = 0.16 + rnd() * 0.1;
      list.push(mtx(x, y + hh, z, rnd() * 6, 1, 0.7, 1));
      leaves.push(mtx(x, y + hh * 0.45, z, rnd() * 6, 1, hh * 2.2, 1));
    }
    heads.set(col, list);
  }
  const head = new THREE.IcosahedronGeometry(0.075, 0);
  for (const [col, list] of heads) {
    const im = new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }), list.length);
    list.forEach((m, k) => im.setMatrixAt(k, m));
    a.dynamic.add(im);
  }
  const stem = new THREE.ConeGeometry(0.07, 0.5, 4);
  const lm = new THREE.InstancedMesh(stem, leafM(), leaves.length);
  leaves.forEach((m, k) => lm.setMatrixAt(k, m));
  a.dynamic.add(lm);
  return y;
}

export interface TwinOpts {
  /** the two copies' layouts, 'A;B' */
  lay: string;
  /** where B lies and how it is made from A */
  B: V2;
  farB: V2;
  xf: Xform;
  cs?: number;
  /** pieces instead of flowers (each copy a hedge bed) */
  pieces?: boolean;
  /** a tall hedge round copy A (seen only from above) */
  hidden?: 'A' | 'B';
}

/** two parterres, one made like the other, differing on the path; and the panel */
export function twinStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, farA: V2, o: TwinOpts): Panel {
  const [la, lb] = o.lay.split(';');
  const cs = o.cs ?? 1.0;
  if (o.pieces) {
    drawBed(a, A, farA, { kind: 'hedge', lay: la, cs, seed: def.id.length });
    drawBed(a, o.B, o.farB, { kind: 'hedge', lay: transform(lb, o.xf), cs, seed: def.id.length + 3 });
  } else {
    drawFlowers(a, la, A, farA, 'same', cs, 5);
    drawFlowers(a, lb, o.B, o.farB, o.xf, cs, 9);
  }
  const half = (Math.max(def.w, def.h) * cs) / 2;
  const vA = unit(farA), vB = unit(o.farB);
  const panel0 = { A: { x: A.x - vA.x * (half + 2.2), z: A.z - vA.z * (half + 2.2), tx: A.x, tz: A.z }, B: { x: o.B.x - vB.x * (half + 2.2), z: o.B.z - vB.z * (half + 2.2), tx: o.B.x, tz: o.B.z } };
  if (o.hidden) hedgeRoom(a, o.hidden === 'A' ? A : o.B, o.hidden === 'A' ? farA : o.farB, (Math.max(...la.split('/').map((r) => r.length), la.split('/').length) * cs) / 2 + 1.4);
  const panel = lonePanel(a, def, group, P, face);
  panel.view.root.userData.clue = { ...panel0.A, up: a.y(A.x, A.z), B: panel0.B };
  return panel;
}

/** a layout redrawn as copy B shows it (pieces turn with the bed) */
export function transform(lay: string, xf: Xform): string {
  const R = rows(lay).map((r) => [...r]);
  const h = R.length, w = R[0].length;
  const out = Array.from({ length: h }, () => Array.from({ length: w }, () => '.'));
  const turnDir = (k: string): string => {
    const map: Record<Xform, Record<string, string>> = {
      same: {}, mirror: { e: 'w', w: 'e' }, rot90: { n: 'e', e: 's', s: 'w', w: 'n' }, rot180: { n: 's', s: 'n', e: 'w', w: 'e' },
    };
    return map[xf][k] ?? k;
  };
  const piece = (ch: string) => {
    if (ch === '+' || ch === '?' || ch === '.' || ch === 'W') return ch;
    const ks = DIRS[ch];
    if (!ks) return ch;
    const t = ks.map(turnDir).sort().join('');
    return ({ ns: '|', ew: '-', en: 'L', nw: 'J', es: 'r', sw: '7', n: 'n', s: 's', e: 'e', w: 'w' } as Record<string, string>)[t] ?? ch;
  };
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const [pr, pc] = xf === 'mirror' ? [r, w - 1 - c] : xf === 'rot90' ? [c, h - 1 - r] : xf === 'rot180' ? [h - 1 - r, w - 1 - c] : [r, c];
    out[pr][pc] = piece(R[r][c]);
  }
  return out.map((r) => r.join('')).join('/');
}

/** four walls of tall hedge round a square (no way in): what is inside is seen only from above */
export function hedgeRoom(a: AreaCtx, A: V2, far: V2, half: number, H = 2.6) {
  const v = unit(far), u = { x: -v.z, z: v.x };
  const rot = Math.atan2(-v.x, -v.z);
  const y = a.y(A.x, A.z) - 0.3;
  for (const s of [-1, 1]) {
    solidBox(a.build, M.hedge(), A.x + v.x * s * half, y, A.z + v.z * s * half, 2 * half + 1, H, 1, rot, { walk: false });
    solidBox(a.build, M.hedge(), A.x + u.x * s * half, y, A.z + u.z * s * half, 1, H, 2 * half + 1, rot, { walk: false });
  }
}

/** the raised walk: a stone platform `H` high, with a balustrade and stairs going up from `back` */
export function mirante(a: AreaCtx, C: V2, back: V2, H: number, size = 4.6) {
  const v = unit(back), u = { x: -v.z, z: v.x };
  const rot = Math.atan2(-v.x, -v.z);
  const y = a.y(C.x, C.z) - 0.2;
  const stone = curbM();
  solidBox(a.build, stone, C.x, y, C.z, size, H + 0.2, size, rot);
  // the balustrade (not on the stairs' side)
  for (const [dx, dz, along] of [[0, -1, true], [1, 0, false], [-1, 0, false]] as [number, number, boolean][]) {
    const cx = C.x + (u.x * dx + v.x * dz) * (size / 2 - 0.12), cz = C.z + (u.z * dx + v.z * dz) * (size / 2 - 0.12);
    a.build.batch.add(G.box(along ? size : 0.22, 0.55, along ? 0.22 : size), stone, mtx(cx, y + H + 0.2 + 0.275, cz, rot));
    a.world.collision.addBlocker({ x: cx, z: cz, hw: along ? size / 2 : 0.11, hd: along ? 0.11 : size / 2, rot, y0: y + H, y1: y + H + 1.2 });
  }
  const steps = Math.ceil(H / 0.22);
  const base = { x: C.x + v.x * (size / 2 + steps * 0.34), z: C.z + v.z * (size / 2 + steps * 0.34) };
  stairs(a.build, stone, base.x, y, base.z, Math.atan2(v.x, v.z), 2.2, (H + 0.2) / steps, 0.34, steps);
  a.exclude(C.x, C.z, size);
}
