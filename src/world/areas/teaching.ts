/**
 * The eight open teaching areas. Each has the same didactic spine (intro → practice → trial →
 * heart, one powered chain) but its own landscape and set-pieces.
 */
import * as THREE from 'three';
import { AreaCtx, yawToward } from './common';
import { G, mtx, column, solidBox, wall, lantern, floorSlab, archGeometry, gableRoof, pagodaRoof, stairs, type BuildCtx } from '../arch';
import { M, mat } from '../materials';
import { ANCHORS, HUB } from '../layout';
import type { World } from '../world';
import type { Panel, PanelManager } from '../../puzzle/panels';
import type { PuzzleDef } from '../../puzzle/types';
import type { AreaId } from '../../data/areas';
import { rng } from '../noise';
import { audio } from '../../audio';
import { lonePanel, pathOrder } from './desert';
import { hoodStation, pergolaStation, cableStation, mirageStation, swayStation, tracksStation, mirrorHalfStation, redGlassStation, glintStation, anamorphStation, channelsStation, pierceStation, ruinsAlignStation, mazeStation } from './desert';
import { DESERT_SEEN } from '../../data/puzzles/mosaic';
import { fieldStation } from './terraces';
import { socketStation, piecesStation, placePieces, railsStation, crane, pit } from './quarry';
import { TERRACES_SEEN } from '../../data/puzzles/measure';
import { bedStation, twinStation, mirante } from './garden';
import { lampStation, beamStation, tideStation, foamStation, flashWall, lensTower, trailStation, trailRotor } from './cliffs';
import { BEACON_SEEN } from '../../data/puzzles/beacon';
import { cardRack, scatterCards, loom, clothStation, clothLine, gearStation, gearWall } from './vale';
import { WEAVE_SEEN, WEAVE_SEEN_LAYOUT } from '../../data/puzzles/weave';
import { bottomStation, lookout, iceStation, iceBlock, iceHouse, netsStation, hangNet } from './lake';
import { LAKE_SEEN, LAKE_SEEN_LAYOUT } from '../../data/puzzles/twins';
import { GARDEN_SEEN_LAYOUT } from '../../data/puzzles/contour';
import { leavesStation, mushroomStation, birdsStation, stonesStation, antsStation, shedStation, leanStation, squirrelStation, firefliesStation, frogsStation, flockStation, flock, barkStation, dripsStation, dripsAndFliesStation, fogStation } from './grove';

// ───────────────────────── station helpers ─────────────────────────

/** Panels in a line centred at (cx,cz) along angle `ang` (radians, 0 = +x), all facing (fx,fz). */
function row(a: AreaCtx, defs: PuzzleDef[], group: string, cx: number, cz: number, ang: number, spacing: number, fx: number, fz: number, frame?: THREE.Material): Panel[] {
  const n = defs.length;
  return defs.map((d, i) => {
    const t = i - (n - 1) / 2;
    const x = cx + Math.cos(ang) * spacing * t, z = cz + Math.sin(ang) * spacing * t;
    return a.panel(d, { x, z, yaw: yawToward(x, z, fx + Math.cos(ang) * spacing * t, fz + Math.sin(ang) * spacing * t), frame }, group);
  });
}

/**
 * The introduction: one row across the way in, or — when it is long — two rows, the first farther
 * out (you meet it first), the second nearer the gateway, all facing the way you come from.
 */
function introRows(a: AreaCtx, ax: { ang: number; f: { x: number; z: number } }, ip: { x: number; z: number }, key = 'intro'): Panel[] {
  const defs = a.group(key);
  const ang = ax.ang + Math.PI / 2;
  if (defs.length <= 11) return row(a, defs, key, ip.x, ip.z, ang, 3.1, ip.x - ax.f.x * 6, ip.z - ax.f.z * 6);
  const half = Math.ceil(defs.length / 2);
  const ox = ip.x - ax.f.x * 7, oz = ip.z - ax.f.z * 7;
  const first = row(a, defs.slice(0, half), key, ox, oz, ang, 3.1, ox - ax.f.x * 6, oz - ax.f.z * 6);
  const second = row(a, defs.slice(half), key, ip.x, ip.z, ang, 3.1, ip.x - ax.f.x * 6, ip.z - ax.f.z * 6);
  return [...first, ...second];
}

/** Panels on an arc around (cx,cz), facing the centre (inward) or outward. */
function arc(a: AreaCtx, defs: PuzzleDef[], group: string, cx: number, cz: number, r: number, a0: number, a1: number, inward = true, frame?: THREE.Material, yFn?: (x: number, z: number) => number, maxR?: number): Panel[] {
  const n = defs.length;
  // keep ~3.6 m between neighbours: grow the radius, or (on platforms) widen the arc instead
  const gap = 3.6;
  const span = Math.abs(a1 - a0) || 1;
  const need = ((n - 1) * gap) / span;
  if (need > r) {
    if (maxR !== undefined && need > maxR) {
      r = maxR;
      const newSpan = Math.min(Math.PI * 1.75, ((n - 1) * gap) / r);
      const mid = (a0 + a1) / 2;
      a0 = mid - newSpan / 2;
      a1 = mid + newSpan / 2;
    } else r = need;
  }
  return defs.map((d, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const ang = a0 + (a1 - a0) * t;
    const x = cx + Math.cos(ang) * r, z = cz + Math.sin(ang) * r;
    const yaw = inward ? yawToward(x, z, cx, cz) : yawToward(cx, cz, x, z);
    return a.panel(d, { x, z, yaw, frame, y: yFn ? yFn(x, z) : undefined }, group);
  });
}

/** Direction helpers relative to the hub → anchor axis of an area. */
function axes(id: AreaId) {
  const A = ANCHORS[id];
  const dx = A.x - HUB.x, dz = A.z - HUB.z;
  const l = Math.hypot(dx, dz);
  const f = { x: dx / l, z: dz / l }; // forward (away from hub)
  const r = { x: -f.z, z: f.x }; // right-hand side
  const at = (fw: number, side: number) => ({ x: A.x + f.x * fw + r.x * side, z: A.z + f.z * fw + r.z * side });
  const ang = Math.atan2(f.z, f.x);
  return { A, f, r, at, ang };
}

/** A stone gateway arch with a door that sinks when the intro chain is done. */
function gateway(a: AreaCtx, x: number, z: number, faceAng: number, w: number, h: number, stoneMat: THREE.Material, doorMat: THREE.Material): ReturnType<AreaCtx['stoneDoor']>;
function gateway(a: AreaCtx, x: number, z: number, faceAng: number, w: number, h: number, stoneMat: THREE.Material, doorMat: THREE.Material, withDoor: false): null;
function gateway(a: AreaCtx, x: number, z: number, faceAng: number, w: number, h: number, stoneMat: THREE.Material, doorMat: THREE.Material, withDoor = true) {
  const b = a.build;
  const y = a.y(x, z);
  const ry = -faceAng + Math.PI / 2; // arch spans perpendicular to the approach
  b.batch.add(archGeometry(w, h, 1.1, 1.6), stoneMat, mtx(x, y - 0.3, z, ry));
  const px = Math.cos(ry) * (w / 2 + 0.55), pz = -Math.sin(ry) * (w / 2 + 0.55);
  a.world.collision.addBlocker({ x: x + px, z: z + pz, r: 0.9, y0: y - 1, y1: y + h + 2 });
  a.world.collision.addBlocker({ x: x - px, z: z - pz, r: 0.9, y0: y - 1, y1: y + h + 2 });
  a.exclude(x, z, w);
  // (an open arch: the place has no door to open)
  if (!withDoor) return null;
  return a.stoneDoor(`${a.id}.gate`, x, y - 0.3, z, w - 0.1, h - w / 2 + 0.2, ry, doorMat, 0.45);
}


/** The 'mastery' station: a half ring of panels opening towards the hub side. */
function masteryArc(a: AreaCtx, ax: ReturnType<typeof axes>, fw: number, side: number, y?: number): Panel[] {
  const m = ax.at(fw, side);
  const yy = y;
  return arc(a, a.group('mastery'), 'mastery', m.x, m.z, 8, ax.ang + Math.PI * 0.5, ax.ang + Math.PI * 1.5, true, undefined, yy !== undefined ? () => yy : undefined);
}

function finishChain(a: AreaCtx, groups: Panel[][], gateAfterIntro?: { openNow: () => void }) {
  const all = groups.flat();
  a.chain(all);
  const lastIntro = groups[0][groups[0].length - 1];
  if (gateAfterIntro && lastIntro) lastIntro.onSolved.push(() => gateAfterIntro.openNow());
}

function scatterBox(b: BuildCtx, matl: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, ry: number) {
  b.batch.add(G.box(w, h, d, 0.04), matl, mtx(x, y + h / 2, z, ry));
}

// ───────────────────────── 1. Kinship — the Autumn Grove ─────────────────────────

