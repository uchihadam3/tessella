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
 *
 * From the sixth panel on there is no drawing of the panel anywhere: the answer comes out of
 * something in the world, and each panel has its own trick — the route of its own cable, a mirage
 * seen only from afar, cloth strips of which only some move, an animal's tracks, stones on a wall
 * seen only in the water, a scribbled wall read through red glass, the glint of mica, water in
 * channels, pierced walls or scattered blocks that line up from one spot, a maze; in the heart, two
 * of those at once.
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

export type V2 = { x: number; z: number };

/** Which way the sun's light comes from in the desert (high afternoon, from the south-west). */
export const DESERT_SUN = new THREE.Vector3(-0.42, 0.82, 0.39).normalize();

const lightMat = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.8, 0.48), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const shadeMat = (o = 0.4) => new THREE.MeshBasicMaterial({ color: '#2a1a0c', transparent: true, opacity: o, depthWrite: false });

export function frame(w: number, h: number, c: V2, v: V2, cs: number) {
  const u = { x: -v.z, z: v.x };
  return (r: number, col: number) => ({ x: c.x + u.x * (col - (w - 1) / 2) * cs + v.x * ((h - 1) / 2 - r) * cs, z: c.z + u.z * (col - (w - 1) / 2) * cs + v.z * ((h - 1) / 2 - r) * cs });
}
export const flat = (geo: THREE.BufferGeometry) => geo.rotateX(-Math.PI / 2);
export const answer = (def: PuzzleDef) => (def.target ?? '').replace(/\//g, '');
export const isWell = (def: PuzzleDef, i: number) => def.cells[i].glyph?.kind === 'well';

/** the panel on its pedestal, standing to the left of the spot V (looking along v), turned to V */
function sidePanel(a: AreaCtx, def: PuzzleDef, group: string, V: V2, v: V2, half: number, y?: number): Panel {
  if (SHARE.panel) return SHARE.panel;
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

  if (o.gleam) a.dynamic.add(g);
  else bake(a, g); // (still: merged)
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

// ───────────────── from the sixth panel on: the drawing is never where you are looking ─────────────────

export const unit = (v: V2) => {
  const l = Math.hypot(v.x, v.z);
  return { x: v.x / l, z: v.z / l };
};
export const rightOf = (f: V2) => ({ x: -f.z, z: f.x });
export const groundY = (a: AreaCtx, x: number, z: number) => a.world.collision.groundAt(x, z, 9999)[0];

/** a lone panel (its drawing is somewhere around it), turned towards `face` */
/**
 * When set, stations draw what they show into this panel's world instead of making their own (the
 * Citadel puts two or three of the island's ways together for one panel).
 */
export const SHARE: { panel: Panel | null } = { panel: null };

/** a still object put into the area's merged geometry (few draw calls) instead of drawn on its own */
export function bake(a: AreaCtx, o: THREE.Object3D) {
  o.updateMatrixWorld(true);
  o.traverse((m) => { const mm = m as THREE.Mesh; if (mm.isMesh && !(mm as THREE.InstancedMesh).isInstancedMesh) a.build.batch.add(mm.geometry, mm.material as THREE.Material, mm.matrixWorld); });
}

export function lonePanel(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, y?: number): Panel {
  if (SHARE.panel) return SHARE.panel;
  // (on a slope: stand on the highest ground under the pedestal, so no edge sinks into it)
  if (y === undefined) {
    y = -Infinity;
    for (const dx of [-0.7, 0, 0.7]) for (const dz of [-0.7, 0, 0.7]) y = Math.max(y, a.world.collision.groundAt(P.x + dx, P.z + dz, 9999)[0]);
    y += 0.02;
  }
  return a.panel(def, { x: P.x, z: P.z, y, yaw: yawToward(P.x, P.z, P.x + face.x, P.z + face.z) }, group);
}

/** the cells of the path in order, from one well to the other (the first well found is the start) */
export function pathOrder(def: PuzzleDef, from?: number): number[] {
  const w = def.w, t = answer(def);
  const wells = [...t].map((_, i) => i).filter((i) => isWell(def, i));
  const out = [from ?? wells[0]];
  const seen = new Set(out);
  for (;;) {
    const i = out[out.length - 1], r = Math.floor(i / w), c = i % w;
    const next = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([rr, cc]) => rr >= 0 && rr < def.h && cc >= 0 && cc < w).map(([rr, cc]) => rr * w + cc).find((j) => t[j] === '1' && !seen.has(j));
    if (next === undefined) return out;
    out.push(next);
    seen.add(next);
  }
}

/** a ring of stone blocks */
export function stoneRing(a: AreaCtx, stone: THREE.Material, c: V2, y: number, R: number, thick: number, h: number, n = 16) {
  for (let k = 0; k < n; k++) {
    const th = (k / n) * Math.PI * 2;
    a.build.batch.add(G.box((2 * Math.PI * R) / n * 1.06, h, thick, 0.02), stone, mtx(c.x + Math.cos(th) * R, y + h / 2, c.z + Math.sin(th) * R, -th - Math.PI / 2));
  }
}

/**
 * The panel's own cable draws the path: it comes up out of one well-socket in a paved square,
 * runs from cell to cell and goes down into the other, then on to the panel. Row 0 of the square
 * lies towards `far` (where the cable comes from); the panel stands beyond its last row.
 */
export function cableStation(a: AreaCtx, def: PuzzleDef, group: string, A: V2, far: V2, stone: THREE.Material, y: number): Panel {
  const v = unit(far);
  const cs = 0.95;
  const n = Math.max(def.w, def.h);
  const P = { x: A.x - v.x * (n * cs / 2 + 1.5), z: A.z - v.z * (n * cs / 2 + 1.5) };
  const panel = lonePanel(a, def, group, P, { x: -v.x, z: -v.z }, y);
  const rot = Math.atan2(-v.x, -v.z);
  floorSlab(a.build, stone, A.x, y + 0.05, A.z, n * cs + 0.8, n * cs + 0.8, rot, 1.4);
  notches(a, A, v, n, cs, (n * cs) / 2 + 0.25, y + 0.052);
  const at = frame(def.w, def.h, A, v, cs);
  const top = y + 0.05;
  const t = answer(def);
  const wells = [...t].map((_, i) => i).filter((i) => isWell(def, i));
  // start from the well farther from the panel
  const dist = (i: number) => { const q = at(Math.floor(i / def.w), i % def.w); return Math.hypot(q.x - P.x, q.z - P.z); };
  const start = dist(wells[0]) > dist(wells[1]) ? wells[0] : wells[1];
  const order = pathOrder(def, start);
  const pts: THREE.Vector3[] = [];
  order.forEach((i, k) => {
    const q = at(Math.floor(i / def.w), i % def.w);
    if (k > 0) {
      const p0 = pts[pts.length - 1];
      for (const s of [0.25, 0.5, 0.75]) pts.push(new THREE.Vector3(p0.x + (q.x - p0.x) * s, top + 0.03, p0.z + (q.z - p0.z) * s));
    }
    pts.push(new THREE.Vector3(q.x, top + 0.03, q.z));
  });
  // the two sockets
  for (const i of wells) {
    const q = at(Math.floor(i / def.w), i % def.w);
    a.build.batch.add(G.cyl(0.24, 0.27, 0.12, 16), stone, mtx(q.x, top + 0.06, q.z));
    const hole = new THREE.Mesh(flat(new THREE.CircleGeometry(0.15, 16)), new THREE.MeshBasicMaterial({ color: '#1c140c' }));
    hole.position.set(q.x, top + 0.125, q.z);
    a.dynamic.add(hole);
  }
  // (the cable dips into the sockets)
  pts[0].y = top + 0.1;
  pts[pts.length - 1].y = top + 0.1;
  panel.view.root.userData.cableVia = pts;
  panel.view.root.userData.clue = { x: A.x + v.x * (n * cs / 2 + 1.2), z: A.z + v.z * (n * cs / 2 + 1.2), tx: A.x, tz: A.z, look: 'down' };
  return panel;
}

/** little marks along the four edges of a square, one per cell */
export function notches(a: AreaCtx, A: V2, v: V2, n: number, cs: number, off: number, y: number) {
  const u = rightOf(v);
  const notch = new THREE.MeshStandardMaterial({ color: '#a3825a', roughness: 1 });
  for (let k = 0; k < n; k++) {
    const o = (k - (n - 1) / 2) * cs;
    for (const s of [-1, 1]) {
      for (const [ax, bx] of [[v, u], [u, v]] as [V2, V2][]) {
        const m = new THREE.Mesh(flat(new THREE.PlaneGeometry(0.07, 0.2)), notch);
        m.position.set(A.x + ax.x * s * off + bx.x * o, y, A.z + ax.z * s * off + bx.z * o);
        m.rotation.y = Math.atan2(ax.x, ax.z);
        a.dynamic.add(m);
      }
    }
  }
}


// ───────────────────────── shared bits for the hidden panels ─────────────────────────

export const cellsOf = (def: PuzzleDef) => {
  const t = answer(def);
  return { t, on: (i: number) => t[i] === '1', wells: [...t].map((_, i) => i).filter((i) => isWell(def, i)) };
};
/** a small deterministic random number generator */
export function rand(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
/** the edges (pairs of cell indices) between consecutive cells of the path */
function pathEdges(def: PuzzleDef): Set<string> {
  const o = pathOrder(def);
  const e = new Set<string>();
  for (let k = 1; k < o.length; k++) e.add(edgeKey(o[k - 1], o[k]));
  return e;
}
export const edgeKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export function neighbours(def: PuzzleDef, i: number): number[] {
  const r = Math.floor(i / def.w), c = i % def.w;
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && a < def.h && b >= 0 && b < def.w).map(([a, b]) => a * def.w + b);
}
/**
 * A tree over the grid that holds the path from well to well and grows dead-end branches off it
 * into `fill` of the other cells (the path stays the only way through). Extra edges (`loops`)
 * close loops — then there are other ways through too.
 */
export function treeAround(def: PuzzleDef, seed: number, fill = 1, loops = 0): Set<string> {
  const rnd = rand(seed);
  const { t, wells } = cellsOf(def);
  const edges = pathEdges(def);
  const inTree = new Set([...t].map((_, i) => i).filter((i) => t[i] === '1'));
  const want = Math.round((def.w * def.h - inTree.size) * fill);
  let added = 0;
  for (let guard = 0; added < want && guard < 5000; guard++) {
    const cand: [number, number][] = [];
    for (const i of inTree) {
      if (wells.includes(i)) continue;
      for (const j of neighbours(def, i)) if (!inTree.has(j)) cand.push([i, j]);
    }
    if (!cand.length) break;
    const [i, j] = cand[Math.floor(rnd() * cand.length)];
    edges.add(edgeKey(i, j));
    inTree.add(j);
    added++;
  }
  for (let k = 0, guard = 0; k < loops && guard < 500; guard++) {
    const i = Math.floor(rnd() * def.w * def.h);
    const nb = neighbours(def, i);
    const j = nb[Math.floor(rnd() * nb.length)];
    if (!inTree.has(i) || !inTree.has(j) || wells.includes(i) || wells.includes(j) || edges.has(edgeKey(i, j))) continue;
    edges.add(edgeKey(i, j));
    k++;
  }
  return edges;
}
/** an upright grid as seen by someone looking at it along -n: (row, col) → world point */
function wallFrame(w: number, h: number, c: THREE.Vector3, n: V2, cs: number) {
  const right = { x: n.z, z: -n.x };
  return (r: number, col: number) => new THREE.Vector3(c.x + right.x * (col - (w - 1) / 2) * cs, c.y + ((h - 1) / 2 - r) * cs, c.z + right.z * (col - (w - 1) / 2) * cs);
}
/** the highest ground under a square (to level a platform on the dunes) */
export function levelOver(a: AreaCtx, A: V2, half: number) {
  let y = -Infinity;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) y = Math.max(y, groundY(a, A.x + (i / 2) * half, A.z + (j / 2) * half));
  return y;
}
/** a dark round well-mouth on the floor (where a well of the panel is) */
export function wellMouth(a: AreaCtx, stone: THREE.Material, q: V2, y: number, r = 0.26) {
  stoneRing(a, stone, q, y, r, 0.09, 0.1, 10);
  const d = new THREE.Mesh(flat(new THREE.CircleGeometry(r - 0.05, 16)), new THREE.MeshStandardMaterial({ color: '#2a1d10', roughness: 1 }));
  d.position.set(q.x, y + 0.012, q.z);
  a.dynamic.add(d);
}

