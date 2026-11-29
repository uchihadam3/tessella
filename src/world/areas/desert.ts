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
 * From the sixth panel on the drawing is never where you are looking, and each one is hidden a new
 * way: at the bottom of a well, inside a fallen hollow column, on the back wall of a dark room, under
 * water that only clears looking straight down, in the route of the panel's own cable, behind a
 * chink in a closed block, in footprints in a sandbox, in gold leaves that line up from one spot,
 * in a mosaic seen from the stairs, in stones on the dunes seen from the top of the sanctuary.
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

// ───────────────── from the sixth panel on: the drawing is never where you are looking ─────────────────

const unit = (v: V2) => {
  const l = Math.hypot(v.x, v.z);
  return { x: v.x / l, z: v.z / l };
};
const rightOf = (f: V2) => ({ x: -f.z, z: f.x });
const groundY = (a: AreaCtx, x: number, z: number) => a.world.collision.groundAt(x, z, 9999)[0];

/** a lone panel (its drawing is somewhere around it), turned towards `face` */
function lonePanel(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, y?: number): Panel {
  return a.panel(def, { x: P.x, z: P.z, ...(y !== undefined ? { y } : {}), yaw: yawToward(P.x, P.z, P.x + face.x, P.z + face.z) }, group);
}

type Look = { bg: string; on: string; off: string; ring: string; hide?: string; hideCol?: string };
const GOLD: Look = { bg: '#9c7d55', on: '#efbf55', off: '#a98656', ring: '#4a2e10' };
const LIGHT: Look = { bg: '#000000', on: '#ffd890', off: '#000000', ring: '#5a3a10' };

