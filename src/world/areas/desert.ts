/**
 * The desert's stations — "the sun shows the way". Every panel there is a path of light between
 * its two wells, and its answer is always the path the sun draws; each station shows that drawing
 * a different way, and from the second panel on, never the whole of it at once:
 *
 *   hood      a pierced stone canopy over the panel: the sun falls on the panel itself (the first
 *             one shows everything; then a palm frond blocks part of it, then a cloth all of it —
 *             the holes, seen from below, still tell)
 *   pergola   a pierced roof over a paved floor beside the panel: the sun falls on the floor, which
 *             has the panel's grid and its two wells. Variations: a stele throws a shadow over part
 *             (the whole drawing is carved on its back), sand covers part (the rest follows: a path
 *             joins the wells, one tile wide, never touching itself), sand covers all (read the
 *             roof from below), a wall stands in the way (the far rows climb the wall), two pierced
 *             roofs one above the other (light only where both are open), beams instead of a
 *             pierced roof (the path is the shadow), polished tiles that only gleam seen from one
 *             spot (marked by footprints)
 *   mirror    a bronze plate throws the sunlight far away, onto a wall
 *
 * Grids are laid out as seen by someone standing at the station's spot looking out along `v`:
 * row 0 farthest, column 0 on the left.
 */
import * as THREE from 'three';
import { AreaCtx, yawToward } from './common';
import { G, mtx, column, floorSlab } from '../arch';
import { M, mat } from '../materials';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import type { Panel } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';

type V2 = { x: number; z: number };

/** Which way the sun's light comes from in the desert (high afternoon, from the south-west). */
export const DESERT_SUN = new THREE.Vector3(-0.42, 0.82, 0.39).normalize();

const lightMat = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.8, 0.48), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const shadeMat = (o = 0.4) => new THREE.MeshBasicMaterial({ color: '#2a1a0c', transparent: true, opacity: o, depthWrite: false });

function frame(w: number, h: number, c: V2, v: V2, cs: number) {
  const u = { x: -v.z, z: v.x };
  return (r: number, col: number) => ({ x: c.x + u.x * (col - (w - 1) / 2) * cs + v.x * ((h - 1) / 2 - r) * cs, z: c.z + u.z * (col - (w - 1) / 2) * cs + v.z * ((h - 1) / 2 - r) * cs });
}
const flat = (geo: THREE.BufferGeometry) => geo.rotateX(-Math.PI / 2);
const answer = (def: PuzzleDef) => (def.target ?? '').replace(/\//g, '');
const isWell = (def: PuzzleDef, i: number) => def.cells[i].glyph?.kind === 'well';

/** the panel on its pedestal, standing to the left of the spot V (looking along v), turned to V */
function sidePanel(a: AreaCtx, def: PuzzleDef, group: string, V: V2, v: V2, half: number, y?: number): Panel {
  const u = { x: -v.z, z: v.x };
  const P = { x: V.x + v.x * 1.2 - u.x * (half + 1.2), z: V.z + v.z * 1.2 - u.z * (half + 1.2) };
  let py = y;
  if (py === undefined) {
    py = -Infinity;
    for (const dx of [-0.9, 0, 0.9]) for (const dz of [-0.9, 0, 0.9]) py = Math.max(py, a.world.collision.groundAt(P.x + dx, P.z + dz, 9999)[0]);
    py += 0.02;
  }
  return a.panel(def, { x: P.x, z: P.z, y: py, yaw: yawToward(P.x, P.z, V.x, V.z) }, group);
}

// ───────────────────────── hood: the sun on the panel itself ─────────────────────────

/**
 * A panel under a pierced stone canopy. mode 'full': sunlight on every tile of the path; 'frond':
 * a palm frond lies on the far half of the canopy (no light there); 'cloth': a cloth covers it all.
 * The holes can always be seen from below.
 */
export function hoodStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, facing: V2, mode: 'full' | 'frond' | 'cloth', stone: THREE.Material): Panel {
  const panel = a.panel(def, { x: P.x, z: P.z, yaw: yawToward(P.x, P.z, P.x + facing.x, P.z + facing.z) }, group);
  const t = answer(def);
  const w = def.w, h = def.h;
  const blocked = (r: number) => (mode === 'cloth' ? true : mode === 'frond' ? r >= Math.ceil(h / 2) : false);
  const sun = new Set<number>();
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (t[r * w + c] === '1' && !blocked(r)) sun.add(r * w + c);
  panel.view.sunTiles = sun;
  panel.view.markDirty();
  // the canopy: above the panel, a little behind it, rows going away from the viewer
  const v = { x: -facing.x, z: -facing.z };
  const u = { x: -v.z, z: v.x };
  const cs = 0.26;
  const y0 = panel.view.root.position.y + 2.35;
  const c0 = { x: P.x + v.x * 0.25, z: P.z + v.z * 0.25 };
  const at = frame(w, h, c0, v, cs);
  const ry = Math.atan2(-v.x, -v.z);
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, x: number, y: number, z: number, m: THREE.Material = stone) => {
    const me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z);
    me.rotation.y = ry;
    g.add(me);
  };
  const W = w * cs, H = h * cs;
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(W + 0.24, 0.12, 0.12), c0.x + v.x * s * (H / 2 + 0.06), y0, c0.z + v.z * s * (H / 2 + 0.06));
    add(new THREE.BoxGeometry(0.12, 0.12, H + 0.24), c0.x + u.x * s * (W / 2 + 0.06), y0, c0.z + u.z * s * (W / 2 + 0.06));
  }
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    if (t[r * w + c] === '1') continue;
    const q = at(r, c);
    add(new THREE.BoxGeometry(cs, 0.1, cs), q.x, y0, q.z);
  }
  // two posts behind the panel carry it
  for (const s of [-1, 1]) {
    const q = { x: c0.x + u.x * s * (W / 2 + 0.06) + v.x * (H / 2 + 0.06), z: c0.z + u.z * s * (W / 2 + 0.06) + v.z * (H / 2 + 0.06) };
    const by = a.y(q.x, q.z);
    a.build.batch.add(G.cyl(0.06, 0.08, y0 - by + 0.05, 8), stone, mtx(q.x, (y0 + by) / 2, q.z));
  }
  if (mode !== 'full') {
    // what blocks the sun: a palm frond over the far half, or a red cloth over everything
    const rows = mode === 'cloth' ? h : h - Math.ceil(h / 2);
    const cover = mode === 'cloth' ? M.cloth('#b8452f') : mat('frond', { color: '#5f8f3a', roughness: 0.8, detail: 0.2, scale: 2, side: THREE.DoubleSide });
    const depth = rows * cs + 0.1;
    const off = mode === 'cloth' ? 0 : -(H / 2) + depth / 2;
    const q = { x: c0.x - v.x * off, z: c0.z - v.z * off };
    add(new THREE.BoxGeometry(W + 0.2, 0.02, depth), q.x, y0 + 0.08, q.z, cover);
  }
  a.dynamic.add(g);
  panel.view.root.userData.clue = { x: P.x + facing.x * 1.4, z: P.z + facing.z * 1.4, tx: c0.x, tz: c0.z, up: y0 };
  return panel;
}