// ───────────────────────── the mirage ─────────────────────────

const mirageVert = /* glsl */ `
varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const mirageFrag = /* glsl */ `
uniform float uTime, uNear, uGraze;
varying vec3 vW;
void main() {
  vec3 V = cameraPosition - vW;
  float d = length(V);
  V /= d;
  // like a real mirage: the hot ground shows the sky only seen very slantwise, from afar
  float graze = 1.0 - smoothstep(uGraze * 0.55, uGraze, V.y);
  float far = smoothstep(uNear, uNear * 1.5, d);
  float sh = 0.55 + 0.45 * sin(vW.x * 3.1 + uTime * 2.3) * sin(vW.z * 2.7 - uTime * 1.7);
  vec3 col = mix(vec3(0.70, 0.80, 0.90), vec3(0.96, 0.98, 1.0), sh * 0.6);
  gl_FragColor = vec4(col, graze * far * (0.35 + 0.35 * sh));
}`;

/** shimmering "water" on the given cells, seen only from afar, very slantwise */
function mirage(a: AreaCtx, cells: V2[], y: number, cs: number, rot: number, near: number, graze: number) {
  const u = { uTime: { value: 0 }, uNear: { value: near }, uGraze: { value: graze } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: mirageVert, fragmentShader: mirageFrag, transparent: true, depthWrite: false });
  const geo = flat(new THREE.PlaneGeometry(cs * 1.02, cs * 1.02));
  for (const q of cells) {
    const me = new THREE.Mesh(geo, m);
    me.position.set(q.x, y, q.z);
    me.rotation.y = rot;
    me.renderOrder = 4;
    a.dynamic.add(me);
  }
  a.onUpdate((_, t) => { u.uTime.value = t; });
}

/**
 * A plate of smooth, hot sand with two well-mouths, and nothing on it. Close by there is nothing to
 * see; from far off, looking along the ground, a mirage of water shimmers on the path's cells.
 */
export function mirageStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, plate: THREE.Material): Panel {
  const v = unit(far);
  const cs = 1.3, n = Math.max(def.w, def.h), half = (n * cs) / 2;
  const rot = Math.atan2(-v.x, -v.z);
  const fy = levelOver(a, A, half + 0.8) + 0.06;
  floorSlab(a.build, plate, A.x, fy, A.z, n * cs + 1.2, n * cs + 1.2, rot, 1.6, 'sand');
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  for (const i of wells) wellMouth(a, stone, at(Math.floor(i / def.w), i % def.w), fy);
  mirage(a, [...Array(def.w * def.h).keys()].filter((i) => on(i)).map((i) => at(Math.floor(i / def.w), i % def.w)), fy + 0.012, cs, rot, 11, 0.13);
  a.exclude(A.x, A.z, half + 2);
  const panel = lonePanel(a, def, group, P, face);
  panel.view.root.userData.clue = { x: A.x - v.x * 16, z: A.z - v.z * 16, tx: A.x, tz: A.z, up: fy };
  return panel;
}

// ───────────────────────── the strips that move ─────────────────────────

/**
 * A wooden frame with a cloth strip hanging over every cell. The strips off the path are tied down
 * to pegs and hang still; the ones of the path are loose, and the wind sways them.
 */
export function swayStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, wood: THREE.Material, stone: THREE.Material): Panel {
  const v = unit(far), u = rightOf(v);
  const cs = 1.05, n = Math.max(def.w, def.h), half = (n * cs) / 2;
  const gy = levelOver(a, A, half) - 0.1;
  const H = 3.3;
  const rot = Math.atan2(-v.x, -v.z);
  for (const sv of [-1, 1]) for (const su of [-1, 1]) {
    const q = { x: A.x + v.x * sv * (half + 0.2) + u.x * su * (half + 0.2), z: A.z + v.z * sv * (half + 0.2) + u.z * su * (half + 0.2) };
    a.build.batch.add(G.box(0.2, H + 0.4, 0.2), wood, mtx(q.x, gy + (H + 0.4) / 2, q.z, rot));
    a.world.collision.addBlocker({ x: q.x, z: q.z, r: 0.18, y0: gy, y1: gy + H });
  }
  const at = frame(def.w, def.h, A, v, cs);
  // a rod along each row, the strips hang from it
  for (let r = 0; r < def.h; r++) {
    const q = at(r, (def.w - 1) / 2);
    a.build.batch.add(G.box(n * cs + 0.6, 0.09, 0.09), wood, mtx(q.x, gy + H, q.z, rot));
  }
  for (const sv of [-1, 1]) a.build.batch.add(G.box(0.12, 0.12, n * cs + 0.6), wood, mtx(A.x + u.x * sv * (half + 0.2), gy + H + 0.08, A.z + u.z * sv * (half + 0.2), rot));
  const { on, wells } = cellsOf(def);
  const cloth = new THREE.MeshStandardMaterial({ color: '#e8dcc4', roughness: 0.95, side: THREE.DoubleSide });
  const cord = new THREE.MeshStandardMaterial({ color: '#6b5236', roughness: 1 });
  const len = 1.85;
  const strip = new THREE.PlaneGeometry(0.2, len, 1, 6).translate(0, -len / 2, 0);
  const loose: { m: THREE.Mesh; ph: number }[] = [];
  const rnd = rand(def.id.length * 977);
  for (let i = 0; i < def.w * def.h; i++) {
    const q = at(Math.floor(i / def.w), i % def.w);
    const m = new THREE.Mesh(strip, cloth);
    m.position.set(q.x, gy + H - 0.05, q.z);
    m.rotation.order = 'YXZ';
    m.rotation.y = rot + (rnd() - 0.5) * 0.3;
    m.castShadow = true;
    a.dynamic.add(m);
    if (on(i)) loose.push({ m, ph: rnd() * 6.28 });
    else {
      // tied to a peg in the sand
      const bot = gy + H - 0.05 - len;
      a.build.batch.add(G.cyl(0.012, 0.012, bot - gy + 0.1, 4), cord, mtx(q.x, gy + (bot - gy) / 2, q.z));
      a.build.batch.add(G.cyl(0.04, 0.03, 0.18, 6), wood, mtx(q.x, gy + 0.05, q.z));
    }
  }
  for (const i of wells) wellMouth(a, stone, at(Math.floor(i / def.w), i % def.w), gy + 0.08);
  a.onUpdate((_, t) => {
    for (const { m, ph } of loose) {
      m.rotation.x = Math.sin(t * 1.6 + ph) * 0.22 + Math.sin(t * 2.7 + ph * 1.7) * 0.08 + 0.12;
      m.rotation.z = Math.sin(t * 1.1 + ph * 0.7) * 0.06;
    }
  });
  a.exclude(A.x, A.z, half + 2);
  const panel = lonePanel(a, def, group, P, face);
  panel.view.root.userData.clue = { x: A.x - u.x * (half + 3), z: A.z - u.z * (half + 3), tx: A.x, tz: A.z, up: gy + 1.8 };
  return panel;
}

// ───────────────────────── the tracks of an animal ─────────────────────────

let pawTex: THREE.CanvasTexture | null = null;
function paw(): THREE.CanvasTexture {
  if (pawTex) return pawTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d')!;
  g.fillStyle = 'rgba(120,84,44,0.75)';
  const blob = (x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  blob(32, 42, 13, 11);
  blob(16, 22, 6, 7); blob(27, 14, 6, 7); blob(38, 14, 6, 7); blob(49, 22, 6, 7);
  pawTex = new THREE.CanvasTexture(cv);
  pawTex.colorSpace = THREE.SRGBColorSpace;
  return pawTex;
}

/**
 * Tracks of an animal that went from one water-hole to the other, over the open sand: a paw-print
 * every third of a cell. Where `hidden` has '?', the wind has heaped sand over them.
 */
export function tracksStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, hidden: string): Panel {
  const v = unit(far);
  const cs = 1.1;
  const at = frame(def.w, def.h, A, v, cs);
  const { wells } = cellsOf(def);
  const m = hidden.replace(/\//g, '');
  const order = pathOrder(def);
  const mat = new THREE.MeshBasicMaterial({ map: paw(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const geo = flat(new THREE.PlaneGeometry(0.2, 0.2));
  let side = 1;
  for (let k = 1; k < order.length; k++) {
    const i0 = order[k - 1], i1 = order[k];
    const p0 = at(Math.floor(i0 / def.w), i0 % def.w), p1 = at(Math.floor(i1 / def.w), i1 % def.w);
    const dir = unit({ x: p1.x - p0.x, z: p1.z - p0.z }), sd = rightOf(dir);
    for (const s of [1 / 6, 1 / 2, 5 / 6]) {
      const cell = s < 0.5 ? i0 : i1;
      if (m[cell] === '?') continue;
      const x = p0.x + (p1.x - p0.x) * s + sd.x * side * 0.08, z = p0.z + (p1.z - p0.z) * s + sd.z * side * 0.08;
      const pm = new THREE.Mesh(geo, mat);
      pm.position.set(x, a.y(x, z) + 0.05, z);
      pm.rotation.y = Math.atan2(-dir.x, -dir.z);
      a.dynamic.add(pm);
      side = -side;
    }
  }
  // the two water-holes
  for (const i of wells) {
    const q = at(Math.floor(i / def.w), i % def.w);
    const y = a.y(q.x, q.z);
    stoneRing(a, stone, q, y - 0.05, 0.42, 0.14, 0.16, 12);
    const w = new THREE.Mesh(flat(new THREE.CircleGeometry(0.36, 20)), new THREE.MeshStandardMaterial({ color: '#4f8a94', roughness: 0.15, metalness: 0.2 }));
    w.position.set(q.x, y + 0.05, q.z);
    a.dynamic.add(w);
  }
  // the drift over the hidden part
  const hid = [...m].map((ch, i) => (ch === '?' ? i : -1)).filter((i) => i >= 0);
  if (hid.length) {
    const c = hid.map((i) => at(Math.floor(i / def.w), i % def.w)).reduce((s, q) => ({ x: s.x + q.x / hid.length, z: s.z + q.z / hid.length }), { x: 0, z: 0 });
    const heap = new THREE.Mesh(G.sphere(1, 18), M.sandSmooth());
    heap.scale.set(cs * 1.5, 0.45, cs * 1.5);
    heap.position.set(c.x, a.y(c.x, c.z) - 0.12, c.z);
    heap.receiveShadow = true;
    a.dynamic.add(heap);
  }
  a.exclude(A.x, A.z, (def.w * cs) / 2 + 1.5);
  const panel = lonePanel(a, def, group, P, face);
  panel.view.root.userData.clue = { x: A.x - v.x * 4, z: A.z - v.z * 4, tx: A.x, tz: A.z, look: 'down' };
  return panel;
}

// ───────────────────────── still water that reflects ─────────────────────────

/**
 * A reflecting water surface that stays light: a small reflection texture, redrawn only every third
 * frame and only while someone is near (each redraw renders the whole scene once more).
 */
export function lightReflector(a: AreaCtx, w: number, d: number, color: string, near = 22) {
  const water = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: 320, textureHeight: 320, color: new THREE.Color(color) });
  const draw = water.onBeforeRender;
  let frame = 0;
  water.onBeforeRender = function (...args: Parameters<typeof draw>) {
    if (frame++ % 3 === 0) draw.apply(this, args);
  };
  const cam = a.world.engine.camera;
  let pos: THREE.Vector3 | null = null;
  a.onUpdate(() => {
    pos ??= water.getWorldPosition(new THREE.Vector3());
    water.visible = Math.hypot(cam.position.x - pos.x, cam.position.z - pos.z) < near;
  });
  return water;
}

// ───────────────────────── half in the stone, half in the water ─────────────────────────

/**
 * A pool, and rising from its far side a plain wall. In it, over the path's cells, stones jut out a
 * hand's breadth — sloped on top, the wall's own colour, throwing no shadow: looking at the wall
 * there is nothing to see. Only from below can their flat dark undersides be seen — and the only
 * place that looks at them from below is the water. (Laid out upside down, so that the reflection
 * reads the right way up.)
 */
export function mirrorHalfStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, toward: V2, stone: THREE.Material, y: number): Panel {
  const n = unit(toward); // the wall faces this way (towards the viewer)
  const right = { x: n.z, z: -n.x };
  const cs = 0.62;
  const PW = def.w * cs + 1.6, PD = 3.2;
  const rot = Math.atan2(n.x, n.z);
  const wy = y + 0.3;
  const pc = { x: A.x + n.x * PD / 2, z: A.z + n.z * PD / 2 };
  // curb
  for (const s of [-1, 1]) {
    a.build.batch.add(G.box(PW + 0.5, 0.4, 0.25, 0.02), stone, mtx(pc.x + n.x * s * (PD / 2 + 0.12), y + 0.2, pc.z + n.z * s * (PD / 2 + 0.12), rot));
    a.build.batch.add(G.box(0.25, 0.4, PD, 0.02), stone, mtx(pc.x + right.x * s * (PW / 2 + 0.12), y + 0.2, pc.z + right.z * s * (PW / 2 + 0.12), rot));
  }
  const water = lightReflector(a, PW, PD, '#9fb9b6');
  water.rotation.order = 'YXZ';
  water.rotation.y = rot;
  water.rotation.x = -Math.PI / 2;
  water.position.set(pc.x, wy, pc.z);
  a.dynamic.add(water);
  a.world.collision.addBlocker({ x: pc.x, z: pc.z, hw: PW / 2 + 0.25, hd: PD / 2 + 0.25, rot, y0: y, y1: y + 0.4 });
  // the wall, from the water up
  const WH = def.h * cs + 0.9;
  a.build.batch.add(G.box(PW + 0.6, WH + 0.5, 0.6, 0.02), stone, mtx(A.x - n.x * 0.3, wy - 0.5 + (WH + 0.5) / 2, A.z - n.z * 0.3, rot));
  a.world.collision.addBlocker({ x: A.x - n.x * 0.3, z: A.z - n.z * 0.3, hw: (PW + 0.6) / 2, hd: 0.3, rot, y0: y, y1: wy + WH });
  const { on } = cellsOf(def);
  const depth = 0.24, sz = cs * 0.9;
  // (dark only for an eye below the water — i.e. in the reflection; seen from above, wall-coloured)
  const under = new THREE.MeshStandardMaterial({ color: '#c49a62', roughness: 1 });
  under.onBeforeCompile = (sh) => {
    sh.uniforms.uWater = { value: wy };
    sh.fragmentShader = 'uniform float uWater;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.04, 0.03), step(cameraPosition.y, uWater));');
  };
  under.customProgramCacheKey = () => 'underside' + wy.toFixed(2);
  const slopeG = new THREE.PlaneGeometry(sz, Math.hypot(depth, sz)).rotateX(-Math.atan2(depth, sz));
  for (let r = 0; r < def.h; r++) for (let c = 0; c < def.w; c++) {
    const i = r * def.w + c;
    if (!on(i)) continue;
    // (row 0 lowest: in the water it is the one nearest the far edge — on top, as on the panel)
    const bottom = wy + 0.15 + r * cs;
    const q = { x: A.x + right.x * (c - (def.w - 1) / 2) * cs, z: A.z + right.z * (c - (def.w - 1) / 2) * cs };
    const u = new THREE.Mesh(flat(new THREE.PlaneGeometry(sz, depth)).rotateX(Math.PI), isWell(def, i) ? stone : under);
    u.position.set(q.x + n.x * depth / 2, bottom, q.z + n.z * depth / 2);
    u.rotation.y = rot;
    a.dynamic.add(u);
    if (isWell(def, i)) {
      const ring = new THREE.Mesh(flat(new THREE.RingGeometry(sz * 0.18, sz * 0.38, 18)).rotateX(Math.PI), under);
      ring.position.set(q.x + n.x * depth / 2, bottom - 0.002, q.z + n.z * depth / 2);
      ring.rotation.y = rot;
      a.dynamic.add(ring);
    }
    const sl = new THREE.Mesh(slopeG, stone);
    sl.position.set(q.x + n.x * depth / 2, bottom + sz / 2, q.z + n.z * depth / 2);
    sl.rotation.y = rot;
    a.dynamic.add(sl);
  }
  const panel = lonePanel(a, def, group, P, face, y);
  panel.view.root.userData.clue = { x: pc.x + n.x * (PD / 2 + 1.2), z: pc.z + n.z * (PD / 2 + 1.2), tx: A.x, tz: A.z, up: wy };
  return panel;
}

// ───────────────────────── the red glass ─────────────────────────

/**
 * The wall's paint: a patchwork of many colours with red and blue-green scribbles over it — nothing
 * else, nothing of the path in it. (What the red glass shows is drawn by the wall's own shader, and
 * only where you look at it through the glass: see `revealThrough`.)
 */
function scribbleTexture(def: PuzzleDef, seed: number): THREE.CanvasTexture {
  const px = 96, w = def.w, h = def.h, sub = 6;
  const cv = document.createElement('canvas');
  cv.width = (w + 1) * px;
  cv.height = (h + 1) * px;
  const g = cv.getContext('2d')!;
  const rnd = rand(seed);
  const pal = ['#4f8fd0', '#3f9a8a', '#5a86c4', '#46a070', '#6a7fd8', '#3d94a8', '#b273bc', '#bc6ca0', '#ad7989', '#b773cb', '#b07c6c', '#bc6fb3'];
  const step = px / sub;
  for (let y = 0; y < cv.height; y += step) for (let x = 0; x < cv.width; x += step) {
    g.fillStyle = pal[Math.floor(rnd() * pal.length)];
    g.fillRect(x, y, step + 0.5, step + 0.5);
  }
  g.lineCap = 'round';
  const ink = ['#e0402e', '#ea5a3e', '#d0453a', '#2f8a9a', '#3f7fd0', '#3a9a5a'];
  for (let k = 0; k < 760; k++) {
    const x = rnd() * cv.width, y = rnd() * cv.height;
    const blue = rnd() < 0.45;
    g.strokeStyle = ink[(blue ? 3 : 0) + Math.floor(rnd() * 3)];
    g.lineWidth = blue ? 1.5 + rnd() * 2 : 2 + rnd() * 4;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + (rnd() - 0.5) * 80, y + (rnd() - 0.5) * 80, x + (rnd() - 0.5) * 120, y + (rnd() - 0.5) * 120);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** white on the path's cells (a round hole in each well), on the same layout as the paint */
function pathMask(def: PuzzleDef): THREE.CanvasTexture {
  const px = 64, w = def.w, h = def.h;
  const cv = document.createElement('canvas');
  cv.width = (w + 1) * px;
  cv.height = (h + 1) * px;
  const g = cv.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, cv.width, cv.height);
  const { on } = cellsOf(def);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    if (!on(i)) continue;
    const x = (c + 0.5) * px, y = (r + 0.5) * px;
    g.fillStyle = '#fff';
    g.fillRect(x + 4, y + 4, px - 8, px - 8);
    if (isWell(def, i)) {
      g.fillStyle = '#000';
      g.beginPath();
      g.arc(x + px / 2, y + px / 2, px * 0.22, 0, Math.PI * 2);
      g.fill();
    }
  }
  return new THREE.CanvasTexture(cv);
}

/**
 * Makes a material show `mask` (darkening its colour there) only on the parts of it seen through
 * the rectangle of a pane (centre c, normal n, axes u and v, half sizes hu and hv) — the ink that
 * only red light shows.
 */
function revealThrough(m: THREE.MeshStandardMaterial, mask: THREE.Texture, c: THREE.Vector3, n: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, hu: number, hv: number) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uMask: { value: mask }, uPC: { value: c }, uPN: { value: n }, uPU: { value: u }, uPV: { value: v }, uHalf: { value: new THREE.Vector2(hu, hv) } });
    sh.vertexShader = 'varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWPos;\nuniform sampler2D uMask;\nuniform vec3 uPC, uPN, uPU, uPV;\nuniform vec2 uHalf;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  {
    vec3 rd = vWPos - cameraPosition;
    float den = dot(rd, uPN);
    float seen = 0.0;
    if (abs(den) > 1e-5) {
      float t = dot(uPC - cameraPosition, uPN) / den;
      if (t > 0.0 && t < 1.0) {
        vec3 hit = cameraPosition + rd * t - uPC;
        if (abs(dot(hit, uPU)) < uHalf.x && abs(dot(hit, uPV)) < uHalf.y) seen = 1.0;
      }
    }
    float ink = texture2D(uMask, vMapUv).r;
    diffuseColor.rgb *= mix(1.0, 0.1, ink * seen);
  }`);
  };
  m.customProgramCacheKey = () => 'reveal' + mask.uuid;
}