/** the panel's drawing on a canvas: row 0 at the top, column 0 on the left */
function drawingTexture(def: PuzzleDef, look: Look, px = 64): THREE.CanvasTexture {
  const w = def.w, h = def.h, t = answer(def);
  const m = (look.hide ?? '').replace(/\//g, '');
  const cv = document.createElement('canvas');
  cv.width = w * px;
  cv.height = h * px;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = look.bg;
  ctx.fillRect(0, 0, cv.width, cv.height);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const i = r * w + c;
    ctx.fillStyle = m[i] === '?' ? (look.hideCol ?? look.off) : t[i] === '1' ? look.on : look.off;
    ctx.fillRect(c * px + 4, r * px + 4, px - 8, px - 8);
    if (isWell(def, i) && m[i] !== '?') {
      ctx.beginPath();
      ctx.arc(c * px + px / 2, r * px + px / 2, px * 0.27, 0, Math.PI * 2);
      ctx.strokeStyle = look.ring;
      ctx.lineWidth = px * 0.09;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** a flat plate with the drawing, lying on the ground at c (row 0 towards `far`) */
function floorDrawing(a: AreaCtx, def: PuzzleDef, c: V2, y: number, far: V2, size: number, material: THREE.Material) {
  const cell = size / Math.max(def.w, def.h);
  const me = new THREE.Mesh(flat(new THREE.PlaneGeometry(def.w * cell, def.h * cell)), material);
  me.position.set(c.x, y, c.z);
  me.rotation.y = Math.atan2(-far.x, -far.z);
  a.dynamic.add(me);
  return me;
}

/** an upright plate with the drawing, at centre c, facing `n` (seen from that side the right way round) */
function wallDrawing(a: AreaCtx, def: PuzzleDef, c: THREE.Vector3, n: V2, size: number, material: THREE.Material) {
  const cell = size / Math.max(def.w, def.h);
  const me = new THREE.Mesh(new THREE.PlaneGeometry(def.w * cell, def.h * cell), material);
  me.position.copy(c);
  me.rotation.y = Math.atan2(n.x, n.z);
  a.dynamic.add(me);
  return me;
}

const goldMat = (def: PuzzleDef, glow = 0.25, look: Look = GOLD) => {
  const tex = drawingTexture(def, look);
  return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: glow, roughness: 0.6 });
};

/** the cells of the path in order, from one well to the other (the first well found is the start) */
function pathOrder(def: PuzzleDef, from?: number): number[] {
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
function stoneRing(a: AreaCtx, stone: THREE.Material, c: V2, y: number, R: number, thick: number, h: number, n = 16) {
  for (let k = 0; k < n; k++) {
    const th = (k / n) * Math.PI * 2;
    a.build.batch.add(G.box((2 * Math.PI * R) / n * 1.06, h, thick, 0.02), stone, mtx(c.x + Math.cos(th) * R, y + h / 2, c.z + Math.sin(th) * R, -th - Math.PI / 2));
  }
}

/**
 * An old well beside the panel. From a few steps away it is only a well — its rim is higher than
 * anything inside can be seen over; leaning over the rim, the path is carved on its floor.
 */
export function wellStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, stone: THREE.Material, wood: THREE.Material, y?: number): Panel {
  const f = unit(face), r = rightOf(f);
  const panel = lonePanel(a, def, group, P, face, y);
  const W = { x: P.x - r.x * 2.9 + f.x * 0.4, z: P.z - r.z * 2.9 + f.z * 0.4 };
  let wy = Infinity;
  for (let k = 0; k < 8; k++) wy = Math.min(wy, groundY(a, W.x + Math.cos(k) * 1.1, W.z + Math.sin(k) * 1.1));
  wy -= 0.05;
  let fy = -Infinity;
  for (let k = 0; k < 9; k++) fy = Math.max(fy, groundY(a, W.x + Math.cos(k) * 0.8 * (k % 2), W.z + Math.sin(k) * 0.8 * (k % 2)));
  const rimH = 0.74;
  stoneRing(a, stone, W, wy, 0.98, 0.28, rimH);
  stoneRing(a, stone, W, wy + rimH, 1.0, 0.36, 0.12);
  // its floor, deep in shadow, and the drawing on it
  const floor = new THREE.Mesh(flat(new THREE.CircleGeometry(0.86, 24)), new THREE.MeshStandardMaterial({ color: '#6b5236', roughness: 1 }));
  floor.position.set(W.x, fy + 0.04, W.z);
  a.dynamic.add(floor);
  floorDrawing(a, def, W, fy + 0.06, f, 1.12, goldMat(def, 0.3));
  // the winch over it
  for (const s of [-1, 1]) a.build.batch.add(G.box(0.16, 2.3, 0.16), wood, mtx(W.x + f.x * s * 1.18, wy + 1.15, W.z + f.z * s * 1.18, Math.atan2(f.x, f.z)));
  const beam = new THREE.Mesh(G.cyl(0.07, 0.07, 2.6, 8), wood);
  beam.rotation.order = 'YXZ';
  beam.rotation.y = Math.atan2(f.x, f.z);
  beam.rotation.x = Math.PI / 2;
  beam.position.set(W.x, wy + 2.15, W.z);
  a.dynamic.add(beam);
  a.world.collision.addBlocker({ x: W.x, z: W.z, r: 1.22, y0: wy, y1: wy + rimH + 0.1 });
  a.exclude(W.x, W.z, 2);
  panel.view.root.userData.clue = { x: W.x + r.x * 1.62, z: W.z + r.z * 1.62, tx: W.x, tz: W.z, look: 'down' };
  return panel;
}

/**
 * A fallen column, hollow, lying on two blocks at eye height. Its open end looks along `open`;
 * looking into it from there, the path is carved on the far end inside.
 */
export function tubeStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, T: V2, open: V2, stone: THREE.Material, y?: number): Panel {
  const o = unit(open);
  const panel = lonePanel(a, def, group, P, face, y);
  const L = 3.2, Ro = 0.78, Ri = 0.66;
  let gy = Infinity;
  for (const s of [-1, 0, 1]) gy = Math.min(gy, groundY(a, T.x + o.x * s * L / 2, T.z + o.z * s * L / 2));
  const hy = gy + 1.6;
  const yaw = Math.atan2(o.x, o.z);
  const tube = (rad: number, side: THREE.Side) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, L, 28, 1, true).rotateX(Math.PI / 2), side === THREE.BackSide ? new THREE.MeshStandardMaterial({ color: '#8a6d4a', roughness: 1, side }) : stone);
    m.position.set(T.x, hy, T.z);
    m.rotation.y = yaw;
    m.castShadow = side !== THREE.BackSide;
    m.receiveShadow = true;
    a.dynamic.add(m);
  };
  tube(Ro, THREE.FrontSide);
  tube(Ri, THREE.BackSide);
  const lip = new THREE.Mesh(new THREE.RingGeometry(Ri, Ro, 28), stone);
  lip.position.set(T.x + o.x * L / 2, hy, T.z + o.z * L / 2);
  lip.rotation.y = yaw;
  a.dynamic.add(lip);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(Ro, 28), stone);
  cap.position.set(T.x - o.x * L / 2, hy, T.z - o.z * L / 2);
  cap.rotation.y = yaw + Math.PI;
  a.dynamic.add(cap);
  const back = new THREE.Mesh(new THREE.CircleGeometry(Ri, 28), new THREE.MeshStandardMaterial({ color: '#6b5236', roughness: 1 }));
  back.position.set(T.x - o.x * (L / 2 - 0.02), hy, T.z - o.z * (L / 2 - 0.02));
  back.rotation.y = yaw;
  a.dynamic.add(back);
  wallDrawing(a, def, new THREE.Vector3(T.x - o.x * (L / 2 - 0.04), hy, T.z - o.z * (L / 2 - 0.04)), o, 0.9, goldMat(def, 0.5));
  // the two blocks it lies on
  for (const s of [-0.3, 0.3]) a.build.batch.add(G.box(1.1, hy - Ro + 0.08 - gy, 0.6, 0.04), stone, mtx(T.x + o.x * s * L, gy + (hy - Ro + 0.08 - gy) / 2, T.z + o.z * s * L, yaw));
  a.world.collision.addBlocker({ x: T.x, z: T.z, hw: Ro + 0.02, hd: L / 2, rot: yaw, y0: gy, y1: hy + Ro });
  a.exclude(T.x, T.z, 2.5);
  panel.view.root.userData.clue = { x: T.x + o.x * (L / 2 + 1.0), z: T.z + o.z * (L / 2 + 1.0), tx: T.x, tz: T.z, up: hy };
  return panel;
}