export function buildKinship(world: World, pm: PanelManager): AreaCtx {
  const a = new AreaCtx('kinship', world, pm);
  const b = a.build;
  const stone = mat('kinStone', { color: '#b9ab94', roughness: 0.92, detail: 0.28, scale: 1.2, pattern: 'blocks' });
  const moss = mat('kinMoss', { color: '#8f8a6a', roughness: 0.95, detail: 0.3, scale: 1.5 });
  a.frame = mat('kinFrame', { color: '#a38b6d', roughness: 0.85, detail: 0.22, scale: 1.4 });
  const ax = axes('kinship');
  // gate + intro row in front of it
  const gp = ax.at(-46, 0);
  const gate = gateway(a, gp.x, gp.z, ax.ang, 4.4, 6.2, stone, M.woodDark());
  const L = (fw: number, side: number) => ax.at(fw, side);
  const F = { x: ax.f.x, z: ax.f.z }, nF = { x: -ax.f.x, z: -ax.f.z }, R = { x: ax.r.x, z: ax.r.z }, nR = { x: -ax.r.x, z: -ax.r.z };
  // low mossy wall behind the first panels
  const w0 = ax.at(-51.5, -13), w1 = ax.at(-51.5, 13);
  wall(b, moss, w0.x, w0.z, ax.at(-51.5, -3).x, ax.at(-51.5, -3).z, a.y(w0.x, w0.z) - 0.5, 1.6, 0.7, { cap: stone });
  wall(b, moss, ax.at(-51.5, 3).x, ax.at(-51.5, 3).z, w1.x, w1.z, a.y(w1.x, w1.z) - 0.5, 1.6, 0.7, { cap: stone });
  // the brook: a strip of water crossing the grove, with stepping stones (practice)
  const brookPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const p = ax.at(-30 + t * 60, -32 + t * 64 + Math.sin(t * 7) * 5);
    brookPts.push(new THREE.Vector3(p.x, 0, p.z));
  }
  const brook = new THREE.CatmullRomCurve3(brookPts);
  const bw = new THREE.Group();
  for (let i = 0; i < 60; i++) {
    const p = brook.getPoint(i / 60), q = brook.getPoint((i + 1) / 60);
    const y = Math.min(a.y(p.x, p.z), a.y(q.x, q.z)) + 0.12;
    const len = p.distanceTo(q) + 0.4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, len), new THREE.MeshStandardMaterial({ color: '#4fa7b8', roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.85 }));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = -Math.atan2(q.x - p.x, q.z - p.z);
    m.position.set((p.x + q.x) / 2, y, (p.z + q.z) / 2);
    bw.add(m);
  }
  a.dynamic.add(bw);
  {
    const mid = brook.getPoint(0.5);
    audio.addSource('brook', mid.x, a.y(mid.x, mid.z) + 0.3, mid.z, 34);
  }
  // the giant tree in its ring of standing stones
  const tr = ax.at(8, 16);
  world.forest.add('autumn', tr.x, tr.z, 2.6);
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2;
    const x = tr.x + Math.cos(ang) * 11, z = tr.z + Math.sin(ang) * 11;
    solidBox(b, stone, x, a.y(x, z) - 0.4, z, 0.9, 2.6 + (i % 3) * 0.5, 0.7, ang, { walk: false });
  }
  // the heart: round platform with steps and the totem
  const hp = ax.at(30, -4);
  const hy = a.y(hp.x, hp.z) + 0.9;
  b.batch.add(G.cyl(9, 9.6, 1.6, 40), stone, mtx(hp.x, hy - 0.8, hp.z));
  b.col.addFloor({ x: hp.x, z: hp.z, r: 9, top: hy, bottom: hy - 2, surface: 'stone' });
  for (let i = 0; i < 3; i++) b.batch.add(G.cyl(9.6 + i * 0.7, 10 + i * 0.7, 0.3, 40), moss, mtx(hp.x, hy - 0.95 - i * 0.3, hp.z));
  a.exclude(hp.x, hp.z, 12);
  a.addTotem(hp.x + ax.f.x * 2.5, hp.z + ax.f.z * 2.5, hy);

  // ── "the life of the grove shows the way": first openly, before the gate ──
  const slab = mat('groveSlab', { color: '#a89c86', roughness: 0.9, detail: 0.25, scale: 1.4 });
  const wood = M.woodDark();
  const lv = a.group('leaves');
  const leaves = [
    leavesStation(a, lv[0], 'leaves', L(-57, -4.4), R, L(-57, -8), F, stone, slab),
    mushroomStation(a, lv[1], 'leaves', L(-57, 4.4), nR, L(-57, 8), F),
    birdsStation(a, lv[2], 'leaves', L(-57.5, 0), nF, L(-67, 0), F, wood),
  ];
  // ── then hidden, each its own way ──
  const bd = a.group('brook');
  const brookG = [
    stonesStation(a, bd[0], 'brook', L(-30, 12.2), nR, L(-30, 16), F, stone),
    antsStation(a, bd[1], 'brook', L(-36.5, -6.2), R, L(-32, -12), F),
    shedStation(a, bd[2], 'brook', L(-14, 21.8), nR, L(-14, 30), F, stone),
    leanStation(a, bd[3], 'brook', L(-14, -21.8), R, L(-14, -30), F, stone),
    squirrelStation(a, bd[4], 'brook', L(0, -9.4), R, L(0, -14), F),
    firefliesStation(a, bd[5], 'brook', L(-27, 29.4), nR, L(-27, 34), F, stone),
  ];
  const od = a.group('oak');
  const oakG = [
    frogsStation(a, od[0], 'oak', L(16, 31.2), nR, L(16, 36), F, stone),
    flockStation(a, od[1], 'oak', L(8, 10.5), F, L(8, 9), R),
    barkStation(a, od[2], 'oak', L(18, -19.2), R, L(18, -26), F, stone),
    dripsStation(a, od[3], 'oak', L(2, -29.8), R, L(2, -34), F, stone),
    fogStation(a, od[4], 'oak', L(36, 17.2), nR, L(36, 22), F, stone),
  ];
  // ── the heart: two of those at once ──
  const hd = a.group('heart');
  const h5A = L(14, 57);
  const heartG = [
    stonesStation(a, hd[0], 'heart', L(46, -10.9), R, L(46, -16), F, stone, 9),
    squirrelStation(a, hd[1], 'heart', L(52, -2.4), R, L(52, 4), F, 14, wood),
    frogsStation(a, hd[2], 'heart', L(48, 20.6), nR, L(48, 26), F, stone, true),
    dripsAndFliesStation(a, hd[3], 'heart', L(30, -19.2), R, L(30, -24), F, stone),
    leanStation(a, hd[4], 'heart', L(14, 47.4), nR, h5A, R, stone, [3, 5], true),
  ];
  flock(a, hd[4], h5A, R, 24, [0, 2]);
  finishChain(a, [leaves, brookG, oakG, heartG], gate);
  // lanterns along the path inside
  for (let i = 0; i < 6; i++) {
    const p = ax.at(-40 + i * 12, (i % 2 ? 1 : -1) * 4.5);
    lantern(b, M.woodDark(), M.glow('#ffb35a', 2.2), p.x, a.y(p.x, p.z), p.z, 1.5);
  }
  // falling leaves
  addParticles(a, ax.A.x, ax.A.z, 70, 18, ['#e2662f', '#f0a033', '#c9412a', '#f2c14e'], 'leaves');
  return a;
}

// ───────────────────────── 2. Measure — the Terraces ─────────────────────────

export function buildMeasure(world: World, pm: PanelManager): AreaCtx {
  const a = new AreaCtx('measure', world, pm);
  const b = a.build;
  const stone = mat('meaStone', { color: '#c3bba6', roughness: 0.9, detail: 0.25, scale: 1.3, pattern: 'blocks' });
  a.frame = mat('meaFrame', { color: '#b7ae96', roughness: 0.85, detail: 0.2, scale: 1.4 });
  const ax = axes('measure');
  const gp = ax.at(-48, 0);
  const gate = gateway(a, gp.x, gp.z, ax.ang, 4.4, 6.4, stone, M.wood());
  const L = (fw: number, side: number) => ax.at(fw, side);
  const F = { x: ax.f.x, z: ax.f.z }, nF = { x: -ax.f.x, z: -ax.f.z }, R = { x: ax.r.x, z: ax.r.z }, nR = { x: -ax.r.x, z: -ax.r.z };
  void nF;
  // paddies: shallow water planes on several terrace steps
  const rnd = rng(41);
  for (let i = 0; i < 26; i++) {
    const p = ax.at(-30 + rnd() * 70, -40 + rnd() * 80);
    const y = a.y(p.x, p.z);
    const ok = [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([dx, dz]) => Math.abs(a.y(p.x + dx, p.z + dz) - y) < 0.3);
    if (!ok) continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5 + rnd() * 4, 3 + rnd() * 3), new THREE.MeshStandardMaterial({ color: '#7fc7c9', roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.7 }));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rnd() * Math.PI;
    m.position.set(p.x, y + 0.06, p.z);
    a.dynamic.add(m);
  }
  // waterfall: a glowing sheet down a cliff face to the east
  const wf = ax.at(14, -22);
  const wy = a.y(wf.x, wf.z);
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(4, 9, 1, 16), new THREE.MeshStandardMaterial({ color: '#d8f3ff', emissive: '#6fb8d8', emissiveIntensity: 0.25, transparent: true, opacity: 0.75, roughness: 0.2 }));
  fall.position.set(wf.x, wy + 4.5, wf.z);
  fall.rotation.y = ax.ang - Math.PI / 2;
  a.dynamic.add(fall);
  audio.addSource('waterfall', wf.x, wy + 3, wf.z, 48);
  a.onUpdate((dt) => {
    const mm = fall.material as THREE.MeshStandardMaterial;
    mm.opacity = 0.65 + 0.1 * Math.sin(performance.now() / 300);
    void dt;
  });
  // the top shrine: a small pagoda on the highest terrace
  const hp = ax.at(34, 8);
  const hy = a.y(hp.x, hp.z) + 0.6;
  floorSlab(b, stone, hp.x, hy, hp.z, 18, 18, ax.ang, 3);
  a.exclude(hp.x, hp.z, 12);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) column(b, M.woodRed(), hp.x + sx * 3, hy, hp.z + sz * 3, 4.2, 0.22);
  b.batch.add(pagodaRoof(9, 2.6, 0.5), M.roofTeal(), mtx(hp.x, hy + 5.4, hp.z, ax.ang));
  b.batch.add(pagodaRoof(5.4, 2.0, 0.45), M.roofTeal(), mtx(hp.x, hy + 7.3, hp.z, ax.ang));
  a.addTotem(hp.x, hp.z, hy);
  // ── the measure: first shown, before the gate; then only numbers ──
  const pd = a.group('paddies');
  const paddies = [
    fieldStation(a, pd[0], 'paddies', L(-58, -3), R, L(-58, -9), F, { show: 'harvest' }),
    fieldStation(a, pd[1], 'paddies', L(-58, 3), nR, L(-58, 9.5), F, { show: 'harvest', rows: true, seen: TERRACES_SEEN['measure.paddies.2'] }),
    fieldStation(a, pd[2], 'paddies', L(-66, 3.6), nR, L(-67, 9.5), F, { show: 'levels', delta: 0.13 }),
  ];
  const lo = a.group('low');
  const low = [
    fieldStation(a, lo[0], 'low', L(-34, -6.4), R, L(-34, -14), F, { show: 'plain', rows: true, cols: true }),
    fieldStation(a, lo[1], 'low', L(-34, 6.4), nR, L(-34, 14), F, { show: 'levels', delta: 0.035 }),
    fieldStation(a, lo[2], 'low', L(-20, -18.4), R, L(-20, -27), F, { show: 'plain', runs: 'bamboo' }),
    fieldStation(a, lo[3], 'low', L(-20, 18.4), nR, L(-20, 26), F, { show: 'neighbours' }),
    fieldStation(a, lo[4], 'low', L(-6, -2.4), R, L(-6, -10), F, { show: 'growth' }),
    fieldStation(a, lo[5], 'low', L(-6, 4.6), nR, L(-6, 12.5), F, { show: 'harvest', cols: true, seen: TERRACES_SEEN['measure.low.6'] }),
  ];
  const hi = a.group('high');
  const high = [
    fieldStation(a, hi[0], 'high', L(8, -22.4), R, L(8, -31), F, { show: 'plain', runs: 'stairs' }),
    fieldStation(a, hi[1], 'high', L(8, 22.4), nR, L(8, 30), F, { show: 'neighbours', seen: TERRACES_SEEN['measure.high.2'] }),
    fieldStation(a, hi[2], 'high', L(20, -3.6), R, L(20, -12.5), F, { show: 'plain', rows: true, runs: 'bamboo' }),
    fieldStation(a, hi[3], 'high', L(22, 20.4), nR, L(22, 29), F, { show: 'growth', tight: true }),
    fieldStation(a, hi[4], 'high', L(-8, 31.6), nR, L(-8, 41), F, { show: 'plain', cols: true, runs: 'stairs' }),
  ];
  const he = a.group('heart');
  const heart = [
    fieldStation(a, he[0], 'heart', L(52, -3.4), R, L(52, -12), F, { show: 'neighbours', rows: true, seen: TERRACES_SEEN['measure.heart.1'] }),
    fieldStation(a, he[1], 'heart', L(52, 19.6), nR, L(52, 28), F, { show: 'harvest', cols: true, runs: 'bamboo', seen: TERRACES_SEEN['measure.heart.2'] }),
    fieldStation(a, he[2], 'heart', L(36, -16.4), R, L(36, -25), F, { show: 'neighbours', rows: true, seen: TERRACES_SEEN['measure.heart.3'] }),
    fieldStation(a, he[3], 'heart', L(38, 31.6), nR, L(38, 40), F, { show: 'plain', cols: true, runs: 'bamboo' }),
    fieldStation(a, he[4], 'heart', L(62, 8), nF, L(70, 8), F, { show: 'plain', rows: true, runs: 'stairs' }),
  ];
  finishChain(a, [paddies, low, high, heart], gate);
  addParticles(a, ax.A.x, ax.A.z, 50, 14, ['#ffffff', '#e8ffd0'], 'pollen');
  return a;
}