// ───────────────────────── pergola: the sun on a floor ─────────────────────────

export interface PergolaOpts {
  /** cells under sand ('?'), as rows separated by '/' */
  sand?: string;
  /** a stele throws its shadow over these columns (from this one on); the whole drawing is carved on its back */
  stele?: { fromCol: number; cols?: number; sandRows?: number };
  /** the roof's holes over sand-covered cells are clogged too (and beams there have fallen) */
  clog?: boolean;
  /** this many far rows climb a wall standing in the way */
  wall?: number;
  /** two pierced roofs, one above the other: light only where both are open */
  twoRoofs?: boolean;
  /** beams instead of a pierced roof: the path is the shadow */
  beams?: boolean;
  /** no roof: polished tiles that gleam only seen from the spot (footprints) */
  gleam?: boolean;
  /** cell size (m) */
  cs?: number;
  /** no grid drawn on the floor: only the two wells tell where the panel is */
  noGrid?: boolean;
  /** the roof has a ring of extra holes around the grid: light that belongs to no path */
  decoys?: boolean;
  /** how high the roof (or the beams) stands */
  height?: number;
  /** polished tiles: the spot they gleam from (somewhere else, marked by footprints), its floor height */
  spot?: { x: number; z: number; y: number };
  /** the spot has no footprints: near it the tiles only twinkle now and then */
  hideSpot?: boolean;
  /** no paving, no wells: the shadow falls on the bare ground */
  bare?: boolean;
  /** a fixed floor height (on a paved court) */
  y?: number;
}

/**
 * A pergola station: the viewer stands at V looking along v; the floor with the light (or shadow,
 * or gleam) lies straight ahead, the panel stands to the left, turned towards V.
 */