/**
 * A little stone house, roofed and closed, its door on the side `door` (away from the panel).
 * Inside, in the dark, sunlight through chinks above the door draws the path on the back wall.
 */
export function darkRoomStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, H: V2, door: V2, stone: THREE.Material, y?: number): Panel {
  const dz = unit(door), dx = { x: dz.z, z: -dz.x };
  const panel = lonePanel(a, def, group, P, face, y);
  const S = 3.6, t = 0.4, WH = 3.0;
  const at = (lx: number, lz: number) => ({ x: H.x + dx.x * lx + dz.x * lz, z: H.z + dx.z * lx + dz.z * lz });
  const rot = Math.atan2(dz.x, dz.z);
  let fy = -Infinity;
  for (const lx of [-2.5, 0, 2.5]) for (const lz of [-2.5, 0, 2.5]) { const q = at(lx, lz); fy = Math.max(fy, groundY(a, q.x, q.z)); }
  fy += 0.12;
  floorSlab(a.build, stone, H.x, fy, H.z, S + 2 * t + 1.6, S + 2 * t + 1.6, rot, 1.2);
  const box = (lx: number, lz: number, w: number, d: number, y0: number, h: number) => {
    const q = at(lx, lz);
    a.build.batch.add(G.box(w, h, d, 0.02), stone, mtx(q.x, y0 + h / 2, q.z, rot));
    a.world.collision.addBlocker({ x: q.x, z: q.z, hw: w / 2, hd: d / 2, rot, y0, y1: y0 + h });
  };
  const half = S / 2 + t / 2;
  box(0, -half, S + 2 * t, t, fy, WH); // back
  box(-half, 0, t, S, fy, WH);
  box(half, 0, t, S, fy, WH);
  const dw = 1.15, seg = (S + 2 * t - dw) / 2;
  box(-(dw / 2 + seg / 2), half, seg, t, fy, WH);
  box(dw / 2 + seg / 2, half, seg, t, fy, WH);
  box(0, half, dw, t, fy + 2.15, WH - 2.15);
  box(0, 0, S + 2 * t + 0.3, S + 2 * t + 0.3, fy + WH, 0.3); // roof
  // the light on the back wall (and the chinks it comes through, above the door)
  const tex = drawingTexture(def, LIGHT);
  const lm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const bw = at(0, -S / 2 + 0.03);
  wallDrawing(a, def, new THREE.Vector3(bw.x, fy + 1.55, bw.z), dz, 2.2, lm);
  const ch = at(0, S / 2 - 0.02);
  const chinks = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.05), new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false }));
  chinks.position.set(ch.x, fy + 2.5, ch.z);
  chinks.rotation.y = rot + Math.PI;
  a.dynamic.add(chinks);
  a.exclude(H.x, H.z, 4);
  const inside = at(0, S / 2 - 0.5);
  panel.view.root.userData.clue = { x: inside.x, z: inside.z, tx: bw.x, tz: bw.z, up: fy + 1.55, floor: fy };
  return panel;
}