/** a glass that lets through only red light (it multiplies what is behind it) */
const redGlass = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.08, 0.06), blending: THREE.MultiplyBlending, transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });

/** a ruined bit of wall with a window, and a pane of red glass in it */
function glassWindow(a: AreaCtx, stone: THREE.Material, G0: V2, n: V2, y: number, size = 0.7) {
  const rot = Math.atan2(n.x, n.z);
  const right = { x: n.z, z: -n.x };
  const eh = 1.62, WW = 2.6, WH = 2.5;
  const box = (dx: number, y0: number, w: number, h: number) => {
    a.build.batch.add(G.box(w, h, 0.35, 0.02), stone, mtx(G0.x + right.x * dx, y0 + h / 2, G0.z + right.z * dx, rot));
    a.world.collision.addBlocker({ x: G0.x + right.x * dx, z: G0.z + right.z * dx, hw: w / 2, hd: 0.18, rot, y0, y1: y0 + h });
  };
  const side = (WW - size) / 2;
  box(0, y, WW, eh - size / 2);
  box(0, y + eh + size / 2, WW * 0.8, WH - eh - size / 2);
  box(-(size / 2 + side / 2), y + eh - size / 2, side, size);
  box(size / 2 + side / 2, y + eh - size / 2, side, size);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(size, size), redGlass());
  pane.position.set(G0.x, y + eh, G0.z);
  pane.rotation.y = rot;
  pane.renderOrder = 50;
  a.dynamic.add(pane);
  return { c: pane.position.clone(), n: new THREE.Vector3(n.x, 0, n.z), u: new THREE.Vector3(right.x, 0, right.z), v: new THREE.Vector3(0, 1, 0), half: size / 2 };
}