// ───────────────────────── 3. Mold — the Quarry ─────────────────────────

const POLY: [number, number][][] = [
  [[0, 0], [0, 1], [0, 2], [1, 1]], // T
  [[0, 0], [1, 0], [2, 0], [2, 1]], // L
  [[0, 1], [0, 2], [1, 0], [1, 1]], // S
  [[0, 0], [0, 1], [1, 0], [1, 1]], // O
  [[0, 0], [1, 0], [2, 0], [3, 0]], // I
];

export function buildMold(world: World, pm: PanelManager): AreaCtx {
  const a = new AreaCtx('mold', world, pm);
  const b = a.build;
  const marble = M.marble();
  const block = mat('moldBlock', { color: '#e9e2d3', roughness: 0.75, detail: 0.2, scale: 1.1, pattern: 'veins' });
  a.frame = mat('moldFrame', { color: '#ddd5c4', roughness: 0.6, detail: 0.15, scale: 1.2, pattern: 'veins' });
  const ax = axes('mold');
  const gp = ax.at(-40, 0);
  gateway(a, gp.x, gp.z, ax.ang, 4.6, 6.4, marble, M.woodDark(), false);
  const L = (fw: number, side: number) => ax.at(fw, side);
  const F = { x: ax.f.x, z: ax.f.z }, nF = { x: -ax.f.x, z: -ax.f.z }, R = { x: ax.r.x, z: ax.r.z }, nR = { x: -ax.r.x, z: -ax.r.z };
  // heart: a tower of stacked blocks with stairs, totem on top
  const hp = ax.at(24, 2);
  const hy0 = a.y(hp.x, hp.z);
  const H1 = 3.2;
  solidBox(b, block, hp.x, hy0 - 0.5, hp.z, 14, H1 + 0.5, 14, -ax.ang);
  const st = stairs(b, marble, hp.x - ax.f.x * 10.6, hy0, hp.z - ax.f.z * 10.6, Math.atan2(-ax.f.x, -ax.f.z), 3.2, H1 / 8, 0.45, 8);
  void st;
  a.exclude(hp.x, hp.z, 12);
  a.addTotem(hp.x + ax.f.x * 2.2, hp.z + ax.f.z * 2.2, hy0 + H1);
  // ── the pieces: all on the quarry's flat floor (the gate stands open) ──
  const fc = a.group('face');
  const face = [
    socketStation(a, fc[0], 'face', L(-16, -9), nR, L(-19, -14), F),
    piecesStation(a, fc[1], 'face', L(-15, 8), R, { sizes: [2, 4, 3, 2], tray: { A: L(-19, 13), far: F }, spots: [L(-22, 10.4), L(-22.4, 16), L(-16, 17), L(-15.4, 11.6)] }),
    railsStation(a, fc[2], 'face', L(-16.5, 1), nF, L(-11, 1), F, 0),
  ];
  const fl = a.group('floor');
  const floor = [
    piecesStation(a, fl[0], 'floor', L(-2, 15), nR, { sizes: [6, 5, 3], spots: [L(-5, 21), L(3, 25), L(-1, 27)] }),
    piecesStation(a, fl[1], 'floor', L(-6, -17), R, { how: 'giant', sizes: [5, 3, 5], spots: [L(-3, -23), L(3, -28), L(-8, -29)] }),
    railsStation(a, fl[2], 'floor', L(-1, -1.5), nR, L(-1, 6), F, 2),
    piecesStation(a, fl[3], 'floor', L(9, 15), nR, { how: 'flush', sizes: [3, 3, 3, 3, 3], spots: [L(9, 20), L(12.4, 22), L(10, 24), L(14, 19), L(13.6, 25)] }),
    piecesStation(a, fl[4], 'floor', L(9, -20), R, { how: 'leaning', lean: F, sizes: [4, 4, 3, 4], spots: [L(10.8, -29), L(10.8, -27.2), L(10.8, -25.4), L(10.8, -23.6)] }),
    piecesStation(a, fl[5], 'floor', L(-10, 24), R, { how: 'hanging', sizes: [4, 4, 5], spots: [L(-16, 21.4), L(-16, 24), L(-16, 26.6)] }),
  ];
  // the face the leaning pieces stand against, and the crane the pieces hang from
  solidBox(b, marble, L(11.8, -26.3).x, a.y(L(11.8, -26.3).x, L(11.8, -26.3).z) - 0.5, L(11.8, -26.3).z, 1.2, 4.2, 8, -ax.ang, { walk: false });
  crane(a, L(-16, 24), F);
  const pt = a.group('pit');
  pit(a, L(24, -17), 7);
  pit(a, L(-21, -5), 7);
  crane(a, L(-21, -5), R);
  const pitG = [
    piecesStation(a, pt[0], 'pit', L(18, -14), nF, { how: 'sunk', sizes: [4, 4, 5], spots: [L(22.4, -19), L(25.6, -15), L(25, -19.4)] }),
    piecesStation(a, pt[1], 'pit', L(20, 15), R, { sizes: [3, 4, 5, 4], spots: [L(24, 20), L(28, 24), L(23, 26), null] }),
    railsStation(a, pt[2], 'pit', L(8, 2.4), R, L(8, -6), F, 3),
    piecesStation(a, pt[3], 'pit', L(-12, -19), nR, { how: 'giant', sizes: [5, 6, 3, 6], spots: [L(-17, -24), L(-19, -30), L(-13, -29), null] }),
    piecesStation(a, pt[4], 'pit', L(-14.4, -4), nF, { how: 'hanging', sizes: [5, 5, 4, 4], spots: [L(-22.5, -6.6), L(-21, -4), L(-19.5, -1.4), L(-22, -1.6)] }),
  ];
  const ht = a.group('heart');
  pit(a, L(2, -16), 7);
  crane(a, L(2, -16), R);
  const towerY = hy0 + H1;
  const heart = [
    piecesStation(a, ht[0], 'heart', L(28, -8), R, { sizes: [8, 6, 6], spots: [L(-22, 21), L(29, 29), null] }),
    piecesStation(a, ht[1], 'heart', L(-2, -10), nF, { how: 'sunk', sizes: [5, 4, 4, 4, 7], spots: [L(0.4, -18), L(3.6, -14), L(0, -14.4), null, null] }),
    railsStation(a, ht[2], 'heart', L(19, -3.6), nF, L(21.2, 1), F, 5, towerY),
    piecesStation(a, ht[3], 'heart', L(18, -25), nR, { how: 'giant', sizes: [8, 5, 6], spots: [L(24, -28), null, null] }),
    piecesStation(a, ht[4], 'heart', L(30, 12), nF, { sizes: [4, 4, 4, 6, 5], spots: [L(-21, -21), L(15, 28), L(-23, 2), L(30, -2), null] }),
  ];
  placePieces(a, ht[1], { how: 'hanging', sizes: [5, 4, 4, 4, 7], spots: [null, null, null, L(1, -16), L(3.4, -17) ] });
  placePieces(a, ht[3], { how: 'flush', sizes: [8, 5, 6], spots: [null, L(4, 12), L(16, 10.4)] });
  // the quarry's own giant blocks (where nothing else stands) — the giant pieces hide among them
  const rnd = rng(77);
  for (let i = 0; i < 14; i++) {
    const p = ax.at(-20 + rnd() * 50, -26 + rnd() * 52);
    if (Math.hypot(p.x - ax.A.x, p.z - ax.A.z) < 7 || a.world.forest.isExcluded(p.x, p.z, 4.5)) continue;
    const shape = POLY[i % POLY.length];
    const s = 1.6 + rnd() * 0.8;
    const ry = Math.floor(rnd() * 4) * (Math.PI / 2);
    const y = a.y(p.x, p.z);
    for (const [r, c] of shape) {
      const lx = (c - 1) * s, lz = (r - 1) * s;
      const x = p.x + lx * Math.cos(ry) + lz * Math.sin(ry);
      const z = p.z - lx * Math.sin(ry) + lz * Math.cos(ry);
      solidBox(b, block, x, y - 0.2, z, s * 0.98, s * 0.98, s * 0.98, ry);
    }
    a.exclude(p.x, p.z, s * 3);
  }
  finishChain(a, [face, floor, pitG, heart]);
  addParticles(a, ax.A.x, ax.A.z, 40, 10, ['#fffaf0'], 'dust');
  return a;
}

// ───────────────────────── 4. Contour — the Hedge Garden ─────────────────────────