const poolVert = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const poolFrag = /* glsl */ `
uniform float uTime;
varying vec3 vW;
void main() {
  vec3 V = normalize(cameraPosition - vW);
  float c = V.y;
  // like any still water: a mirror of the sky seen slantwise, clear only looking straight down
  float clear = smoothstep(0.62, 0.86, c);
  float rip = sin(vW.x * 7.0 + uTime * 1.3) * sin(vW.z * 6.0 - uTime * 1.1);
  vec3 sky = mix(vec3(0.22, 0.40, 0.47), vec3(0.50, 0.64, 0.70), pow(1.0 - c, 2.0)) + rip * 0.025;
  gl_FragColor = vec4(sky, 1.0 - clear * 0.9);
}`;

/**
 * A square pool in the court. Seen from anywhere but right above, it only mirrors the sky; leaning
 * over its edge and looking straight down, the water clears and the path is on its bottom.
 */
export function clearPoolStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, pc: V2, stone: THREE.Material, y: number): Panel {
  const f = unit(face);
  const panel = lonePanel(a, def, group, P, face, y);
  const rot = Math.atan2(-f.x, -f.z);
  const PW = 2.8;
  for (const s of [-1, 1]) {
    a.build.batch.add(G.box(PW + 0.5, 0.34, 0.25, 0.02), stone, mtx(pc.x + f.x * s * (PW / 2 + 0.12), y + 0.17, pc.z + f.z * s * (PW / 2 + 0.12), rot));
    a.build.batch.add(G.box(0.25, 0.34, PW, 0.02), stone, mtx(pc.x - f.z * s * (PW / 2 + 0.12), y + 0.17, pc.z + f.x * s * (PW / 2 + 0.12), rot));
  }
  const bottom = new THREE.Mesh(flat(new THREE.PlaneGeometry(PW, PW)), new THREE.MeshStandardMaterial({ color: '#7d6a4f', roughness: 1 }));
  bottom.position.set(pc.x, y + 0.02, pc.z);
  bottom.rotation.y = rot;
  a.dynamic.add(bottom);
  floorDrawing(a, def, pc, y + 0.03, f, PW - 0.5, goldMat(def, 0.2));
  const u = { uTime: { value: 0 } };
  const water = new THREE.Mesh(flat(new THREE.PlaneGeometry(PW, PW)), new THREE.ShaderMaterial({ uniforms: u, vertexShader: poolVert, fragmentShader: poolFrag, transparent: true, depthWrite: false }));
  water.position.set(pc.x, y + 0.27, pc.z);
  water.rotation.y = rot;
  water.renderOrder = 2;
  a.dynamic.add(water);
  a.onUpdate((_, time) => { u.uTime.value = time; });
  a.world.collision.addBlocker({ x: pc.x, z: pc.z, hw: PW / 2 + 0.25, hd: PW / 2 + 0.25, rot, y0: y, y1: y + 0.34 });
  panel.view.root.userData.clue = { x: pc.x + f.x * (PW / 2 + 0.55), z: pc.z + f.z * (PW / 2 + 0.55), tx: pc.x + f.x * 0.2, tz: pc.z + f.z * 0.2, look: 'down' };
  return panel;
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
  a.build.batch.add(G.box(n * cs + 0.8, 0.05, n * cs + 0.8), stone, mtx(A.x, y + 0.025, A.z, rot));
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

/**
 * A closed stone block, roofless, too tall to see over and with no way in. A chink at eye height in
 * its side `hole` lets you see the inside of the opposite wall, where the path is carved.
 */
export function peepholeStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, E: V2, hole: V2, stone: THREE.Material, y: number): Panel {
  const dz = unit(hole), dx = { x: dz.z, z: -dz.x };
  const panel = lonePanel(a, def, group, P, face, y);
  const S = 3.6, t = 0.4, WH = 3.4;
  const at = (lx: number, lz: number) => ({ x: E.x + dx.x * lx + dz.x * lz, z: E.z + dx.z * lx + dz.z * lz });
  const rot = Math.atan2(dz.x, dz.z);
  const box = (lx: number, lz: number, w: number, d: number, y0: number, h: number) => {
    const q = at(lx, lz);
    a.build.batch.add(G.box(w, h, d, 0.02), stone, mtx(q.x, y0 + h / 2, q.z, rot));
    a.world.collision.addBlocker({ x: q.x, z: q.z, hw: w / 2, hd: d / 2, rot, y0, y1: y0 + h });
  };
  const half = S / 2 + t / 2;
  box(0, -half, S + 2 * t, t, y, WH);
  box(-half, 0, t, S, y, WH);
  box(half, 0, t, S, y, WH);
  // the wall with the chink (an eye's height, a hand wide)
  const eh = 1.62, hs = 0.3, hw = 0.26;
  box(0, half, S + 2 * t, t, y, eh - hs / 2);
  box(0, half, S + 2 * t, t, y + eh + hs / 2, WH - eh - hs / 2);
  const side = (S + 2 * t - hw) / 2;
  box(-(hw / 2 + side / 2), half, side, t, y + eh - hs / 2, hs);
  box(hw / 2 + side / 2, half, side, t, y + eh - hs / 2, hs);
  const inner = at(0, -S / 2 + 0.02);
  wallDrawing(a, def, new THREE.Vector3(inner.x, y + eh, inner.z), dz, 1.3, goldMat(def, 0.35));
  const out = at(0, half + 0.55);
  panel.view.root.userData.clue = { x: out.x, z: out.z, tx: inner.x, tz: inner.z, up: y + eh };
  return panel;
}