export function pergolaStation(a: AreaCtx, def: PuzzleDef, group: string, V: V2, v: V2, stone: THREE.Material, stoneS: THREE.Material, o: PergolaOpts = {}): Panel {
  const cs = o.cs ?? 0.9;
  const w = def.w, h = def.h;
  const t = answer(def);
  const hidden = (o.sand ?? '').replace(/\//g, '');
  const u = { x: -v.z, z: v.x };
  const half = (Math.max(w, h) * cs) / 2;
  const pc = { x: V.x + v.x * (1.6 + (h * cs) / 2), z: V.z + v.z * (1.6 + (h * cs) / 2) };
  const at = frame(w, h, pc, v, cs);
  const ry = Math.atan2(-v.x, -v.z);
  const H = o.height ?? 2.7;
  const shift = { x: (DESERT_SUN.x / DESERT_SUN.y) * H, z: (DESERT_SUN.z / DESERT_SUN.y) * H };
  const lc = { x: pc.x + shift.x, z: pc.z + shift.z };
  const lat = frame(w, h, lc, v, cs);
  const span = Math.max(w, h) * cs + (o.decoys ? 2 * cs : 0);
  // extra holes of a decoy ring around the grid (cells r = -1..h, c = -1..w outside it)
  const ring = (r: number, c: number) => (r < 0 || r >= h || c < 0 || c >= w) && ((r * 7 + c * 3 + 11) % 3 === 0);

  // the paved floor: the panel's grid with its two wells
  let fy = o.y ?? -Infinity;
  const mid = { x: (pc.x + lc.x) / 2, z: (pc.z + lc.z) / 2 };
  const fsz = span + Math.hypot(shift.x, shift.z) + 2.8;
  if (o.bare) {
    fy = o.y ?? a.y(pc.x, pc.z);
    a.exclude(mid.x, mid.z, fsz / 2 + 1);
  } else if (o.y === undefined) {
    for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) fy = Math.max(fy, a.y(mid.x + dx * (span / 2 + 1.5), mid.z + dz * (span / 2 + 1.5)));
    fy += 0.12;
    floorSlab(a.build, stoneS, mid.x, fy, mid.z, fsz, fsz, ry, 1.2);
    a.exclude(mid.x, mid.z, fsz / 2 + 1);
  } else {
    // on the court: a plain paving of its own over the old mosaic, so nothing else is read there
    fy += 0.06;
    floorSlab(a.build, stoneS, mid.x, fy, mid.z, fsz, fsz, ry, 0.1);
  }
  const grout = M.sandstone();
  if (!o.noGrid) for (let k = 0; k <= w; k++) { const q = at((h - 1) / 2, k - 0.5); a.build.batch.add(G.box(0.05, 0.02, h * cs), grout, mtx(q.x, fy + 0.005, q.z, ry)); }
  if (!o.noGrid) for (let k = 0; k <= h; k++) { const q = at(k - 0.5, (w - 1) / 2); a.build.batch.add(G.box(w * cs, 0.02, 0.05), grout, mtx(q.x, fy + 0.005, q.z, ry)); }
  const water = mat('wellWater', { color: '#3e8fb0', roughness: 0.1, detail: 0, scale: 1 });
  for (let i = 0; i < w * h; i++) {
    if (!isWell(def, i) || o.bare) continue;
    const q = at(Math.floor(i / w), i % w);
    a.build.batch.add(G.cyl(cs * 0.36, cs * 0.4, 0.22, 16), stone, mtx(q.x, fy + 0.11, q.z));
    a.build.batch.add(G.cyl(cs * 0.27, cs * 0.27, 0.05, 16), water, mtx(q.x, fy + 0.21, q.z));
  }

  // which cells get light on the floor
  const steleCols = o.stele ? (c: number) => c >= o.stele!.fromCol && c < o.stele!.fromCol + (o.stele!.cols ?? w) : () => false;
  // over shaded or clogged cells the roof shows nothing either: sand fills its holes
  const clogged = (r: number, c: number) => steleCols(c) || (!!o.clog && hidden[r * w + c] === '?');
  const wallRows = o.wall ?? 0;
  const lit = (r: number, c: number) => t[r * w + c] === '1' && hidden[r * w + c] !== '?' && !steleCols(c) && r >= wallRows && !isWell(def, r * w + c);
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, x: number, y: number, z: number, m: THREE.Material, rot = ry) => {
    const me = new THREE.Mesh(geo, m);
    me.position.set(x, y, z);
    me.rotation.y = rot;
    g.add(me);
    return me;
  };

  if (o.gleam) {
    // polished tiles: dull from everywhere but the footprints, where they flash in the sun
    const polish = mat('polished', { color: '#e9cf9a', roughness: 0.18, metalness: 0.2, detail: 0.05, scale: 3 });
    const glints: THREE.Mesh[] = [];
    const gm = lightMat();
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (t[r * w + c] !== '1' || isWell(def, r * w + c)) continue;
      const q = at(r, c);
      a.build.batch.add(G.box(cs * 0.9, 0.02, cs * 0.9), polish, mtx(q.x, fy + 0.012, q.z, ry));
      glints.push(add(flat(new THREE.PlaneGeometry(cs * 0.86, cs * 0.86)), q.x, fy + 0.03, q.z, gm));
    }
    // the rest of the floor polished too (from anywhere but the spot, all of it looks the same)
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (t[r * w + c] === '1' || (!o.spot && (r + 2 * c) % 3)) continue;
      const q = at(r, c);
      a.build.batch.add(G.box(cs * 0.9, 0.02, cs * 0.9), polish, mtx(q.x, fy + 0.012, q.z, ry));
    }
    // footprints at the spot (here, or somewhere else the tiles can be seen from)
    const S0 = o.spot ?? { x: V.x, z: V.z, y: fy };
    const fdir = { x: pc.x - S0.x, z: pc.z - S0.z };
    const fl = Math.hypot(fdir.x, fdir.z) || 1;
    const fr = Math.atan2(-fdir.x / fl, -fdir.z / fl);
    const fu = { x: -fdir.z / fl, z: fdir.x / fl };
    if (!o.hideSpot) {
      const foot = mat('footprint', { color: '#8a6a44', roughness: 0.95, detail: 0.1, scale: 2 });
      for (const s of [-1, 1]) a.build.batch.add(G.box(0.14, 0.02, 0.3), foot, mtx(S0.x + fu.x * s * 0.14, S0.y + 0.012, S0.z + fu.z * s * 0.14, fr));
    }
    const cam = a.world.engine.camera;
    let tt = 0;
    a.onUpdate((dt) => {
      tt += dt;
      const d = Math.hypot(cam.position.x - S0.x, cam.position.z - S0.z);
      const level = Math.abs(cam.position.y - (S0.y + 1.6)) < 1.0;
      // at the spot: the whole path gleams; within a few steps of it, a tile now and then
      let f = 0;
      if (level && d < 0.7) f = 1;
      else if (level && o.hideSpot && d < 3.5) f = Math.max(0, 0.35 * (1 - (d - 0.7) / 2.8)) * Math.max(0, Math.sin(tt * 2.3));
      gm.opacity = 0.85 * f;
      for (const m of glints) m.visible = f > 0.01;
    });
  } else if (o.beams) {
    // beams on four posts: the floor is all in the sun except the path, which is in their shadow
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const q = { x: lc.x + u.x * sx * (span / 2 + 0.25) + v.x * sz * (span / 2 + 0.25), z: lc.z + u.z * sx * (span / 2 + 0.25) + v.z * sz * (span / 2 + 0.25) };
      column(a.build, stone, q.x, fy, q.z, H + 0.35, 0.2);
    }
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (t[r * w + c] !== '1' || clogged(r, c)) continue;
      const q = lat(r, c);
      add(new THREE.BoxGeometry(cs, 0.3, cs), q.x, fy + H + 0.35, q.z, stone);
    }
    const sunny = lightMat();
    sunny.opacity = 0.3;
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (hidden[r * w + c] === '?') continue;
      const q = at(r, c);
      const gy = o.bare && o.y === undefined ? a.y(q.x, q.z) : fy;
      if (t[r * w + c] === '1') add(flat(new THREE.PlaneGeometry(cs * 0.94, cs * 0.94)), q.x, gy + 0.03, q.z, shadeMat(o.bare ? 0.55 : 0.82));
      else if (!o.noGrid) add(flat(new THREE.PlaneGeometry(cs * 0.94, cs * 0.94)), q.x, fy + 0.02, q.z, sunny);
    }
  } else {
    // a pierced roof on four posts (or two, one above the other)
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const q = { x: lc.x + u.x * sx * (span / 2 + 0.25) + v.x * sz * (span / 2 + 0.25), z: lc.z + u.z * sx * (span / 2 + 0.25) + v.z * sz * (span / 2 + 0.25) };
      column(a.build, stone, q.x, fy, q.z, H + 0.35, 0.2);
    }
    const roof = (yy: number, open: (r: number, c: number) => boolean, m: THREE.Material) => {
      for (const s of [-1, 1]) {
        add(new THREE.BoxGeometry(span + 0.7, 0.26, 0.26), lc.x + v.x * s * (span / 2 + 0.13), yy, lc.z + v.z * s * (span / 2 + 0.13), m);
        add(new THREE.BoxGeometry(0.26, 0.26, span + 0.7), lc.x + u.x * s * (span / 2 + 0.13), yy, lc.z + u.z * s * (span / 2 + 0.13), m);
      }
      const sandFill = M.sandSmooth();
      const k0 = o.decoys ? -1 : 0;
      for (let r = k0; r < h - k0; r++) for (let c = k0; c < w - k0; c++) {
        const q = lat(r, c);
        const inside = r >= 0 && r < h && c >= 0 && c < w;
        if (!inside) { if (!ring(r, c)) add(new THREE.BoxGeometry(cs * 0.98, 0.2, cs * 0.98), q.x, yy, q.z, m); continue; }
        if (!open(r, c)) add(new THREE.BoxGeometry(cs * 0.98, 0.2, cs * 0.98), q.x, yy, q.z, m);
        else if (clogged(r, c)) add(new THREE.BoxGeometry(cs * 0.98, 0.24, cs * 0.98), q.x, yy + 0.02, q.z, sandFill);
      }
      for (let k = 1; k < w; k++) { const q = lat((h - 1) / 2, k - 0.5); add(new THREE.BoxGeometry(0.07, 0.22, h * cs), q.x, yy, q.z, m); }
      for (let k = 1; k < h; k++) { const q = lat(k - 0.5, (w - 1) / 2); add(new THREE.BoxGeometry(w * cs, 0.22, 0.07), q.x, yy, q.z, m); }
    };
    const open = (r: number, c: number) => t[r * w + c] === '1';
    if (o.twoRoofs) {
      // each roof has extra holes of its own; only the path is open in both
      const extraA = (r: number, c: number) => (r * 3 + c * 5) % 4 === 1 && !open(r, c);
      const extraB = (r: number, c: number) => (r * 5 + c * 3) % 4 === 3 && !open(r, c) && !extraA(r, c);
      roof(fy + H + 0.35, (r, c) => open(r, c) || extraA(r, c), stone);
      roof(fy + H - 0.55, (r, c) => open(r, c) || extraB(r, c), mat('roofDark', { color: '#b98d58', roughness: 0.9, detail: 0.2, scale: 1.2 }));
    } else roof(fy + H + 0.35, open, stone);
    add(flat(new THREE.PlaneGeometry(span + 0.5, span + 0.5)), pc.x, fy + 0.015, pc.z, shadeMat());
    const lm = lightMat();
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (!lit(r, c)) continue;
      const q = at(r, c);
      add(flat(new THREE.PlaneGeometry(cs * 0.88, cs * 0.88)), q.x, fy + 0.025, q.z, lm);
    }
    // the decoy ring's light, where the floor is not buried
    if (o.decoys && !hidden.split('').every((x) => x === '?')) {
      for (let r = -1; r <= h; r++) for (let c = -1; c <= w; c++) {
        if (!ring(r, c)) continue;
        const q = at(r, c);
        add(flat(new THREE.PlaneGeometry(cs * 0.88, cs * 0.88)), q.x, fy + 0.025, q.z, lm);
      }
    }
  }

  // a stele beside the floor throws its shadow over the right-hand columns; the whole drawing is
  // carved on its far face — you walk round it to read it
  if (o.stele) {
    const n = o.stele.cols ?? w - o.stele.fromCol;
    const edge = at((h - 1) / 2, o.stele.fromCol + n - 1);
    const sp = { x: edge.x + u.x * (cs / 2 + 0.55), z: edge.z + u.z * (cs / 2 + 0.55) };
    const sw = h * cs * 0.9, sh = 2.4;
    a.build.batch.add(G.box(0.4, sh, sw, 0.03), stone, mtx(sp.x, fy + sh / 2, sp.z, ry));
    a.world.collision.addBlocker({ x: sp.x, z: sp.z, hw: 0.22, hd: sw / 2, rot: ry, y0: fy, y1: fy + sh });
    // its shadow over the shaded columns
    for (let r = 0; r < h; r++) for (let c = o.stele.fromCol; c < o.stele.fromCol + n; c++) {
      const q = at(r, c);
      add(flat(new THREE.PlaneGeometry(cs * 0.96, cs * 0.96)), q.x, fy + 0.02, q.z, shadeMat(0.35));
    }
    carvedPlate(a, def, { x: sp.x + u.x * 0.21, z: sp.z + u.z * 0.21 }, fy + 1.35, u, Math.min(sw - 0.2, 1.7), o.stele.sandRows ?? 0);
    if (o.stele.sandRows) {
      // a drift of sand blown against the foot of the carving
      a.build.batch.add(G.sphere(1, 16), M.sandSmooth(), mtx(sp.x + u.x * 0.5, fy + 0.2, sp.z + u.z * 0.5, ry, 0.9, 0.9, sw * 0.6));
    }
  }

  // a wall in the way: the far rows of the light climb it
  if (wallRows > 0) {
    const edge = at(wallRows - 0.5, (w - 1) / 2);
    const wy = fy;
    a.build.batch.add(G.box(w * cs + 1.2, 3.4, 0.5, 0.03), stone, mtx(edge.x + v.x * 0.25, wy + 1.7, edge.z + v.z * 0.25, ry));
    a.world.collision.addBlocker({ x: edge.x + v.x * 0.25, z: edge.z + v.z * 0.25, hw: (w * cs + 1.2) / 2, hd: 0.25, rot: ry, y0: wy, y1: wy + 3.4 });
    const lm = lightMat();
    for (let r = 0; r < wallRows; r++) for (let c = 0; c < w; c++) {
      if (t[r * w + c] !== '1') continue;
      const q = at(wallRows - 0.5, c);
      // row wallRows-1 lowest on the wall, row 0 highest
      const y = wy + 0.5 + (wallRows - 1 - r) * cs;
      const m = add(new THREE.PlaneGeometry(cs * 0.88, cs * 0.88), q.x - v.x * 0.01, y, q.z - v.z * 0.01, lm, Math.atan2(-v.x, -v.z));
      void m;
      if (isWell(def, r * w + c)) a.build.batch.add(G.cyl(cs * 0.3, cs * 0.3, 0.06, 16), M.bronze(), mtx(q.x - v.x * 0.04, y, q.z - v.z * 0.04, Math.atan2(-v.x, -v.z), 1, 1, 1, Math.PI / 2));
    }
  }

  // sand: one smooth heap over the hidden block
  if (hidden.includes('?')) {
    let r0 = h, r1 = -1, c0 = w, c1 = -1;
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (hidden[r * w + c] === '?') { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
    const q = at((r0 + r1) / 2, (c0 + c1) / 2);
    const eu = ((c1 - c0 + 1) * cs) / 2, ev = ((r1 - r0 + 1) * cs) / 2;
    a.build.batch.add(G.sphere(1, 20), M.sandSmooth(), mtx(q.x, fy - 0.15, q.z, ry, eu * 1.25, 0.6, ev * 1.3));
    a.build.batch.add(G.sphere(1, 20), M.sandSmooth(), mtx(q.x, fy - 0.08, q.z, ry, eu * 1.55, 0.28, ev * 1.55));
  }

  a.dynamic.add(g);
  const panel = sidePanel(a, def, group, V, v, (w * cs) / 2, o.y !== undefined ? o.y : undefined);
  panel.view.root.userData.clue = { x: V.x, z: V.z, tx: pc.x, tz: pc.z, y: fy };
  if (o.spot) panel.view.root.userData.spot = o.spot;
  return panel;
}