export function buildContour(world: World, pm: PanelManager): AreaCtx {
  const a = new AreaCtx('contour', world, pm);
  const b = a.build;
  const hedge = M.hedge();
  const white = mat('contourGravel', { color: '#eee9dd', roughness: 0.95, detail: 0.3, scale: 6 });
  const stone = mat('contourStone', { color: '#e8e2d6', roughness: 0.8, detail: 0.15, scale: 1.4 });
  a.frame = stone;
  const ax = axes('contour');
  const L = (fw: number, side: number) => ax.at(fw, side);
  const F = { x: ax.f.x, z: ax.f.z }, nF = { x: -ax.f.x, z: -ax.f.z }, R = { x: ax.r.x, z: ax.r.z }, nR = { x: -ax.r.x, z: -ax.r.z };
  const gp = ax.at(-44, 0);
  gateway(a, gp.x, gp.z, ax.ang, 4.2, 6.0, stone, M.iron(), false);
  // hedge wall along the garden front (with the gate opening)
  const hw = (s0: number, s1: number, fw: number, h = 2.4) => {
    const p0 = ax.at(fw, s0), p1 = ax.at(fw, s1);
    const y = Math.min(a.y(p0.x, p0.z), a.y(p1.x, p1.z));
    wall(b, hedge, p0.x, p0.z, p1.x, p1.z, y - 0.3, h, 1.4);
  };
  hw(-40, -3.2, -44);
  hw(3.2, 40, -44);
  // the gravel avenue up the middle, and the cross avenue
  const g0 = ax.at(-10, 0);
  floorSlab(b, white, g0.x, a.y(g0.x, g0.z) + 0.04, g0.z, 5, 68, -ax.ang + Math.PI / 2, 0.3, 'gravel');
  const g1 = ax.at(-14, 0);
  floorSlab(b, white, g1.x, a.y(g1.x, g1.z) + 0.03, g1.z, 64, 3.6, -ax.ang + Math.PI / 2, 0.3, 'gravel');
  const lay = (id: string) => GARDEN_SEEN_LAYOUT[id];
  const one = (id: string) => lay(id).split(';')[0];
  // ── shown openly: what the garden does ──
  const bd = a.group('beds');
  const beds = [
    bedStation(a, bd[0], 'beds', L(-35.6, -4.2), nF, L(-34, -8), F, { kind: 'hedge', lay: one(bd[0].id), cs: 1.1 }),
    bedStation(a, bd[1], 'beds', L(-35.6, 4.2), nF, L(-34, 8), F, { kind: 'hedge', lay: one(bd[1].id), cs: 1.1 }),
    twinStation(a, bd[2], 'beds', L(-29.6, -3.4), nF, L(-25.5, -8), F, { lay: lay(bd[2].id), B: L(-25.5, 8), farB: F, xf: 'mirror', cs: 1.1 }),
  ];
  // ── hidden: about the garden's ground ──
  const pt = a.group('parterre');
  const parterre = [
    bedStation(a, pt[0], 'parterre', L(-17.5, -7.6), nF, L(-16, -12), F, { kind: 'hedge', lay: one(pt[0].id), cs: 1.1 }),
    bedStation(a, pt[1], 'parterre', L(-18, 6.4), nR, L(-16, 12.5), F, { kind: 'rake', lay: one(pt[1].id), cs: 1.25 }),
    twinStation(a, pt[2], 'parterre', L(-16.6, -26), nF, L(-12, -32), F, { lay: lay(pt[2].id), B: L(-12, 32), farB: F, xf: 'rot90', cs: 1.0 }),
    bedStation(a, pt[3], 'parterre', L(-5.5, -7.4), nF, L(-4, -12), F, { kind: 'knot', lay: one(pt[3].id), cs: 1.15 }),
    twinStation(a, pt[4], 'parterre', L(-8.2, 4), nF, L(-4, 8.5), F, { lay: lay(pt[4].id), B: L(-4, 16), farB: F, xf: 'mirror', cs: 1.0 }),
    bedStation(a, pt[5], 'parterre', L(-3.5, -21.5), nF, L(-1.5, -26), F, { kind: 'hedge', lay: one(pt[5].id), cs: 1.1 }),
  ];
  // the dry garden: a low wall round the raked bed, a few rocks outside it
  {
    const c = L(-16, 12.5), half = 4.6;
    const yy = a.y(c.x, c.z);
    for (const [s0, s1] of [[[-half, -half], [-half, half]], [[half, -half], [half, half]], [[-half, half], [half, half]]] as [number, number][][]) {
      const p0 = L(-16 + s0[0], 12.5 + s0[1]), p1 = L(-16 + s1[0], 12.5 + s1[1]);
      wall(b, stone, p0.x, p0.z, p1.x, p1.z, yy - 0.2, 0.9, 0.4, { cap: stone });
    }
  }
  // ── from the raised walk (the panels stand on it) ──
  const MC = L(14, 0), MH = 5.6, MS = 10;
  mirante(a, MC, nF, MH, MS);
  const top = a.y(MC.x, MC.z) - 0.2 + MH + 0.2;
  const onTop = (fw: number, side: number) => L(14 + fw, side);
  const mr = a.group('mirante');
  const mir = [
    bedStation(a, mr[0], 'mirante', onTop(-1.5, -2.4), R, L(14, -13.5), F, { kind: 'knot', lay: one(mr[0].id), cs: 1.3, tall: true }),
    twinStation(a, mr[1], 'mirante', onTop(1.5, 2.4), nR, L(14, 13.5), F, { lay: lay(mr[1].id), B: L(-27, 25), farB: F, xf: 'mirror', cs: 1.05, hidden: 'A' }),
    bedStation(a, mr[2], 'mirante', onTop(2.4, -1.5), nF, L(27.5, -9), F, { kind: 'rake', lay: one(mr[2].id), cs: 1.25 }),
    bedStation(a, mr[3], 'mirante', onTop(2.4, 1.5), nF, L(27.5, 9), F, { kind: 'knot', lay: one(mr[3].id), cs: 1.3, tall: true }),
    twinStation(a, mr[4], 'mirante', onTop(-2.2, 2.4), nR, L(1, 28), F, { lay: lay(mr[4].id), B: L(-26, -26), farB: F, xf: 'rot180', cs: 1.0 }),
  ];
  void top;
  // ── heart: the gazebo, two ways at once ──
  const hp = ax.at(44, 0);
  const hy = a.y(hp.x, hp.z) + 0.5;
  b.batch.add(G.cyl(7, 7.4, 1.0, 40), stone, mtx(hp.x, hy - 0.5, hp.z));
  b.col.addFloor({ x: hp.x, z: hp.z, r: 7, top: hy, bottom: hy - 2 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    column(b, stone, hp.x + Math.cos(ang) * 6.3, hy, hp.z + Math.sin(ang) * 6.3, 5, 0.26);
  }
  b.batch.add(G.torus(6.3, 0.35, 48), stone, mtx(hp.x, hy + 5.1, hp.z, 0, 1, 1, 1, Math.PI / 2));
  const dome = new THREE.SphereGeometry(6.7, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  b.batch.add(dome, M.roofTeal(), mtx(hp.x, hy + 5.2, hp.z, 0, 1, 0.45, 1));
  a.exclude(hp.x, hp.z, 9);
  a.addTotem(hp.x + ax.f.x * 1.6, hp.z + ax.f.z * 1.6, hy);
  const ht = a.group('heart');
  const onG = (fw: number, side: number) => L(44 + fw, side);
  const heart = [
    twinStation(a, ht[0], 'heart', onG(-2.6, -3.4), R, L(44, -17), F, { lay: lay(ht[0].id), B: L(44, 17), farB: F, xf: 'mirror', cs: 1.1, pieces: true }),
    bedStation(a, ht[1], 'heart', onG(-4.2, 0), nF, L(29, -26), F, { kind: 'rake', lay: one(ht[1].id), cs: 1.15 }),
    twinStation(a, ht[2], 'heart', onG(-2.6, 3.4), nR, L(2, 40), F, { lay: lay(ht[2].id), B: L(-31, -38), farB: F, xf: 'rot90', cs: 1.0 }),
    bedStation(a, ht[3], 'heart', onG(2.6, -3.4), R, L(14, -31), F, { kind: 'knot', lay: one(ht[3].id), cs: 1.15 }),
    twinStation(a, ht[4], 'heart', onG(2.6, 3.4), nR, L(30, 23), F, { lay: lay(ht[4].id), B: L(30, -42), farB: F, xf: 'rot90', cs: 1.05, pieces: true, hidden: 'A' }),
  ];
  finishChain(a, [beds, parterre, mir, heart]);
  addParticles(a, ax.A.x, ax.A.z, 40, 12, ['#ffffff', '#ffd1dc'], 'pollen');
  return a;
}

// ───────────────────────── 5. Mosaic — the Sand Temple ─────────────────────────

export function buildMosaic(world: World, pm: PanelManager): AreaCtx {
  const a = new AreaCtx('mosaic', world, pm);
  const b = a.build;
  const sand = M.sandstone();
  const sandS = M.sandSmooth();
  a.frame = sandS;
  const ax = axes('mosaic');
  const L = (fw: number, side: number) => ax.at(fw, side);
  const R = { x: ax.r.x, z: ax.r.z }, nR = { x: -ax.r.x, z: -ax.r.z };
  const F = { x: ax.f.x, z: ax.f.z }, nF = { x: -ax.f.x, z: -ax.f.z };
  const gp = ax.at(-40, 0);
  const gate = gateway(a, gp.x, gp.z, ax.ang, 4.4, 6.6, sand, M.woodDark());
  // temple court: raised square platform with a colonnade and its old ring mosaic in front
  const C = ax.at(0, 0);
  const cy = a.y(C.x, C.z) + 0.8;
  const rot = -ax.ang;
  floorSlab(b, sand, C.x, cy, C.z, 40, 40, rot, 2.5);
  const tileMats = [mat('mosT', { color: '#3fb6b8', roughness: 0.4, detail: 0.08, scale: 3 }), mat('mosG', { color: '#d9a441', roughness: 0.4, detail: 0.08, scale: 3 }), mat('mosW', { color: '#efe4cc', roughness: 0.5, detail: 0.08, scale: 3 })];
  for (let i = -9; i <= -1; i++) {
    for (let j = -9; j <= 9; j++) {
      const d = Math.max(Math.abs(i), Math.abs(j));
      const k = (d + (Math.abs(i) === Math.abs(j) ? 1 : 0)) % 3;
      const q = L(i * 1.2, j * 1.2);
      b.batch.add(G.box(1.12, 0.06, 1.12), tileMats[k], mtx(q.x, cy + 0.0, q.z, rot));
    }
  }
  for (let i = 0; i < 16; i++) {
    const side = Math.floor(i / 4), k = i % 4;
    const t = -15 + k * 10;
    const local: [number, number] = side === 0 ? [t, -17] : side === 1 ? [17, t] : side === 2 ? [-t, 17] : [-17, -t];
    const q = L(local[0], local[1]);
    column(b, sand, q.x, cy, q.z, 6.5, 0.5);
  }
  // the sanctuary at the far side (its front wall takes the light of the bronze plate)
  const S = ax.at(28, 0);
  const sy = a.y(S.x, S.z) + 0.8;
  const roofY = sy + 9;
  solidBox(b, sand, S.x, sy - 1, S.z, 18, 10, 18, rot);
  for (let k = 0; k < 4; k++) solidBox(b, sandS, S.x, roofY + k * 1.2, S.z, 6 - k * 1.3, 1.2, 6 - k * 1.3, rot);
  const steps = 20, run = 0.6;
  const stBase = L(22 - steps * run, -10.35);
  stairs(b, sandS, stBase.x, cy, stBase.z, Math.atan2(-ax.f.x, -ax.f.z), 2.6, (roofY - cy) / steps, run, steps);
  const land = L(22.6, -10.35);
  solidBox(b, sandS, land.x, cy, land.z, 1.4, roofY - cy, 2.6, rot);

  // ── before the gate: the sun on the panel itself, through a pierced canopy ──
  const gd = a.group('gate');
  const modes: ('full' | 'frond' | 'cloth')[] = ['full', 'frond', 'cloth'];
  const gateG = gd.map((def, i) => hoodStation(a, def, 'gate', L(-52, (i - 1) * 6), nF, modes[i] ?? 'full', sand));

  // ── the avenue: pergolas, the sun on a floor — then nothing shows the drawing any more ──
  const ld = a.group('light');
  const lvl = (q: { x: number; z: number }, r: number) => {
    let y = -Infinity;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) y = Math.max(y, a.y(q.x + (i / 2) * r, q.z + (j / 2) * r));
    return y + 0.05;
  };
  const cableA = L(-27, 8);
  const light = [
    pergolaStation(a, ld[0], 'light', L(-34, 3.6), R, sand, sandS),
    pergolaStation(a, ld[1], 'light', L(-34, -3.6), nR, sand, sandS, { stele: { fromCol: 2, cols: 2 } }),
    cableStation(a, ld[2], 'light', cableA, nR, sandS, lvl(cableA, 3.2)),
    mirageStation(a, ld[3], 'light', L(-27, -12.6), R, L(-27, -7.6), F, sand, sandS),
    swayStation(a, ld[4], 'light', L(-26.6, 15.2), F, L(-21.6, 15.2), F, M.woodDark(), sand),
    tracksStation(a, ld[5], 'light', L(-21.5, -12), nR, L(-21.5, -16.2), nR, sand, DESERT_SEEN['mosaic.light.6'] ?? ''),
  ];

  // ── the court: each panel's drawing found its own way ──
  const cd = a.group('court');
  const court = [
    mirrorHalfStation(a, cd[0], 'court', L(2.6, 10.6), nR, L(-2, 15.6), nR, sand, cy),
    redGlassStation(a, cd[1], 'court', L(-11.2, 10.4), nR, L(-15, 14.6), nR, L(-15, 9.4), sand, cy),
    anamorphStation(a, cd[2], 'court', L(-7.2, -11.4), R, L(-10.5, -14.2), sand, cy),
    channelsStation(a, cd[3], 'court', L(0.4, -5), nF, L(5, -5), F, sand, cy),
    pierceStation(a, cd[4], 'court', L(13, 6.2), R, new THREE.Vector3(L(15.2, 7.6).x, cy + 1.62, L(15.2, 7.6).z), R, sand, cy, { tilt: 0.3 }),
    ruinsAlignStation(a, cd[5], 'court', L(-11.2, -2.6), nF, new THREE.Vector3(L(-13.8, -1.4).x, cy + 1.62, L(-13.8, -1.4).z), nR, mat('ruinBlock', { color: '#8c6c49', roughness: 0.9, detail: 0.25, scale: 1.4 }), M.iron(), cy, { kMax: 1.3 }),
    mazeStation(a, cd[6], 'court', L(-5, 24.2), R, L(-5, 32.5), R, sand, sandS),
  ];
  // ── the heart: two of those ways at once ──
  const hd = a.group('heart');
  const hEye = L(14.2, 2), hWater = cy + 0.28;
  const heart = [
    pierceStation(a, hd[0], 'heart', L(14.2, -1.2), nF, new THREE.Vector3(hEye.x, 2 * hWater - (cy + 1.62), hEye.z), nF, sand, cy, { tilt: 0.46, dA: 4.6, dB: 8.4, csB: 0.6, pool: { y: hWater, from: 0.45, to: 4.25, width: 5.2 } }),
    mazeStation(a, hd[1], 'heart', L(-5, -24.6), nR, L(-5, -33.5), nR, sand, sandS, 3),
    ruinsAlignStation(a, hd[2], 'heart', L(30.5, -18.2), nF, new THREE.Vector3(L(30.5, -8.35).x, roofY + 1.62, L(30.5, -8.35).z), nR, M.stoneDark(), M.iron(), cy, { tilt: -0.42, D0: 14, cs: 1.25, kMin: 0.62, kMax: 1.3 }),
    channelsStation(a, hd[3], 'heart', L(21.2, 16), nF, L(26.2, 16), F, sand, lvl(L(26.2, 16), 3.6), false, 6),
    glintStation(a, hd[4], 'heart', L(4.6, -11.4), R, L(1, -14.2), R, sand, sandS, cy, true),
  ];
  a.addTotem(S.x, S.z, roofY + 4.8);
  a.exclude(C.x, C.z, 26);
  a.exclude(S.x, S.z, 12);
  // obelisks at the entrance
  for (const sd of [-1, 1]) {
    const p = ax.at(-24, sd * 11);
    const y = a.y(p.x, p.z);
    b.batch.add(G.cyl(0.25, 0.9, 9, 4), sand, mtx(p.x, y + 4.5, p.z, Math.PI / 4));
    b.batch.add(G.cone(0.32, 1.0, 4), M.gold(), mtx(p.x, y + 9.5, p.z, Math.PI / 4));
    a.world.collision.addBlocker({ x: p.x, z: p.z, r: 1, y0: y, y1: y + 10 });
  }
  finishChain(a, [gateG, light, court, heart], gate);
  addParticles(a, ax.A.x, ax.A.z, 60, 16, ['#f4dca8'], 'dust');
  desertRuins(a, sand);
  return a;
}

/**
 * What is left of the old town around the temple, half buried in the dunes: broken walls of
 * sandstone (stepped where they crumbled), fallen blocks and column drums — weathered and cracked
 * like every old wall on the island.
 */
function desertRuins(a: AreaCtx, sand: THREE.Material) {
  const b = a.build, w = a.world;
  const A = ANCHORS.mosaic;
  const rnd = rng(7311);
  const placed: { x: number; z: number; r: number }[] = [];
  for (let attempt = 0, made = 0; attempt < 400 && made < 26; attempt++) {
    const ang = rnd() * Math.PI * 2, r = 34 + Math.sqrt(rnd()) * 62;
    const x = A.x + Math.cos(ang) * r, z = A.z + Math.sin(ang) * r;
    const len = 3 + rnd() * 6;
    const reach = len / 2 + 2.5;
    if (w.terrain.pathAt(x, z) > 0.12 || w.forest.isExcluded(x, z, reach) || w.waterAt(x, z) > 0) continue;
    if (placed.some((q) => Math.hypot(q.x - x, q.z - z) < q.r + reach + 4)) continue;
    // level enough for a wall to stand
    const ry = rnd() * Math.PI;
    const ca = Math.cos(ry), sa = Math.sin(ry);
    const ends = [-len / 2, len / 2].map((t) => w.terrain.heightAt(x + ca * t, z - sa * t));
    if (Math.abs(ends[0] - ends[1]) > 1.2) continue;
    const y = Math.min(...ends) - 0.4;
    // the wall, broken into steps where it crumbled
    const steps = 2 + Math.floor(rnd() * 3);
    let h = 2.2 + rnd() * 2.4;
    for (let k = 0; k < steps; k++) {
      const seg = len / steps, t = -len / 2 + seg * (k + 0.5);
      solidBox(b, sand, x + ca * t, y, z - sa * t, seg + 0.02, h + 0.4, 0.9, ry, { walk: false });
      h = Math.max(0.9, h * (0.55 + rnd() * 0.4));
    }
    // a few blocks fallen from it, a column drum lying in the sand
    for (let k = 0; k < 2 + Math.floor(rnd() * 3); k++) {
      const t = (rnd() - 0.5) * len, off = (rnd() < 0.5 ? -1 : 1) * (1.2 + rnd() * 2);
      const bx = x + ca * t + sa * off, bz = z - sa * t + ca * off;
      const by = w.terrain.heightAt(bx, bz) - 0.25;
      b.batch.add(G.box(0.9 + rnd() * 0.5, 0.55 + rnd() * 0.3, 0.7 + rnd() * 0.4, 0.04), sand, mtx(bx, by + 0.3, bz, rnd() * Math.PI, 1, 1, 1, (rnd() - 0.5) * 0.4));
    }
    if (rnd() < 0.45) {
      const t = (rnd() - 0.5) * len, off = (rnd() < 0.5 ? -1 : 1) * (2.4 + rnd() * 1.5);
      const cx = x + ca * t + sa * off, cz = z - sa * t + ca * off;
      b.batch.add(G.cyl(0.55, 0.55, 1.6 + rnd(), 12), sand, mtx(cx, w.terrain.heightAt(cx, cz) + 0.3, cz, rnd() * Math.PI, 1, 1, 1, Math.PI / 2));
    }
    a.exclude(x, z, reach);
    placed.push({ x, z, r: reach });
    made++;
  }
}

// ───────────────────────── 6. Beacon — the Lighthouse Cliffs ─────────────────────────

function lighthouse(a: AreaCtx, x: number, z: number, h: number, y: number) {
  const b = a.build;
  const white = mat('lhWhite', { color: '#f1eee8', roughness: 0.7, detail: 0.12, scale: 2 });
  const red = mat('lhRed', { color: '#c0392b', roughness: 0.7, detail: 0.12, scale: 2 });
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const r0 = 2.6 - (i / segs) * 1.1, r1 = 2.6 - ((i + 1) / segs) * 1.1;
    b.batch.add(G.cyl(r1, r0, h / segs, 24), i % 2 ? red : white, mtx(x, y + (h / segs) * (i + 0.5), z));
  }
  b.batch.add(G.cyl(1.9, 1.9, 0.3, 24), M.iron(), mtx(x, y + h + 0.15, z));
  const lamp = new THREE.Mesh(G.cyl(1.0, 1.0, 1.6, 16), new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffd66b', emissiveIntensity: 2.6 }));
  lamp.position.set(x, y + h + 1.1, z);
  a.dynamic.add(lamp);
  b.batch.add(G.cone(1.4, 1.4, 16), red, mtx(x, y + h + 2.6, z));
  a.world.collision.addBlocker({ x, z, r: 2.7, y0: y - 2, y1: y + h + 3 });
  a.exclude(x, z, 5);
  return lamp;
}

export function buildBeacon(world: World, pm: PanelManager): AreaCtx {
  const a = new AreaCtx('beacon', world, pm);
  const b = a.build;
  const stone = mat('beaStone', { color: '#b5b3ac', roughness: 0.92, detail: 0.28, scale: 1.2, pattern: 'blocks' });
  a.frame = mat('beaFrame', { color: '#c9c6bd', roughness: 0.85, detail: 0.2, scale: 1.4 });
  const ax = axes('beacon');
  const L = (fw: number, side: number) => ax.at(fw, side);
  const F = { x: ax.f.x, z: ax.f.z }, nF = { x: -ax.f.x, z: -ax.f.z }, R = { x: ax.r.x, z: ax.r.z }, nR = { x: -ax.r.x, z: -ax.r.z };
  const gp = ax.at(-30, 0);
  gateway(a, gp.x, gp.z, ax.ang, 4.2, 6.2, stone, M.woodDark(), false);
  // the great lighthouse on the cliff's edge: its lens turns once every 12 s
  const lens = lensTower(a, L(27, 0), 22, 12);
  {
    const sp = ax.at(44, 0);
    audio.addSource('surf', sp.x, 1, sp.z, 90);
  }
  // a railing along the cliff's edge
  for (let i = 0; i < 34; i++) {
    const p = ax.at(31.5, -54 + i * 3.2), q = ax.at(31.5, -54 + (i + 1) * 3.2);
    const y = a.y(p.x, p.z);
    if (Math.abs(-54 + i * 3.2) < 4) continue;
    b.batch.add(G.box(0.18, 1.1, 0.18), M.woodDark(), mtx(p.x, y + 0.55, p.z));
    if (i < 33) {
      const len = Math.hypot(q.x - p.x, q.z - p.z);
      b.batch.add(G.box(0.1, 0.1, len), M.woodDark(), mtx((p.x + q.x) / 2, (y + a.y(q.x, q.z)) / 2 + 1.0, (p.z + q.z) / 2, Math.atan2(q.x - p.x, q.z - p.z)));
      a.world.collision.addBlocker({ x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, hw: 0.08, hd: len / 2, rot: Math.atan2(q.x - p.x, q.z - p.z), y0: y - 1, y1: y + 1.2 });
    }
  }
  // ── shown openly: how the cliffs tell the path ──
  const kp = a.group('keeper');
  const keeper = [
    lampStation(a, kp[0], 'keeper', L(-22, -8), nF, L(-17, -3), { kind: 'steps', rose: L(-24.5, -11.5) }),
    tideStation(a, kp[1], 'keeper', L(-21, 7.5), nF, L(-16, 12), F),
    (() => { flashWall(a, kp[2], lens, L(-8, -18)); return lonePanel(a, kp[2], 'keeper', L(-3, -15), F); })(),
  ];
  // ── hidden: about the cliff top ──
  const cl = a.group('cliff');
  const cliff = [
    lampStation(a, cl[0], 'cliff', L(-3, 20), nF, L(2, 26), { kind: 'steps' }),
    foamStation(a, cl[1], 'cliff', L(27, -15), nF, L(47, -20), F),
    trailStation(a, cl[2], 'cliff', L(4, -21), nF, L(8, -27), nF),
    lampStation(a, cl[3], 'cliff', L(7, 28), nF, L(12, 33), { kind: 'runs' }),
    tideStation(a, cl[4], 'cliff', L(-9, 31), nF, L(-4, 37), F, { seen: BEACON_SEEN[cl[4].id] }),
    (() => {
      flashWall(a, cl[5], lens, L(-14, -32), { rows: [0, 3] });
      flashWall(a, cl[5], lens, L(10, -44), { rows: [3, 5] });
      return lonePanel(a, cl[5], 'cliff', L(-4, -35), F);
    })(),
  ];
  // ── the sea ──
  const se = a.group('sea');
  const sea = [
    beamStation(a, se[0], 'sea', L(19, -30), nF, L(24, -36), { kind: 'steps' }),
    lampStation(a, se[1], 'sea', L(19, 34), nF, L(24, 40), { kind: 'steps', broken: 'E' }),
    foamStation(a, se[2], 'sea', L(28, 13), nF, L(49, 18), F, { cs: 2.0, seen: BEACON_SEEN[se[2].id] }),
    trailStation(a, se[3], 'sea', L(11, 9), nF, L(15, 15), nF, 3),
    lampStation(a, se[4], 'sea', L(-14, 44), nF, L(-9, 49), { kind: 'runs', broken: 'S' }),
  ];
  // ── heart: a round terrace by the lighthouse, two ways at once ──
  const hp = ax.at(18, -4);
  const hy = a.y(hp.x, hp.z) + 0.4;
  b.batch.add(G.cyl(6.5, 7, 1.2, 40), stone, mtx(hp.x, hy - 0.6, hp.z));
  b.col.addFloor({ x: hp.x, z: hp.z, r: 6.5, top: hy, bottom: hy - 2 });
  a.exclude(hp.x, hp.z, 9);
  a.addTotem(hp.x, hp.z, hy);
  const on = (fw: number, side: number) => L(18 + fw, -4 + side);
  const ht = a.group('heart');
  // (heart 2: half the path's rocks stay under water — every other one along it)
  const h2 = ht[1];
  const h2foam = pathOrder(h2).slice(1, -1).filter((_, k) => k % 2 === 1);
  // the old sea stacks carry the beams of the heart
  const stackA = L(52, -34), stackB = L(54, 30);
  for (const p of [stackA, stackB]) b.batch.add(G.cyl(4, 6, 20, 9), stone, mtx(p.x, -12, p.z));
  const heart = [
    beamStation(a, ht[0], 'heart', on(-4.6, -2), nF, stackA, { kind: 'runs', y: 8, tower: 6 }),
    tideStation(a, h2, 'heart', on(-4.6, 2.2), nF, L(2, 6), F, { cs: 1.2, foam: h2foam }),
    (() => {
      flashWall(a, ht[2], lens, L(-24, 26), { rows: [0, 3] });
      trailRotor(a, ht[2], L(-2, -34), nF, { rows: [3, 7] });
      return lonePanel(a, ht[2], 'heart', on(0, -4.8), R);
    })(),
    lampStation(a, ht[3], 'heart', on(0, 4.8), nR, on(3.2, 9.5), { kind: 'runs', broken: 'W' }),
    (() => {
      flashWall(a, ht[4], lens, L(-26, -40), { seen: BEACON_SEEN[ht[4].id] });
      return beamStation(a, ht[4], 'heart', on(4.4, 0), F, stackB, { kind: 'runs', y: 8, tower: 6 });
    })(),
  ];
  finishChain(a, [keeper, cliff, sea, heart]);
  void M;
  return a;
}

// ───────────────────────── 7. Weave — the Windmill Vale ─────────────────────────

function windmill(a: AreaCtx, x: number, z: number, faceAng: number, scale = 1) {
  const b = a.build;
  const y = a.y(x, z);
  const plaster = M.plaster();
  b.batch.add(G.cyl(2.2 * scale, 3.2 * scale, 9 * scale, 16), plaster, mtx(x, y + 4.5 * scale, z));
  b.batch.add(G.cone(3.0 * scale, 3.2 * scale, 16), M.roofTerracotta(), mtx(x, y + 10.6 * scale, z));
  a.world.collision.addBlocker({ x, z, r: 3.2 * scale, y0: y - 1, y1: y + 12 * scale });
  a.exclude(x, z, 6 * scale);
  const hubG = new THREE.Group();
  hubG.position.set(x + Math.cos(faceAng) * 3.2 * scale, y + 9.2 * scale, z + Math.sin(faceAng) * 3.2 * scale);
  hubG.rotation.y = -faceAng + Math.PI / 2;
  const sails = new THREE.Group();
  hubG.add(sails);
  const wood = M.wood();
  const cloth = M.cloth('#f3ead6');
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(G.box(0.25, 8 * scale, 0.2), wood);
    spar.position.y = 4 * scale;
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.8 * scale, 6 * scale), cloth);
    sail.position.set(1.0 * scale, 4.6 * scale, 0.05);
    spar.castShadow = sail.castShadow = true;
    arm.add(spar, sail);
    sails.add(arm);
  }
  a.dynamic.add(hubG);
  a.onUpdate((dt) => (sails.rotation.z += dt * 0.35));
  audio.addSource('windmill', x, y + 8 * scale, z, 32);
}