/** little marks along the four edges of a square, one per cell */
function notches(a: AreaCtx, A: V2, v: V2, n: number, cs: number, off: number, y: number) {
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

/**
 * Footprints in a sandbox: someone walked from one well to the other. Marks on its stone edge
 * count the cells; nothing else does.
 */
export function footprintStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, stone: THREE.Material, y: number): Panel {
  const v = unit(far), u = rightOf(v);
  const panel = lonePanel(a, def, group, P, face, y);
  const cs = 0.95, n = Math.max(def.w, def.h), half = (n * cs) / 2;
  const rot = Math.atan2(-v.x, -v.z);
  const sandTop = y + 0.1;
  a.build.batch.add(G.box(n * cs, 0.1, n * cs), M.sandSmooth(), mtx(A.x, y + 0.05, A.z, rot));
  for (const s of [-1, 1]) {
    a.build.batch.add(G.box(n * cs + 0.6, 0.18, 0.3, 0.02), stone, mtx(A.x + v.x * s * (half + 0.15), y + 0.09, A.z + v.z * s * (half + 0.15), rot));
    a.build.batch.add(G.box(0.3, 0.18, n * cs, 0.02), stone, mtx(A.x + u.x * s * (half + 0.15), y + 0.09, A.z + u.z * s * (half + 0.15), rot));
  }
  a.world.collision.addFloor({ x: A.x, z: A.z, hw: half + 0.3, hd: half + 0.3, rot, top: y + 0.18, bottom: y, surface: 'sand' });
  notches(a, A, v, n, cs, half + 0.15, y + 0.185);
  const at = frame(def.w, def.h, A, v, cs);
  const t = answer(def);
  const wells = [...t].map((_, i) => i).filter((i) => isWell(def, i));
  for (const i of wells) {
    const q = at(Math.floor(i / def.w), i % def.w);
    stoneRing(a, stone, q, sandTop - 0.02, 0.26, 0.09, 0.1, 10);
    const d = new THREE.Mesh(flat(new THREE.CircleGeometry(0.21, 16)), new THREE.MeshStandardMaterial({ color: '#4b3820', roughness: 1 }));
    d.position.set(q.x, sandTop + 0.005, q.z);
    a.dynamic.add(d);
  }
  // the prints: two steps per cell, left and right
  const order = pathOrder(def);
  const printGeo = flat(new THREE.CircleGeometry(1, 12)).scale(0.06, 1, 0.11);
  const printMat = new THREE.MeshStandardMaterial({ color: '#bf9a64', roughness: 1, transparent: true, opacity: 0.6 });
  let foot = 1;
  for (let k = 1; k < order.length; k++) {
    const p0 = at(Math.floor(order[k - 1] / def.w), order[k - 1] % def.w), p1 = at(Math.floor(order[k] / def.w), order[k] % def.w);
    const dir = unit({ x: p1.x - p0.x, z: p1.z - p0.z }), side = rightOf(dir);
    for (const s of [0.22, 0.5, 0.78]) {
      const m = new THREE.Mesh(printGeo, printMat);
      m.position.set(p0.x + (p1.x - p0.x) * s + side.x * foot * 0.1, sandTop + 0.004, p0.z + (p1.z - p0.z) * s + side.z * foot * 0.1);
      m.rotation.y = Math.atan2(dir.x, dir.z);
      a.dynamic.add(m);
      foot = -foot;
    }
  }
  panel.view.root.userData.clue = { x: A.x - v.x * (half + 1.2), z: A.z - v.z * (half + 1.2), tx: A.x, tz: A.z, look: 'down' };
  return panel;
}