/**
 * A wall painted in a jumble of colours and scribbles. A few steps away stands a bit of ruined wall
 * with a red glass in its window: looked at through it (and only so), an ink that only red light
 * shows comes out of the jumble — the path. Without the glass there is nothing of it to see.
 */
export function redGlassStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, Wc: V2, toward: V2, Gw: V2, stone: THREE.Material, y: number): Panel {
  const n = unit(toward);
  const rot = Math.atan2(n.x, n.z);
  const cs = 0.5;
  const size = (def.w + 1) * cs;
  a.build.batch.add(G.box(size + 1.2, 3.4, 0.45, 0.03), stone, mtx(Wc.x - n.x * 0.23, y + 1.7, Wc.z - n.z * 0.23, rot));
  a.world.collision.addBlocker({ x: Wc.x - n.x * 0.23, z: Wc.z - n.z * 0.23, hw: (size + 1.2) / 2, hd: 0.23, rot, y0: y, y1: y + 3.4 });
  const gn = unit({ x: Wc.x - Gw.x, z: Wc.z - Gw.z });
  const pane = glassWindow(a, stone, Gw, gn, y);
  const pm = new THREE.MeshStandardMaterial({ map: scribbleTexture(def, 4242), roughness: 0.9 });
  revealThrough(pm, pathMask(def), pane.c, pane.n, pane.u, pane.v, pane.half, pane.half);
  const paint = new THREE.Mesh(new THREE.PlaneGeometry(size, size), pm);
  paint.position.set(Wc.x + n.x * 0.01, y + 1.75, Wc.z + n.z * 0.01);
  paint.rotation.y = rot;
  a.dynamic.add(paint);
  const panel = lonePanel(a, def, group, P, face, y);
  panel.view.root.userData.clue = { x: Gw.x - gn.x * 0.45, z: Gw.z - gn.z * 0.45, tx: Wc.x, tz: Wc.z, up: y + 1.75 };
  return panel;
}