export function buildWeave(world: World, pm: PanelManager): AreaCtx {
  const a = new AreaCtx('weave', world, pm);
  const b = a.build;
  const wood = M.wood();
  a.frame = mat('weaveFrame', { color: '#9b7650', roughness: 0.8, detail: 0.2, scale: 1.0, pattern: 'grain' });
  const ax = axes('weave');
  const gp = ax.at(-40, 0);
  const gate = gateway(a, gp.x, gp.z, ax.ang, 4.2, 6.0, mat('weaveStone', { color: '#c8bfa8', roughness: 0.9, detail: 0.25, scale: 1.2, pattern: 'blocks' }), wood, false);
  // windmills
  windmill(a, ax.at(-12, -26).x, ax.at(-12, -26).z, ax.ang + Math.PI, 1);
  windmill(a, ax.at(10, 30).x, ax.at(10, 30).z, ax.ang + Math.PI, 0.9);
  const big = ax.at(32, -6);
  windmill(a, big.x, big.z, ax.ang + Math.PI, 1.35);
  // weaving house (barn) with a gable roof
  const bh = ax.at(-12, 16);
  const by = a.y(bh.x, bh.z);
  const rotb = -ax.ang;
  solidBox(b, M.plaster(), bh.x, by - 0.5, bh.z, 12, 5.2, 8, rotb, { walk: false });
  b.batch.add(gableRoof(12, 8, 3.4, 0.6), M.roofTerracotta(), mtx(bh.x, by + 4.7, bh.z, rotb));
  {
    // windows with teal shutters, a big barn door facing the path, timber corners: a lived-in barn
    const loc = (lx: number, lz: number) => ({ x: bh.x + lx * Math.cos(rotb) + lz * Math.sin(rotb), z: bh.z - lx * Math.sin(rotb) + lz * Math.cos(rotb) });
    const glass = mat('barnGlass', { color: '#1d2530', roughness: 0.25, metalness: 0.3, detail: 0.02, scale: 2 });
    const shutter = mat('barnShutter', { color: '#3f7f7a', roughness: 0.75, detail: 0.15, scale: 1, pattern: 'grain' });
    const frame = M.woodDark();
    const winSide = (lx: number, side: number) => {
      const p = loc(lx, side * 4.02), q = loc(lx, side * 4.05);
      b.batch.add(G.box(1.15, 1.35, 0.06), frame, mtx(p.x, by + 2.3, p.z, rotb));
      b.batch.add(G.box(0.9, 1.1, 0.05), glass, mtx(q.x, by + 2.3, q.z, rotb));
      for (const sx of [-0.88, 0.88]) {
        const r = loc(lx + sx, side * 4.05);
        b.batch.add(G.box(0.5, 1.3, 0.05), shutter, mtx(r.x, by + 2.3, r.z, rotb));
      }
    };
    for (const side of [-1, 1]) for (const lx of [-3.6, 0, 3.6]) winSide(lx, side);
    const endItem = (lx: number, lz: number, w: number, h: number, y: number, m: THREE.Material, t = 0.06) => {
      const p = loc(lx, lz);
      b.batch.add(G.box(t, h, w), m, mtx(p.x, y, p.z, rotb));
    };
    // barn door on the end that faces the path (toward the hub), with a lintel and cross braces
    endItem(-6.03, 0, 3.0, 3.4, by + 1.2, frame, 0.08);
    endItem(-6.07, 0, 2.7, 3.1, by + 1.05, M.wood(), 0.06);
    endItem(-6.1, 0, 3.3, 0.28, by + 2.75, frame, 0.08);
    for (const k of [-1, 1]) {
      const p = loc(-6.1, k * 0.67);
      b.batch.add(G.box(0.05, 0.16, 1.75), frame, mtx(p.x, by + 1.05, p.z, rotb).multiply(new THREE.Matrix4().makeRotationX(k * 0.95)));
    }
    // round-ish window up in each gable
    for (const lx of [-6.03, 6.03]) {
      endItem(lx, 0, 1.1, 1.1, by + 5.6, frame, 0.07);
      endItem(lx + Math.sign(lx) * 0.03, 0, 0.85, 0.85, by + 5.6, glass, 0.05);
    }
    endItem(6.03, 0, 1.15, 1.35, by + 2.3, frame);
    endItem(6.06, 0, 0.9, 1.1, by + 2.3, glass, 0.05);
    // timber corner posts
    for (const lx of [-6, 6]) for (const lz of [-4, 4]) {
      const p = loc(lx, lz);
      b.batch.add(G.box(0.32, 5.2, 0.32), frame, mtx(p.x, by + 2.1, p.z, rotb));
    }
  }
  a.exclude(bh.x, bh.z, 9);
  const L = (fw: number, side: number) => ax.at(fw, side);
  const F = { x: ax.f.x, z: ax.f.z }, nF = { x: -ax.f.x, z: -ax.f.z }, R = { x: ax.r.x, z: ax.r.z }, nR = { x: -ax.r.x, z: -ax.r.z };
  void R; void nR;
  const lay = (id: string) => WEAVE_SEEN_LAYOUT[id] ?? '';
  const seen = (id: string) => WEAVE_SEEN[id];
  // ── the weaving house's yard: shown openly ──
  const wk = a.group('workshop');
  const workshop = [
    (() => { cardRack(a, wk[0], L(-33, -8), nF); return lonePanel(a, wk[0], 'workshop', L(-36, -3.5), nF); })(),
    clothStation(a, wk[1], 'workshop', L(-35, 5), nF, L(-30, 9), nF, { front: lay(wk[1].id) }),
    gearStation(a, wk[2], 'workshop', L(-29.5, -1), nF, L(-25, -8), nF, { lay: lay(wk[2].id), motion: true }),
  ];
  // ── about the vale ──
  const vl = a.group('vale');
  const vale = [
    gearStation(a, vl[0], 'vale', L(-19.5, -14), nF, L(-16, -19), nF, { lay: lay(vl[0].id) }),
    (() => { loom(a, vl[1], L(-19, 7), nF, [0, 1, 2, 3, 4]); return lonePanel(a, vl[1], 'vale', L(-22.5, 3.5), nF); })(),
    clothStation(a, vl[2], 'vale', L(-9.5, -9), nF, L(-5, -5), nF, { front: lay(vl[2].id) }),
    gearStation(a, vl[3], 'vale', L(0.5, -10), nF, L(4, -15), nF, { lay: lay(vl[3].id), motion: true }),
    (() => { scatterCards(a, vl[4], [L(-2, 4), L(7, 9), L(-8, 23), L(13, 2), L(3, 25)], lay(vl[4].id)); return lonePanel(a, vl[4], 'vale', L(-1, 14), nF); })(),
    (() => { scatterCards(a, vl[5], [L(15, -27), null, L(19, -20), L(22, -32), L(7, -32)], lay(vl[5].id)); return lonePanel(a, vl[5], 'vale', L(11, -23), nF); })(),
  ];
  // ── about the great mill ──
  const ml = a.group('mill');
  const mill = [
    gearStation(a, ml[0], 'mill', L(20.5, -12.5), nF, L(24, -17), nF, { lay: lay(ml[0].id) }),
    (() => { scatterCards(a, ml[1], [L(27, 5), L(37, 9), L(41, -15), L(30, -21), L(39, 3), L(25, -1)], lay(ml[1].id)); return lonePanel(a, ml[1], 'mill', L(22, 7), nF); })(),
    clothStation(a, ml[2], 'mill', L(9.5, 19), nF, L(14, 23), nF, { front: lay(ml[2].id), seen: seen(ml[2].id) }),
    (() => {
      loom(a, ml[3], L(17, 8), nF, [0, 2, 4], 3.1);
      loom(a, ml[3], L(17, 14), nF, [1, 3, 5], 2.3);
      return lonePanel(a, ml[3], 'mill', L(12.5, 11), nF);
    })(),
    gearStation(a, ml[4], 'mill', L(38.5, -14), nF, L(42, -19), nF, { lay: lay(ml[4].id) }),
  ];
  // ── the heart: a round deck, two ways at once ──
  const hp = ax.at(-2, 38);
  const hy = a.y(hp.x, hp.z) + 0.4;
  b.batch.add(G.cyl(6.5, 7, 1.2, 40), mat('weaveDeck', { color: '#a67c52', roughness: 0.85, detail: 0.2, scale: 1, pattern: 'grain' }), mtx(hp.x, hy - 0.6, hp.z));
  b.col.addFloor({ x: hp.x, z: hp.z, r: 6.5, top: hy, bottom: hy - 2, surface: 'wood' });
  a.exclude(hp.x, hp.z, 9);
  a.addTotem(hp.x, hp.z, hy);
  const on = (fw: number, side: number) => L(-2 + fw, 38 + side);
  const ht = a.group('heart');
  const heart = [
    (() => { scatterCards(a, ht[0], [L(-30, -20), L(-24, 27), L(0, -31), null, L(31, 30), null, L(45, 5)], lay(ht[0].id)); return lonePanel(a, ht[0], 'heart', on(-4.6, 0), nF); })(),
    gearStation(a, ht[1], 'heart', on(-3, -3.6), R, L(-16, 41), nF, { lay: lay(ht[1].id) }),
    clothStation(a, ht[2], 'heart', on(3, -3.6), R, L(8, 47), F, { front: lay(ht[2].id), seen: seen(ht[2].id) }),
    (() => {
      loom(a, ht[3], L(-18, 30), nF, [0, 2, 4, 6], 2.6);
      gearWall(a, ht[3], L(-10, 50), nF, { lay: lay(ht[3].id) });
      return lonePanel(a, ht[3], 'heart', on(-3, 3.6), nR);
    })(),
    (() => {
      clothLine(a, ht[4], L(11, 39), nF, { front: Array.from({ length: ht[4].h }, () => '0'.repeat(ht[4].w)).join('/'), seen: seen(ht[4].id) });
      gearWall(a, ht[4], L(2, 52), nF, { lay: lay(ht[4].id) });
      return lonePanel(a, ht[4], 'heart', on(3, 3.6), nR);
    })(),
  ];
  finishChain(a, [workshop, vale, mill, heart]);
  void gate;
  addParticles(a, ax.A.x, ax.A.z, 50, 14, ['#c9b6ff', '#ffffff'], 'pollen');
  return a;
}