/**
 * Gold leaves on bronze rods of all heights, scattered over a patch of ground. Seen from the spot V
 * (unmarked; eye height, looking along `dir`), each leaf covers exactly its cell of the drawing and
 * together they make the path; from anywhere else they are a scatter.
 */
export function alignStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, V: V2, dir: V2, y: number): Panel {
  const f = unit(dir), r = rightOf(f);
  const panel = lonePanel(a, def, group, P, face, y);
  const eye = new THREE.Vector3(V.x, y + 1.62, V.z);
  const D0 = 6, cs = 0.55, lift = 0.4;
  const t = answer(def);
  const gold = new THREE.MeshStandardMaterial({ color: '#f0c25a', emissive: '#6a4410', emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: '#3a2410', roughness: 0.8, side: THREE.DoubleSide });
  const rod = M.bronze();
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '1') continue;
    const row = Math.floor(i / def.w), col = i % def.w;
    const k = 0.55 + (Math.abs(Math.sin(i * 12.9898 + 7.1) * 43758.5453) % 1) * 0.85;
    const c = eye.clone().add(new THREE.Vector3(f.x * D0 + r.x * (col - (def.w - 1) / 2) * cs, (lift + ((def.h - 1) / 2 - row) * cs), f.z * D0 + r.z * (col - (def.w - 1) / 2) * cs));
    const q = eye.clone().lerp(c, k);
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(cs * 0.86 * k, cs * 0.86 * k), gold);
    leaf.position.copy(q);
    leaf.lookAt(eye);
    a.dynamic.add(leaf);
    if (isWell(def, i)) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(cs * 0.2 * k, cs * 0.28 * k, 20), dark);
      ring.position.copy(q.clone().lerp(eye, 0.004));
      ring.lookAt(eye);
      a.dynamic.add(ring);
    }
    const gy = groundY(a, q.x, q.z);
    const h = q.y - cs * 0.43 * k - gy;
    if (h > 0.05) a.build.batch.add(G.cyl(0.022, 0.03, h, 6), rod, mtx(q.x, gy + h / 2, q.z));
    a.world.collision.addBlocker({ x: q.x, z: q.z, r: 0.1, y0: gy, y1: q.y });
  }
  panel.view.root.userData.clue = { x: V.x, z: V.z, tx: V.x + f.x * 6, tz: V.z + f.z * 6, up: eye.y + lift, exact: true };
  return panel;
}