// ───────────────────────── the glint of mica ─────────────────────────

const glintVert = /* glsl */ `
attribute vec3 aN;
attribute float aSeed;
uniform vec3 uSun;
varying float vI;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec3 V = normalize(cameraPosition - w.xyz);
  // a flat flake throws the sun into your eye only when it lies just so between the two
  vec3 r = reflect(-uSun, normalize(aN));
  vI = pow(max(dot(r, V), 0.0), 260.0) * step(0.0, uSun.y);
  vec4 mv = viewMatrix * w;
  gl_PointSize = (1.5 + 2.5 * vI) * (30.0 / max(1.0, -mv.z));
  gl_Position = projectionMatrix * mv;
}`;
const glintFrag = /* glsl */ `
varying float vI;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = max(0.0, 1.0 - length(c) * 2.0);
  if (vI < 0.02) discard;
  gl_FragColor = vec4(vec3(1.0, 0.95, 0.8) * min(vI, 1.0), d * min(1.0, vI * 1.5));
}`;

/**
 * A bed of pale sand with two well-mouths. On the path's cells the sand is full of tiny flakes of
 * mica (and a few elsewhere, astray): each flake throws the sun into your eye only when you stand
 * opposite the sun, looking at it at the sun's own height. From anywhere else: plain sand.
 * `withMirage`: only the first half of the path has mica; the rest shows only as a mirage, from
 * afar — the two halves are seen from very different places.
 */
export function glintStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, plate: THREE.Material, y: number, withMirage = false): Panel {
  const v = unit(far);
  const cs = 1.15, n = Math.max(def.w, def.h);
  const rot = Math.atan2(-v.x, -v.z);
  floorSlab(a.build, plate, A.x, y + 0.05, A.z, n * cs + 1, n * cs + 1, rot, 0.2, 'sand');
  const at = frame(def.w, def.h, A, v, cs);
  const { on, wells } = cellsOf(def);
  for (const i of wells) wellMouth(a, stone, at(Math.floor(i / def.w), i % def.w), y + 0.05);
  const rnd = rand(def.id.length * 61 + 3);
  const pos: number[] = [], nor: number[] = [], seed: number[] = [];
  const flake = (q: V2) => {
    pos.push(q.x + (rnd() - 0.5) * cs * 0.9, y + 0.056, q.z + (rnd() - 0.5) * cs * 0.9);
    const t = rnd() * 0.22, ph = rnd() * 6.3;
    nor.push(Math.sin(t) * Math.cos(ph), Math.cos(t), Math.sin(t) * Math.sin(ph));
    seed.push(rnd());
  };
  // (withMirage: the first half of the path glints, the second half only shows as a mirage from afar)
  const order = pathOrder(def).filter((i) => !wells.includes(i));
  const mirageCells = new Set(withMirage ? order.slice(Math.ceil(order.length / 2)) : []);
  for (let i = 0; i < def.w * def.h; i++) {
    const q = at(Math.floor(i / def.w), i % def.w);
    const k = on(i) && !wells.includes(i) && !mirageCells.has(i) ? 420 : rnd() < 0.3 ? 14 : 0;
    for (let j = 0; j < k; j++) flake(q);
  }
  if (withMirage) mirage(a, [...mirageCells].map((i) => at(Math.floor(i / def.w), i % def.w)), y + 0.062, cs, rot, 11, 0.13);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aN', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  const u = { uSun: { value: new THREE.Vector3(0, 1, 0) } };
  const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: glintVert, fragmentShader: glintFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  pts.frustumCulled = false;
  a.dynamic.add(pts);
  a.onUpdate(() => u.uSun.value.copy(a.world.sky.lightDir).normalize());
  a.exclude(A.x, A.z, (n * cs) / 2 + 1.5);
  const panel = lonePanel(a, def, group, P, face, y);
  panel.view.root.userData.clue = { x: A.x, z: A.z, tx: A.x, tz: A.z, sun: true };
  return panel;
}

// ───────────────────────── water in channels ─────────────────────────

/**
 * A stone floor cut into a grid of little basins joined by channels, with a stone gate dropped in
 * most of the channels. Water rises in one well and runs through every open channel — into dead
 * ends too. The path is the water's way from the one well to the other.
 */