// ───────────────────────── 8. Twins — the Mirror Lake ─────────────────────────

function pavilion(a: AreaCtx, x: number, z: number, y: number, rot: number, s = 1) {
  const b = a.build;
  const red = M.woodRed();
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const lx = sx * 2.4 * s, lz = sz * 2.4 * s;
    column(b, red, x + lx * Math.cos(rot) + lz * Math.sin(rot), y, z - lx * Math.sin(rot) + lz * Math.cos(rot), 3.4 * s, 0.18 * s);
  }
  b.batch.add(pagodaRoof(7.4 * s, 2.2 * s, 0.5), M.roofSlate(), mtx(x, y + 4.4 * s, z, rot));
}

export function buildTwins(world: World, pm: PanelManager): AreaCtx {
  const a = new AreaCtx('twins', world, pm);
  const b = a.build;
  const deck = mat('twinDeck', { color: '#8d5f45', roughness: 0.8, detail: 0.2, scale: 1, pattern: 'grain' });
  a.frame = mat('twinFrame', { color: '#c9b9a8', roughness: 0.75, detail: 0.15, scale: 1.4 });
  const ax = axes('twins');
  const L = ANCHORS.twins;
  const level = 7.5;
  const gp = ax.at(-60, 0);
  const gate = gateway(a, gp.x, gp.z, ax.ang, 4.2, 6.0, mat('twinStone', { color: '#d6ccbe', roughness: 0.85, detail: 0.2, scale: 1.3, pattern: 'blocks' }), M.woodRed(), false);
  // long bridge across the lake through the island
  const b0 = ax.at(-50, 0), b1 = ax.at(50, 0);
  const len = Math.hypot(b1.x - b0.x, b1.z - b0.z);
  const bry = Math.atan2(b1.x - b0.x, b1.z - b0.z);
  const bm = { x: (b0.x + b1.x) / 2, z: (b0.z + b1.z) / 2 };
  const deckY = level + 0.9;
  b.batch.add(G.box(3.2, 0.3, len), deck, mtx(bm.x, deckY - 0.15, bm.z, bry));
  b.col.addFloor({ x: bm.x, z: bm.z, hw: 1.6, hd: len / 2, rot: bry, top: deckY, bottom: deckY - 0.4, surface: 'wood' });
  for (let i = 0; i <= 28; i++) {
    const t = i / 28 - 0.5;
    for (const sd of [-1.5, 1.5]) {
      const x = bm.x + Math.sin(bry) * len * t + Math.cos(bry) * sd;
      const z = bm.z + Math.cos(bry) * len * t - Math.sin(bry) * sd;
      b.batch.add(G.box(0.14, 1.0, 0.14), M.woodRed(), mtx(x, deckY + 0.5, z));
      b.batch.add(G.box(0.22, 2.4, 0.22), deck, mtx(x, deckY - 1.6, z));
    }
  }
  // hand rails (with openings where walkways and landings join the bridge)
  const openings: [number, number][] = [[-43, -41], [-31.6, -28.4]];
  for (const sd of [-1.5, 1.5]) {
    const x = bm.x + Math.cos(bry) * sd, z = bm.z - Math.sin(bry) * sd;
    b.batch.add(G.box(0.1, 0.1, len), M.woodRed(), mtx(x, deckY + 1.0, z, bry));
    let from = -len / 2 + 3;
    const segs: [number, number][] = [];
    for (const [o0, o1] of openings) {
      segs.push([from, o0]);
      from = o1;
    }
    segs.push([from, len / 2 - 3]);
    for (const [f0, f1] of segs) {
      if (f1 <= f0) continue;
      const mid = (f0 + f1) / 2;
      const px = x + Math.sin(bry) * mid, pz = z + Math.cos(bry) * mid;
      a.world.collision.addBlocker({ x: px, z: pz, hw: 0.08, hd: (f1 - f0) / 2, rot: bry, y0: deckY - 0.2, y1: deckY + 1.1 });
    }
  }
  // island platform in the middle
  floorSlab(b, deck, L.x, deckY, L.z, 14, 14, bry, 0.4, 'wood');
  b.batch.add(G.cyl(7.5, 8.2, 6, 24), mat('twinIsle', { color: '#7a8a5a', roughness: 0.95, detail: 0.3, scale: 1 }), mtx(L.x, deckY - 3.4, L.z));
  // twin pavilions standing on decks over the water, mirrored across the bridge (scenery now)
  for (const sd of [-1, 1]) {
    const p = ax.at(-30, sd * 17);
    const y = Math.max(a.y(p.x, p.z) + 0.3, deckY);
    floorSlab(b, deck, p.x, y, p.z, 16, 10, bry, 0.5, 'wood');
    for (const [u, v] of [[-7, -4], [7, -4], [-7, 4], [7, 4], [0, -4], [0, 4]]) {
      const x = p.x + u * Math.cos(bry) + v * Math.sin(bry), z = p.z - u * Math.sin(bry) + v * Math.cos(bry);
      b.batch.add(G.box(0.3, 4, 0.3), deck, mtx(x, y - 2.2, z));
    }
    const wx = (p.x + ax.at(-30, 0).x) / 2, wz = (p.z + ax.at(-30, 0).z) / 2;
    floorSlab(b, deck, wx, deckY, wz, 2.4, 16.5, bry + Math.PI / 2, 0.3, 'wood');
    const pv = ax.at(-30 + 4.5, sd * 17);
    pavilion(a, pv.x, pv.z, y, bry, 0.9);
    a.exclude(p.x, p.z, 9);
  }
  const P2 = (fw: number, side: number) => ax.at(fw, side);
  const F = { x: ax.f.x, z: ax.f.z }, nF = { x: -ax.f.x, z: -ax.f.z }, R = { x: ax.r.x, z: ax.r.z }, nR = { x: -ax.r.x, z: -ax.r.z };
  const C0 = P2(0, 0);
  /** facing away from the lake's middle (to be read from the shore) */
  const out = (q: { x: number; z: number }) => { const d = Math.hypot(q.x - C0.x, q.z - C0.z); return { x: (q.x - C0.x) / d, z: (q.z - C0.z) / d }; };
  const lay = (id: string) => LAKE_SEEN_LAYOUT[id] ?? '';
  const seen = (id: string) => LAKE_SEEN[id];
  const layersOf = (id: string) => lay(id).split(';').filter(Boolean);
  // a pier off the bridge, over the first stones
  {
    const pc = P2(-42, 4.9);
    floorSlab(b, deck, pc.x, deckY, pc.z, 1.8, 6.6, Math.atan2(R.x, R.z), 0.3, 'wood');
    for (const sd of [2.5, 5, 7.6]) for (const u of [-0.8, 0.8]) { const q = P2(-42 + u, sd); b.batch.add(G.box(0.2, 3, 0.2), deck, mtx(q.x, deckY - 1.6, q.z)); }
  }
  iceHouse(a, P2(-55, 12), nF);
  // ── shown openly ──
  const pr = a.group('pier');
  const pier = [
    bottomStation(a, pr[0], 'pier', P2(-42, 7.4), nR, P2(-39.6, 5), F, level, { cs: 0.9 }),
    netsStation(a, pr[1], 'pier', P2(-56, -16.5), nF, P2(-51, -20), out(P2(-51, -20)), P2(-51.5, -26.5), out(P2(-51.5, -26.5)), lay(pr[1].id)),
    iceStation(a, pr[2], 'pier', P2(-59.5, 16.5), nF, P2(-57, 20), F, { layers: layersOf(pr[2].id) }),
  ];
  // ── about the shore ──
  const sh = a.group('shore');
  const shore = [
    (() => { lookout(a, P2(-26.2, -13), nF, 4, 3, deckY); return bottomStation(a, sh[0], 'shore', P2(-27.5, -16.2), F, P2(-19.5, -13), F, level); })(),
    iceStation(a, sh[1], 'shore', P2(-62, 25), nF, P2(-59, 27.5), F, { layers: layersOf(sh[1].id) }),
    netsStation(a, sh[2], 'shore', P2(-17, -56), out(P2(-17, -56)), P2(-21, -51.5), out(P2(-21, -51.5)), P2(-13.5, -52.5), out(P2(-13.5, -52.5)), lay(sh[2].id)),
    (() => { lookout(a, P2(-26.2, 13), nF, 4, 3, deckY); return bottomStation(a, sh[3], 'shore', P2(-27.5, 16.2), F, P2(-19.5, 13), F, level, { seen: seen(sh[3].id) }); })(),
    iceStation(a, sh[4], 'shore', P2(-53.5, 27), nF, P2(-50.5, 31), F, { layers: layersOf(sh[4].id), seen: seen(sh[4].id) }),
    netsStation(a, sh[5], 'shore', P2(13, -56.5), out(P2(13, -56.5)), P2(10, -52.5), out(P2(10, -52.5)), P2(-10, 53), out(P2(-10, 53)), lay(sh[5].id)),
  ];
  // ── the island's tower, the far shores ──
  const tw = P2(3, -3), tw2 = P2(-3, 3);
  lookout(a, tw, nF, 6, 3, deckY);
  lookout(a, tw2, F, 7, 3, deckY);
  const ic = a.group('ice');
  const icePanels = [
    bottomStation(a, ic[0], 'ice', P2(-4.5, -4.5), nF, P2(10, -10), F, level, { seen: seen(ic[0].id) }),
    iceStation(a, ic[1], 'ice', P2(-61, -5), nF, P2(-58, -9), F, { layers: layersOf(ic[1].id) }),
    netsStation(a, ic[2], 'ice', P2(33.5, -48), out(P2(33.5, -48)), P2(30, -44.5), out(P2(30, -44.5)), P2(30, 44.5), out(P2(30, 44.5)), lay(ic[2].id)),
    iceStation(a, ic[3], 'ice', P2(-56, -30), nF, P2(-53, -34), F, { layers: layersOf(ic[3].id), seen: seen(ic[3].id) }),
    (() => { lookout(a, P2(-26.2, -21.5), nF, 4, 3, deckY); return bottomStation(a, ic[4], 'ice', P2(-29, -24.3), F, P2(-19, -22.5), F, level, { seen: seen(ic[4].id) }); })(),
  ];
  // ── heart: on the island ──
  const ht = a.group('heart');
  const on = (fw: number, side: number) => P2(fw, side);
  const [h1a, h1b] = lay(ht[0].id).split(';');
  hangNet(a, h1a, P2(-47, 40), out(P2(-47, 40)));
  hangNet(a, h1b, P2(46, 41), out(P2(46, 41)));
  lookout(a, P2(-26.2, 21.5), nF, 4, 3, deckY);
  const heart = [
    bottomStation(a, ht[0], 'heart', on(-5.5, 1.5), nF, P2(-11, 10), F, level, { seen: seen(ht[0].id) }),
    (() => { iceBlock(a, ht[1], P2(0, 57), F, { layers: layersOf(ht[1].id), seen: seen(ht[1].id) }); return lonePanel(a, ht[1], 'heart', on(1, 5.5), R); })(),
    (() => { const [n1, n2] = lay(ht[2].id).split(';'); hangNet(a, n1, P2(52, 21), out(P2(52, 21))); hangNet(a, n2, P2(-21, -53), out(P2(-21, -53))); return lonePanel(a, ht[2], 'heart', on(5.5, 1), F); })(),
    bottomStation(a, ht[3], 'heart', on(0, -5.8), nR, P2(-19, 22.5), F, level, { seen: seen(ht[3].id) }),
    (() => { iceBlock(a, ht[4], P2(-30, 51), F, { layers: layersOf(ht[4].id) }); return lonePanel(a, ht[4], 'heart', on(-2, 0.8), F); })(),
  ];
  a.addTotem(L.x + ax.f.x * 2.5, L.z + ax.f.z * 2.5, deckY);
  void gate; void yawToward;
  finishChain(a, [pier, shore, icePanels, heart]);
  addParticles(a, L.x, L.z, 90, 22, ['#ffc0d8', '#ffffff', '#ffb0cc'], 'petals');
  return a;
}