/**
 * Dark stones on the open sand, one per cell, and a ring of pebbles for each well. From the ground
 * they are a scatter of rocks; from high above they make the path. Cells marked '?' in `hidden` lie
 * under a heap of sand.
 */
export function dunesStation(a: AreaCtx, def: PuzzleDef, group: string, P: V2, face: V2, A: V2, far: V2, hidden: string, view: { x: number; y: number; z: number }): Panel {
  const v = unit(far);
  const panel = lonePanel(a, def, group, P, face);
  const cs = 2.7;
  const at = frame(def.w, def.h, A, v, cs);
  const t = answer(def);
  const m = hidden.replace(/\//g, '');
  const basalt = mat('basalt', { color: '#4a3f37', roughness: 0.9, detail: 0.3, scale: 1.5 });
  for (let i = 0; i < t.length; i++) {
    const q = at(Math.floor(i / def.w), i % def.w);
    const gy = a.y(q.x, q.z);
    if (m[i] === '?') continue;
    if (isWell(def, i)) {
      for (let k = 0; k < 8; k++) {
        const th = (k / 8) * Math.PI * 2;
        const px = q.x + Math.cos(th) * 0.85, pz = q.z + Math.sin(th) * 0.85;
        a.build.batch.add(G.sphere(0.26, 8), basalt, mtx(px, a.y(px, pz) + 0.08, pz));
      }
    } else if (t[i] === '1') {
      const s = 0.95 + (Math.abs(Math.sin(i * 7.3)) % 1) * 0.25;
      const g = G.sphere(1, 10);
      const mm = new THREE.Matrix4().compose(new THREE.Vector3(q.x, gy + 0.15, q.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i * 1.7, 0)), new THREE.Vector3(s, 0.55, s * 0.9));
      a.build.batch.add(g, basalt, mm);
      a.world.collision.addBlocker({ x: q.x, z: q.z, r: s * 0.8, y0: gy, y1: gy + 0.7 });
    }
    a.exclude(q.x, q.z, 1.6);
  }
  // the heap of sand over the hidden cells
  const hid = [...m].map((ch, i) => (ch === '?' ? i : -1)).filter((i) => i >= 0);
  if (hid.length) {
    const cxz = hid.map((i) => at(Math.floor(i / def.w), i % def.w)).reduce((s, q) => ({ x: s.x + q.x / hid.length, z: s.z + q.z / hid.length }), { x: 0, z: 0 });
    const heap = new THREE.Mesh(G.sphere(1, 20), M.sandSmooth());
    heap.scale.set(cs * 1.45, 1.3, cs * 1.45);
    heap.position.set(cxz.x, a.y(cxz.x, cxz.z) - 0.25, cxz.z);
    heap.receiveShadow = true;
    a.dynamic.add(heap);
  }
  panel.view.root.userData.clue = { x: view.x, z: view.z, tx: A.x, tz: A.z, floor: view.y };
  return panel;
}