export function channelsStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, y: number, water = true, missing = 0): Panel {
  const v = unit(far), u = rightOf(v);
  const cs = 1.0, n = Math.max(def.w, def.h);
  const rot = Math.atan2(-v.x, -v.z);
  floorSlab(a.build, stone, A.x, y + 0.12, A.z, n * cs + 0.8, n * cs + 0.8, rot, 1.4);
  const top = y + 0.121;
  const at = frame(def.w, def.h, A, v, cs);
  const open = treeAround(def, def.id.length * 131, 0.75);
  const { wells } = cellsOf(def);
  const reach = new Set<number>([wells[0]]);
  // the water reaches every cell joined to the source by open channels
  for (let grow = true; grow;) {
    grow = false;
    for (const e of open) {
      const [p, q] = e.split('-').map(Number);
      if (reach.has(p) !== reach.has(q)) { reach.add(p); reach.add(q); grow = true; }
    }
  }
  const dark = new THREE.MeshStandardMaterial({ color: '#7a6448', roughness: 1 });
  const wet = new THREE.MeshStandardMaterial({ color: '#4f9fb0', roughness: 0.1, metalness: 0.2, emissive: '#16424c', emissiveIntensity: 0.4 });
  const basin = flat(new THREE.PlaneGeometry(0.38, 0.38));
  for (let i = 0; i < def.w * def.h; i++) {
    const q = at(Math.floor(i / def.w), i % def.w);
    const m = new THREE.Mesh(basin, water && reach.has(i) ? wet : dark);
    m.position.set(q.x, top, q.z);
    m.rotation.y = rot;
    a.dynamic.add(m);
  }
  for (const i of wells) wellMouth(a, stone, at(Math.floor(i / def.w), i % def.w), top - 0.01, 0.3);
  const gateM = stone;
  // gates that are gone: only the mark where each stood is left, seen only from high above
  const gone = missing ? goneGates(def, open, missing) : new Set<string>();
  const markM = new THREE.ShaderMaterial({ vertexShader: mirageVert, fragmentShader: markFrag, transparent: true, depthWrite: false });
  const markGeo = flat(new THREE.PlaneGeometry(0.34, 0.11));
  for (let i = 0; i < def.w * def.h; i++) for (const j of neighbours(def, i)) {
    if (j < i) continue;
    const p = at(Math.floor(i / def.w), i % def.w), q = at(Math.floor(j / def.w), j % def.w);
    const mid = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 };
    const along = unit({ x: q.x - p.x, z: q.z - p.z });
    const ry = Math.atan2(along.x, along.z);
    const ch = new THREE.Mesh(flat(new THREE.PlaneGeometry(0.12, cs - 0.38)), water && open.has(edgeKey(i, j)) && reach.has(i) ? wet : dark);
    ch.position.set(mid.x, top, mid.z);
    ch.rotation.y = ry;
    a.dynamic.add(ch);
    if (gone.has(edgeKey(i, j))) {
      const mk = new THREE.Mesh(markGeo, markM);
      mk.position.set(mid.x, top + 0.004, mid.z);
      mk.rotation.y = ry;
      mk.renderOrder = 4;
      a.dynamic.add(mk);
    } else if (!open.has(edgeKey(i, j))) a.build.batch.add(G.box(0.3, 0.2, 0.06, 0.01), gateM, mtx(mid.x, top + 0.1, mid.z, ry));
  }
  void u;
  const panel = lonePanel(a, def, group, P, face, y);
  panel.view.root.userData.clue = { x: A.x + v.x * (n * cs / 2 + 1.4), z: A.z + v.z * (n * cs / 2 + 1.4), tx: A.x, tz: A.z, look: 'down' };
  return panel;
}

/** the mark a gone gate left: shown only to an eye well above it (a roof), looking down */
const markFrag = /* glsl */ `
varying vec3 vW;
void main() {
  vec3 V = cameraPosition - vW;
  float up = smoothstep(3.2, 4.4, V.y) * smoothstep(0.45, 0.7, normalize(V).y);
  gl_FragColor = vec4(0.78, 0.68, 0.52, 0.95 * up);
}`;

/** how many ways (up to max) join the wells through the open channels, keeping the path's rules */
export function channelRoutes(def: PuzzleDef, open: Set<string>, max = 3): number {
  const { wells } = cellsOf(def);
  const [A, B] = wells;
  const on = new Set<number>([A]);
  let n = 0;
  const go = (i: number) => {
    if (n >= max) return;
    for (const j of neighbours(def, i)) {
      if (on.has(j) || !open.has(edgeKey(i, j))) continue;
      if (neighbours(def, j).some((k) => k !== i && on.has(k))) continue;
      if (j === B) { n++; continue; }
      if (wells.includes(j)) continue;
      on.add(j);
      if (!neighbours(def, j).includes(B) || open.has(edgeKey(j, B))) go(j);
      on.delete(j);
    }
  };
  go(A);
  return n;
}

/** `k` closed channels whose gates are gone: with them open, the way is no longer one */
export function goneGates(def: PuzzleDef, open: Set<string>, k: number): Set<string> {
  const closed: string[] = [];
  for (let i = 0; i < def.w * def.h; i++) for (const j of neighbours(def, i)) if (j > i && !open.has(edgeKey(i, j))) closed.push(edgeKey(i, j));
  let best = new Set<string>(), bestN = 0;
  for (let s = 1; s < 400; s++) {
    const rnd = rand(def.id.length * 977 + s);
    const pick = new Set<string>();
    while (pick.size < Math.min(k, closed.length)) pick.add(closed[Math.floor(rnd() * closed.length)]);
    const n = channelRoutes(def, new Set([...open, ...pick]), 4);
    if (n > bestN) { best = pick; bestN = n; }
    if (n >= 4) break;
  }
  return best;
}

// ───────────────────────── two pierced walls ─────────────────────────

/**
 * Two walls one behind the other, both full of holes. From one spot only (the eye E looking along
 * `dir`, tilted up by `tilt`), the holes of the path in the near wall line up with the ones in the
 * far wall and the sky shows through them; every other hole looks onto stone. If `waterY` is given,
 * E is the mirror image (under the water) of someone at the pool's edge: then they line up only in
 * the reflection.
 */