// ───────────────────────── particles ─────────────────────────

function addParticles(a: AreaCtx, cx: number, cz: number, count: number, radius: number, colors: string[], kind: 'leaves' | 'petals' | 'pollen' | 'dust') {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const R = radius * 3;
  const rnd = rng(Math.round(cx * 13 + cz * 7));
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    pos[i * 3] = cx + (rnd() - 0.5) * R * 2;
    pos[i * 3 + 2] = cz + (rnd() - 0.5) * R * 2;
    pos[i * 3 + 1] = a.y(pos[i * 3], pos[i * 3 + 2]) + rnd() * 8;
    c.set(colors[i % colors.length]);
    col.set([c.r, c.g, c.b], i * 3);
    seed[i] = rnd() * 100;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const size = kind === 'leaves' || kind === 'petals' ? 0.16 : 0.05;
  const m = new THREE.PointsMaterial({ size, vertexColors: true, transparent: true, opacity: kind === 'dust' ? 0.5 : 0.95, depthWrite: false, sizeAttenuation: true });
  const pts = new THREE.Points(geo, m);
  pts.frustumCulled = false;
  a.dynamic.add(pts);
  const fall = kind === 'leaves' ? 0.6 : kind === 'petals' ? 0.35 : 0.04;
  a.onUpdate((dt, t) => {
    for (let i = 0; i < count; i++) {
      let y = pos[i * 3 + 1] - fall * dt;
      pos[i * 3] += Math.sin(t * 0.7 + seed[i]) * dt * 0.6;
      pos[i * 3 + 2] += Math.cos(t * 0.5 + seed[i] * 1.3) * dt * 0.4;
      const g = a.y(pos[i * 3], pos[i * 3 + 2]);
      if (y < g) y = g + 6 + (seed[i] % 3);
      if (kind === 'pollen' || kind === 'dust') y += Math.sin(t + seed[i]) * dt * 0.2;
      pos[i * 3 + 1] = y;
    }
    geo.attributes.position.needsUpdate = true;
  });
}

export const TEACHING_BUILDERS: Record<string, (w: World, pm: PanelManager) => AreaCtx> = {
  kinship: buildKinship,
  measure: buildMeasure,
  mold: buildMold,
  contour: buildContour,
  mosaic: buildMosaic,
  beacon: buildBeacon,
  weave: buildWeave,
  twins: buildTwins,
};