/** The drawing carved on a stone face (gold inlay on the path, rings for the wells); the bottom
 *  `sandRows` rows are under a little drift of sand. */
function carvedPlate(a: AreaCtx, def: PuzzleDef, c: V2, y: number, n: V2, size: number, sandRows: number) {
  const w = def.w, h = def.h, t = answer(def);
  const px = 64;
  const cv = document.createElement('canvas');
  cv.width = w * px;
  cv.height = h * px;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#c9a774';
  ctx.fillRect(0, 0, cv.width, cv.height);
  for (let r = 0; r < h; r++) for (let col = 0; col < w; col++) {
    const i = r * w + col;
    ctx.fillStyle = t[i] === '1' ? '#e8b64c' : '#a98656';
    ctx.fillRect(col * px + 4, r * px + 4, px - 8, px - 8);
    if (isWell(def, i)) {
      ctx.beginPath();
      ctx.arc(col * px + px / 2, r * px + px / 2, px * 0.28, 0, Math.PI * 2);
      ctx.strokeStyle = '#5a3a14';
      ctx.lineWidth = px * 0.08;
      ctx.stroke();
    }
  }
  if (sandRows > 0) {
    ctx.fillStyle = '#e2bf88';
    ctx.fillRect(0, (h - sandRows) * px - 6, cv.width, sandRows * px + 6);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const cell = size / Math.max(w, h);
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w * cell, h * cell), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  me.position.set(c.x, y, c.z);
  me.rotation.y = Math.atan2(n.x, n.z);
  a.dynamic.add(me);
}