export function pierceStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, E: THREE.Vector3, dir: V2, stone: THREE.Material, y: number, o: { tilt?: number; dA?: number; dB?: number; csB?: number; pool?: { y: number; from: number; to: number; width: number } } = {}): Panel {
  const d = unit(dir), right = rightOf(d);
  const tilt = o.tilt ?? 0.21, dA = o.dA ?? 3.2, dB = o.dB ?? 7, csB = o.csB ?? 0.72;
  const n = { x: -d.x, z: -d.z }; // walls face the eye
  const rot = Math.atan2(n.x, n.z);
  const centreB = new THREE.Vector3(E.x + d.x * dB, E.y + Math.tan(tilt) * dB, E.z + d.z * dB);
  const { on } = cellsOf(def);
  // (in a reflection everything is upside down: then the holes are cut upside down, so that the
  // water shows the path the right way up)
  const pathAt = (rr: number, cc: number) => on((o.pool ? def.h - 1 - rr : rr) * def.w + cc);
  const rnd = rand(def.id.length * 71);
  const pad = 2;
  const W = def.w + pad * 2, H = def.h + pad * 2;
  const decoys = (count: number, avoid = new Set<number>()) => {
    const s = new Set<number>();
    while (s.size < count) {
      const r = Math.floor(rnd() * H), c = Math.floor(rnd() * W);
      const rr = r - pad, cc = c - pad;
      if (rr >= 0 && rr < def.h && cc >= 0 && cc < def.w && pathAt(rr, cc)) continue;
      // (a stray hole in both walls at the same cell would let the sky through off the path)
      if (avoid.has(r * W + c)) continue;
      s.add(r * W + c);
    }
    return s;
  };
  const build = (dist: number, holes: Set<number>) => {
    const cs = csB * (dist / dB);
    const c = E.clone().lerp(centreB, dist / dB);
    const cell = wallFrame(W, H, c, n, cs);
    const ground = o.pool ? o.pool.y - 0.3 : Math.min(groundY(a, c.x, c.z), y);
    const bottomRow = cell(H - 1, 0).y - cs / 2;
    const topRow = cell(0, 0).y + cs / 2;
    const thick = 0.1;
    // solid below and above the pierced band
    const mid = new THREE.Vector3(c.x, 0, c.z);
    const wAll = W * cs;
    if (bottomRow > ground) a.build.batch.add(G.box(wAll, bottomRow - ground, thick), stone, mtx(mid.x, ground + (bottomRow - ground) / 2, mid.z, rot));
    a.build.batch.add(G.box(wAll, 0.4, thick + 0.08, 0.02), stone, mtx(mid.x, topRow + 0.2, mid.z, rot));
    for (let r = 0; r < H; r++) {
      let runStart = -1;
      for (let col = 0; col <= W; col++) {
        const hole = col < W && (holes.has(r * W + col) || (r >= pad && r < pad + def.h && col >= pad && col < pad + def.w && pathAt(r - pad, col - pad)));
        const solid = col < W && !hole;
        if (solid && runStart < 0) runStart = col;
        if (!solid && runStart >= 0) {
          const p0 = cell(r, runStart), p1 = cell(r, col - 1);
          a.build.batch.add(G.box((col - runStart) * cs, cs, thick), stone, mtx((p0.x + p1.x) / 2, p0.y, (p0.z + p1.z) / 2, rot));
          runStart = -1;
        }
      }
    }
    a.world.collision.addBlocker({ x: c.x, z: c.z, hw: wAll / 2, hd: 0.2, rot, y0: ground, y1: topRow + 0.4 });
  };
  const nearHoles = decoys(6);
  build(dA, nearHoles);
  build(dB, decoys(8, nearHoles));
  if (o.pool) {
    const p = o.pool;
    const pc = { x: E.x + d.x * (p.from + p.to) / 2, z: E.z + d.z * (p.from + p.to) / 2 };
    const PD = p.to - p.from;
    const water = lightReflector(a, p.width, PD, '#a3bcbc');
    water.rotation.order = 'YXZ';
    water.rotation.y = rot;
    water.rotation.x = -Math.PI / 2;
    water.position.set(pc.x, p.y, pc.z);
    a.dynamic.add(water);
    for (const s of [-1, 1]) a.build.batch.add(G.box(0.3, p.y - y + 0.15, PD + 0.6), stone, mtx(pc.x + right.x * s * (p.width / 2 + 0.15), y + (p.y - y + 0.15) / 2, pc.z + right.z * s * (p.width / 2 + 0.15), rot));
    a.build.batch.add(G.box(p.width + 0.6, p.y - y + 0.15, 0.3), stone, mtx(pc.x - d.x * (PD / 2 + 0.15), y + (p.y - y + 0.15) / 2, pc.z - d.z * (PD / 2 + 0.15), rot));
    a.world.collision.addBlocker({ x: pc.x, z: pc.z, hw: p.width / 2 + 0.3, hd: PD / 2 + 0.3, rot, y0: y, y1: p.y + 0.15 });
  }
  a.exclude(centreB.x, centreB.z, 6);
  const panel = lonePanel(a, def, group, P, face, y);
  const eye = o.pool ? new THREE.Vector3(E.x, 2 * o.pool.y - E.y, E.z) : E;
  panel.view.root.userData.clue = o.pool
    ? { x: eye.x, z: eye.z, tx: E.x + d.x * (o.pool.from + 0.8), tz: E.z + d.z * (o.pool.from + 0.8), up: o.pool.y, floor: eye.y - 1.62 }
    : { x: E.x, z: E.z, tx: centreB.x, tz: centreB.z, up: centreB.y, floor: E.y - 1.62, exact: true };
  return panel;
}

// ───────────────────────── pieces that come together from one spot ─────────────────────────

/**
 * Broken column stumps of every height, a block on each, scattered over the ground; and two drums
 * lying on their side. From one spot (unmarked) each block covers one cell of the path and the
 * drums are its wells, all fitting together; from anywhere else they are ruins.
 */
export function ruinsAlignStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, E: THREE.Vector3, dir: V2, block: THREE.Material, stump: THREE.Material, y: number, o: { tilt?: number; D0?: number; cs?: number; kMin?: number; kMax?: number } = {}): Panel {
  const f = unit(dir), r = rightOf(f);
  const tilt = o.tilt ?? 0.05, D0 = o.D0 ?? 7, cs = o.cs ?? 0.62;
  const { on } = cellsOf(def);
  const rnd = rand(def.id.length * 53 + 5);
  const kMin = o.kMin ?? 0.5, kMax = o.kMax ?? 1.45;
  const used: V2[] = [];
  for (let i = 0; i < def.w * def.h; i++) {
    if (!on(i)) continue;
    const row = Math.floor(i / def.w), col = i % def.w;
    const c = new THREE.Vector3(E.x + f.x * D0 + r.x * (col - (def.w - 1) / 2) * cs, E.y + Math.tan(tilt) * D0 + ((def.h - 1) / 2 - row) * cs, E.z + f.z * D0 + r.z * (col - (def.w - 1) / 2) * cs);
    let q = E.clone();
    for (let tries = 0; tries < 12; tries++) {
      const k = kMin + rnd() * (kMax - kMin);
      q = E.clone().lerp(c, k);
      if (used.every((u) => Math.hypot(u.x - q.x, u.z - q.z) > 0.55)) break;
    }
    used.push({ x: q.x, z: q.z });
    const k = E.distanceTo(q) / E.distanceTo(c);
    const s = cs * k * 0.94;
    if (isWell(def, i)) {
      const drum = new THREE.Mesh(G.cyl(s * 0.5, s * 0.5, s * 1.1, 16), block);
      drum.position.copy(q);
      drum.lookAt(E);
      drum.rotateX(Math.PI / 2);
      drum.castShadow = true;
      a.dynamic.add(drum);
    } else {
      const m = new THREE.Mesh(G.box(s, s, s, 0.02), block);
      m.position.copy(q);
      m.lookAt(E);
      m.castShadow = true;
      a.dynamic.add(m);
    }
    const gy = groundY(a, q.x, q.z);
    const h = q.y - s * 0.5 - gy;
    if (h > 0.08) {
      a.build.batch.add(G.cyl(0.03, 0.04, h, 6), stump, mtx(q.x, gy + h / 2, q.z));
      a.build.batch.add(G.cyl(0.16, 0.2, 0.25, 8), stump, mtx(q.x, gy + 0.12, q.z));
      a.world.collision.addBlocker({ x: q.x, z: q.z, r: 0.18, y0: gy, y1: q.y });
    }
  }
  const panel = lonePanel(a, def, group, P, face, y);
  panel.view.root.userData.clue = { x: E.x, z: E.z, tx: E.x + f.x * D0, tz: E.z + f.z * D0, up: E.y + Math.tan(tilt) * D0, floor: E.y - 1.62, exact: true };
  return panel;
}

// ───────────────────────── the maze ─────────────────────────

/**
 * A roofless ruin of corridors taller than you, its plan the panel's grid: you go in at one well
 * and the only way through to the other well is the path. With `loops` there are several ways
 * through — then sand lies over every cell but the right way's (bare stone, near the same colour).
 */
export function mazeStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, floorM: THREE.Material, loops = 0): Panel {
  const v = unit(far), u = rightOf(v);
  const cs = 2.3, t = 0.32, WH = 2.6, n = Math.max(def.w, def.h), half = (n * cs) / 2;
  const rot = Math.atan2(-v.x, -v.z);
  const fy = levelOver(a, A, half + 1.5) + 0.1;
  floorSlab(a.build, loops ? stone : floorM, A.x, fy, A.z, n * cs + 3, n * cs + 3, rot, 2.2);
  const at = frame(def.w, def.h, A, v, cs);
  const open = treeAround(def, def.id.length * 17 + 3, 1, loops);
  const { on, wells } = cellsOf(def);
  // with loops there are other ways through: only the right way's floor shows a mirage, looking along a corridor
  // with loops there are other ways through: wind-blown sand lies in drifts over every cell but
  // the right way's, whose stone floor is bare (sand and stone near the same colour: look closely)
  if (loops) {
    const sandM = M.sandSmooth();
    const rnd = rand(def.id.length * 7 + 11);
    for (let i = 0; i < def.w * def.h; i++) {
      if (on(i)) continue;
      const q = at(Math.floor(i / def.w), i % def.w);
      for (let k = 0; k < 3; k++) {
        const s0 = cs * (0.32 + rnd() * 0.12);
        a.build.batch.add(G.sphere(1, 10), sandM, mtx(q.x + (rnd() - 0.5) * cs * 0.4, fy - 0.03, q.z + (rnd() - 0.5) * cs * 0.4, rnd() * 3, s0, 0.09 + rnd() * 0.05, s0 * 1.2));
      }
    }
  }
  const wall = (p: V2, along: V2, len: number) => {
    const ry = Math.atan2(along.x, along.z);
    a.build.batch.add(G.box(t, WH, len + t, 0.02), stone, mtx(p.x, fy + WH / 2, p.z, ry));
    a.world.collision.addBlocker({ x: p.x, z: p.z, hw: t / 2, hd: (len + t) / 2, rot: ry, y0: fy, y1: fy + WH });
  };
  // inner walls between cells not joined
  for (let i = 0; i < def.w * def.h; i++) for (const j of neighbours(def, i)) {
    if (j < i || open.has(edgeKey(i, j))) continue;
    const p = at(Math.floor(i / def.w), i % def.w), q = at(Math.floor(j / def.w), j % def.w);
    const across = rightOf(unit({ x: q.x - p.x, z: q.z - p.z }));
    wall({ x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }, across, cs);
  }
  // the outer walls, open at the two wells (if they lie on the edge)
  const doorAt = new Set<string>();
  for (const i of wells) {
    const r = Math.floor(i / def.w), c = i % def.w;
    if (r === 0) doorAt.add(`r-1,${c}`); else if (r === def.h - 1) doorAt.add(`r${def.h},${c}`); else if (c === 0) doorAt.add(`c${r},-1`); else if (c === def.w - 1) doorAt.add(`c${r},${def.w}`);
  }
  for (let c = 0; c < def.w; c++) for (const r of [-1, def.h]) {
    if (doorAt.has(`r${r},${c}`)) continue;
    const p = at(r === -1 ? -0.5 : def.h - 0.5, c);
    wall(p, u, cs);
  }
  for (let r = 0; r < def.h; r++) for (const c of [-1, def.w]) {
    if (doorAt.has(`c${r},${c}`)) continue;
    const p = at(r, c === -1 ? -0.5 : def.w - 0.5);
    wall(p, v, cs);
  }
  for (const i of wells) wellMouth(a, stone, at(Math.floor(i / def.w), i % def.w), fy, 0.4);
  a.exclude(A.x, A.z, half + 3);
  const panel = lonePanel(a, def, group, P, face, fy);
  panel.view.root.userData.clue = { x: at(Math.floor(wells[0] / def.w), wells[0] % def.w).x, z: at(Math.floor(wells[0] / def.w), wells[0] % def.w).z, tx: A.x, tz: A.z, floor: fy, walk: pathOrder(def).map((i) => at(Math.floor(i / def.w), i % def.w)) };
  return panel;
}

// ───────────────────────── the bronze cylinder (anamorphosis) ─────────────────────────

const anaVert = /* glsl */ `
varying vec3 vW; varying vec3 vN;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const anaFrag = /* glsl */ `
uniform sampler2D uMap;
uniform vec2 uMin;
uniform float uSize, uFloor;
varying vec3 vW; varying vec3 vN;
void main() {
  vec3 I = normalize(vW - cameraPosition);
  vec3 R = reflect(I, normalize(vN));
  vec3 col;
  if (R.y < -0.01) {
    vec3 F = vW + R * ((uFloor - vW.y) / R.y);
    vec2 uv = (F.xz - uMin) / uSize;
    vec3 sand = vec3(0.86, 0.72, 0.52);
    vec4 p = (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) ? texture2D(uMap, vec2(uv.x, 1.0 - uv.y)) : vec4(0.0);
    col = mix(sand, p.rgb, p.a);
  } else col = mix(vec3(0.95, 0.82, 0.7), vec3(0.55, 0.65, 0.85), clamp(R.y * 2.0, 0.0, 1.0));
  // polished bronze
  float fres = pow(1.0 - abs(dot(-I, normalize(vN))), 3.0);
  gl_FragColor = vec4(col * vec3(0.92, 0.7, 0.45) * 0.78 + vec3(0.05, 0.03, 0.01) + fres * 0.12, 1.0);
}`;

/**
 * Cylindrical anamorphosis: round a polished bronze column at A the path is painted on the floor all
 * smeared into an arc — nonsense looked at directly. Seen in the column, from where the panel is, the
 * reflection puts it straight again: the grid, the path, the wells.
 */
export function anamorphStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, stone: THREE.Material, y: number): Panel {
  const v = unit({ x: P.x - A.x, z: P.z - A.z });
  const right = { x: v.z, z: -v.x };
  const rc = 0.42, Hc = 1.7, eyeD = 3.3, eyeH = 1.62;
  const floorY = y + 0.06;
  const E = new THREE.Vector3(A.x + v.x * eyeD, floorY + eyeH, A.z + v.z * eyeD);
  const { on, wells } = cellsOf(def);
  const w = def.w, h = def.h;
  // where on the floor each point of the column shows (seen from E)
  const phiMax = 1.05, h0 = 0.22, h1 = 1.2;
  const hits: { x: number; z: number; i: number }[] = [];
  const NS = 700, NH = 420;
  for (let s = 0; s < NS; s++) for (let t = 0; t < NH; t++) {
    const fx = (s + 0.5) / NS, fy = (t + 0.5) / NH;
    const phi = -phiMax + fx * 2 * phiMax;
    const hh = h1 - fy * (h1 - h0);
    const n = new THREE.Vector3(v.x * Math.cos(phi) + right.x * Math.sin(phi), 0, v.z * Math.cos(phi) + right.z * Math.sin(phi));
    const Pc = new THREE.Vector3(A.x + n.x * rc, floorY + hh, A.z + n.z * rc);
    const I = Pc.clone().sub(E).normalize();
    const R = I.clone().sub(n.clone().multiplyScalar(2 * I.dot(n)));
    if (R.y > -0.02) continue;
    const F = Pc.clone().add(R.multiplyScalar((floorY - Pc.y) / R.y));
    const c = Math.min(w - 1, Math.floor(fx * w)), r = Math.min(h - 1, Math.floor(fy * h));
    // (a thin gap between the cells, as on the panel)
    const gx = fx * w - Math.floor(fx * w), gy = fy * h - Math.floor(fy * h);
    if (gx < 0.08 || gx > 0.92 || gy < 0.08 || gy > 0.92) continue;
    hits.push({ x: F.x, z: F.z, i: r * w + c });
  }
  let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
  for (const p of hits) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z); }
  const size = Math.max(maxX - minX, maxZ - minZ, 2 * rc) + 1.2;
  const mn = { x: (minX + maxX) / 2 - size / 2, z: (minZ + maxZ) / 2 - size / 2 };
  const px = 1024;
  const cv = document.createElement('canvas');
  cv.width = cv.height = px;
  const g = cv.getContext('2d')!;
  g.clearRect(0, 0, px, px);
  for (const p of hits) {
    const lit = on(p.i), well = wells.includes(p.i);
    if (!lit && !well) continue;
    g.fillStyle = well ? '#2b5fa8' : '#7a2414';
    const X = ((p.x - mn.x) / size) * px, Z = ((p.z - mn.z) / size) * px;
    g.fillRect(X - 1.5, Z - 1.5, 3, 3);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  // the floor: sand with the smeared painting
  floorSlab(a.build, stone, mn.x + size / 2, y, mn.z + size / 2, size + 0.6, size + 0.6, 0, 0.3, 'sand');
  const paint = new THREE.Mesh(flat(new THREE.PlaneGeometry(size, size)), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95, depthWrite: false }));
  paint.position.set(mn.x + size / 2, floorY + 0.004, mn.z + size / 2);
  a.dynamic.add(paint);
  // the bronze column, mirroring the floor
  const col = new THREE.Mesh(new THREE.CylinderGeometry(rc, rc, Hc, 64, 1), new THREE.ShaderMaterial({ uniforms: { uMap: { value: tex }, uMin: { value: new THREE.Vector2(mn.x, mn.z) }, uSize: { value: size }, uFloor: { value: floorY } }, vertexShader: anaVert, fragmentShader: anaFrag }));
  col.position.set(A.x, floorY + Hc / 2, A.z);
  a.dynamic.add(col);
  a.build.batch.add(G.cyl(rc + 0.08, rc + 0.12, 0.12, 24), stone, mtx(A.x, floorY + 0.06, A.z));
  a.build.batch.add(G.cyl(rc + 0.06, rc + 0.06, 0.1, 24), stone, mtx(A.x, floorY + Hc + 0.05, A.z));
  a.world.collision.addBlocker({ x: A.x, z: A.z, r: rc + 0.15, y0: floorY - 1, y1: floorY + Hc + 0.2 });
  a.exclude(A.x, A.z, size / 2 + 1.5);
  const panel = lonePanel(a, def, group, P, face, y);
  panel.view.root.userData.clue = { x: E.x, z: E.z, tx: A.x, tz: A.z, up: floorY + 0.7 };
  return panel;
}