// ───────────────────────── mirror: the sun thrown onto a far wall ─────────────────────────

/** a lone panel (its drawing is on or around itself, seen only the right way), turned towards `face` */
function lonePanel(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, y?: number): Panel {
  return a.panel(def, { x: P.x, z: P.z, ...(y !== undefined ? { y } : {}), yaw: yawToward(P.x, P.z, P.x + face.x, P.z + face.z) }, group);
}

/**
 * The sun's glare on the panel itself: straight in front of it there is nothing to see; from a few
 * steps to one side (`side` 1 right, -1 left, as you face it) the path shines on its face. Cells in
 * `shaded` ('?' in a mask) stay dark — a palm leans over that corner.
 */
export function glareStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, side: 1 | -1, shaded = '', y?: number): Panel {
  const panel = lonePanel(a, def, group, P, face, y);
  const t = answer(def);
  const m = shaded.replace(/\//g, '');
  const sun = new Set<number>();
  for (let i = 0; i < t.length; i++) if (t[i] === '1' && m[i] !== '?') sun.add(i);
  panel.view.sunTiles = sun;
  // the direction the glare is seen from: 58° to the side, a little from above
  const fl = Math.hypot(face.x, face.z);
  const f = { x: face.x / fl, z: face.z / fl };
  const right = { x: -f.z, z: f.x };
  const ang = THREE.MathUtils.degToRad(58);
  const dir = new THREE.Vector3(f.x * Math.cos(ang) - right.x * side * Math.sin(ang), 0.12, f.z * Math.cos(ang) - right.z * side * Math.sin(ang)).normalize();
  panel.view.glareDir = dir;
  panel.view.markDirty();
  if (m.includes('?')) {
    // the palm whose leaves keep the sun off part of the face
    a.world.forest.add('palm', P.x - f.x * 0.9 + right.x * 0.8, P.z - f.z * 0.9 + right.z * 0.8, 0.9);
  }
  const c = new THREE.Vector3();
  panel.view.face.getWorldPosition(c);
  panel.view.root.userData.clue = { x: c.x + dir.x * 2.6, z: c.z + dir.z * 2.6, tx: P.x, tz: P.z, up: c.y };
  return panel;
}

/**
 * A pool between you and the panel; over its far half a stone slab rests on low stones, a hand's
 * breadth above the water. The path is inlaid in gold on the slab's underside — no one standing
 * can see under it, but the water does: look down into the pool (far rows further off in the
 * reflection, left on the left). Cells in `sanded` are under sand.
 */
export function poolStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, stone: THREE.Material, sanded = '', y?: number): Panel {
  const fl = Math.hypot(face.x, face.z);
  const f = { x: face.x / fl, z: face.z / fl };
  const gy = y ?? a.y(P.x, P.z);
  const rot = Math.atan2(-f.x, -f.z);
  const PW = 2.6, PD = 2.6;
  // the pool lies in front of the panel; the slab over its half nearest the panel
  const pc = { x: P.x + f.x * (PD / 2 + 0.9), z: P.z + f.z * (PD / 2 + 0.9) };
  for (const s of [-1, 1]) {
    a.build.batch.add(G.box(PW + 0.5, 0.32, 0.25, 0.02), stone, mtx(pc.x + f.x * s * (PD / 2 + 0.12), gy + 0.16, pc.z + f.z * s * (PD / 2 + 0.12), rot));
    a.build.batch.add(G.box(0.25, 0.32, PD, 0.02), stone, mtx(pc.x - f.z * s * (PW / 2 + 0.12), gy + 0.16, pc.z + f.x * s * (PW / 2 + 0.12), rot));
  }
  const wy = gy + 0.18;
  const water = new Reflector(new THREE.PlaneGeometry(PW, PD), { textureWidth: 512, textureHeight: 512, color: new THREE.Color('#a9c2bd') });
  water.rotation.order = 'YXZ';
  water.rotation.y = rot;
  water.rotation.x = -Math.PI / 2;
  water.position.set(pc.x, wy, pc.z);
  a.dynamic.add(water);
  const cam = a.world.engine.camera;
  a.onUpdate(() => { water.visible = Math.hypot(cam.position.x - pc.x, cam.position.z - pc.z) < 18; });
  // the slab, over the half of the pool nearest the panel, resting on two low stones
  const SW = PW - 0.2, SD = PD / 2 + 0.2;
  const sc = { x: pc.x - f.x * (PD / 2 - SD / 2), z: pc.z - f.z * (PD / 2 - SD / 2) };
  const sy = wy + 0.42;
  for (const s of [-1, 1]) a.build.batch.add(G.box(0.4, sy - gy, SD * 0.8, 0.03), stone, mtx(sc.x - f.z * s * (SW / 2 - 0.15), gy + (sy - gy) / 2, sc.z + f.x * s * (SW / 2 - 0.15), rot));
  a.build.batch.add(G.box(SW, 0.28, SD, 0.03), stone, mtx(sc.x, sy + 0.14, sc.z, rot));
  a.world.collision.addBlocker({ x: sc.x, z: sc.z, hw: SW / 2, hd: SD / 2, rot, y0: gy, y1: sy + 0.28 });
  // its underside: seen in the water by someone in front of the pool (row 0 the far side)
  const w = def.w, h = def.h, t = answer(def);
  const cs = Math.min(SW, SD) * 0.86 / Math.max(w, h);
  const viewDir = { x: -f.x, z: -f.z };
  const rightV = { x: -viewDir.z, z: viewDir.x };
  const m = sanded.replace(/\//g, '');
  const gold = new THREE.MeshStandardMaterial({ color: '#f0c25a', emissive: '#7a5414', emissiveIntensity: 0.8, roughness: 0.3, side: THREE.DoubleSide });
  const sandM = new THREE.MeshStandardMaterial({ color: '#e2bf88', roughness: 1, side: THREE.DoubleSide });
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    if (t[i] !== '1' && m[i] !== '?') continue;
    const q = { x: sc.x + rightV.x * (c - (w - 1) / 2) * cs + viewDir.x * ((h - 1) / 2 - r) * cs, z: sc.z + rightV.z * (c - (w - 1) / 2) * cs + viewDir.z * ((h - 1) / 2 - r) * cs };
    const sq = new THREE.Mesh(new THREE.PlaneGeometry(cs * 0.86, cs * 0.86).rotateX(Math.PI / 2), m[i] === '?' ? sandM : gold);
    sq.position.set(q.x, sy - 0.005, q.z);
    sq.rotation.y = rot;
    a.dynamic.add(sq);
  }
  const panel = lonePanel(a, def, group, P, face, y);
  panel.view.root.userData.clue = { x: pc.x + f.x * (PD / 2 + 1.4), z: pc.z + f.z * (PD / 2 + 1.4), tx: pc.x - f.x * 0.3, tz: pc.z - f.z * 0.3 };
  return panel;
}

/**
 * Beams above the panel throw their shadow on its back: walk round it. The shadow lies behind
 * the tile it belongs to, so seen from behind it is the other way round (left is right).
 */
export function backShadowStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, stone: THREE.Material, y?: number): Panel {
  const panel = lonePanel(a, def, group, P, face, y);
  const v = panel.view;
  const L = v.layout, U = v.unitM;
  const w = def.w, h = def.h, t = answer(def);
  const px = 48;
  const cv = document.createElement('canvas');
  cv.width = Math.round((v.faceW / U) * px);
  cv.height = Math.round((v.faceH / U) * px);
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#b48a5c';
  ctx.fillRect(0, 0, cv.width, cv.height);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    if (t[r * w + c] !== '1') continue;
    // mirrored: the plane faces backwards
    const cc = w - 1 - c;
    ctx.fillStyle = 'rgba(40,24,10,0.78)';
    ctx.fillRect((L.gx + cc) * px + 3, (L.gy + r) * px + 3, px - 6, px - 6);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(v.faceW, v.faceH), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  back.position.copy(v.face.position);
  back.position.z = -0.0625;
  back.rotation.y = Math.PI;
  v.face.parent!.add(back);
  // the beams, high over the panel, a little towards the sun
  const fl = Math.hypot(face.x, face.z);
  const f = { x: face.x / fl, z: face.z / fl };
  const gy = y ?? a.y(P.x, P.z);
  for (const s of [-1, 1]) {
    const q = { x: P.x - f.z * s * 1.6 - f.x * 0.6, z: P.z + f.x * s * 1.6 - f.z * 0.6 };
    column(a.build, stone, q.x, gy, q.z, 4.2, 0.2);
  }
  const bm = new THREE.Group();
  for (let k = 0; k < 4; k++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 0.28), stone);
    bar.position.set(P.x - f.x * (0.6 - (k - 1.5) * 0.45), gy + 4.25, P.z - f.z * (0.6 - (k - 1.5) * 0.45));
    bar.rotation.y = Math.atan2(-f.x, -f.z);
    bm.add(bar);
  }
  a.dynamic.add(bm);
  panel.view.root.userData.clue = { x: P.x - f.x * 1.8, z: P.z - f.z * 1.8, tx: P.x, tz: P.z, up: gy + 1.4 };
  return panel;
}
