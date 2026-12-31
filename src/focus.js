// The cell in focus: the one the zoom goes into, with its organelles as bodies. The block (tissue.js) draws every cell in a
// light version, merged by the thousand; when the view goes down to one of them, that cell and those around it are taken out
// of the merged meshes and built here in detail. Any cell the cut has opened will do: a column of the palisade, a cell of the
// spongy tissue, or the two guard cells of a stoma.
import * as THREE from 'three';
import { Rng } from './rng.js';
import { cellMaterial, membraneMaterial, nucleusMaterial } from './cellshaders.js';
import { CHL_AX, CHL_COVER, CHL_NET, chlCount } from './plastid.js';
import {
  TAU, angDiff, Mesher, voronoiOutline, shell, columnRows, ovoidRows, ring, ellipseCap,
  plateBody, plateCap, plastidGeometry, golgiGeometry, tubes as tubeMesh, guardPair, ovoidArea,
} from './cellgeo.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const UP = new V3(0, 1, 0);
const { abs, min, max, sqrt, PI, sin, cos, asin, hypot, floor, round, atan2, exp } = Math;

// wall 0.5 µm: measured in mandarin mesophyll, 0.51 +- 0.07 µm, among the thickest of fifteen species and part of why CO2
// reaches the chloroplast so poorly in Citrus (Tomas et al. 2013, README)
export const WALL = 0.5;
// chloroplasts of a cell, from the area of its wall (plastid.js). The top of a column is left out: it lies against the epidermis
export const palisadeChl = (o, h) => chlCount(o.per * h + PI * o.mean ** 2), spongyChl = (o, h) => chlCount(ovoidArea(o.mean, h));
const NEAR_PAL = 37, NEAR_SPO = 46;                  // µm around the cell in focus where the cells are drawn in detail
const PLATE = CHL_AX.map(v => v * 1e-3);             // semi-axes of the plastid of the dive, µm

const _p = [], _q = [];
const _b = new THREE.Matrix4(), _m = new THREE.Matrix4(), _c = new V3(), _r = new Q4(), _r2 = new Q4();
const _P = new V3(), _N = new V3(), _T = new V3(), _U = new V3(), _w = new V3();

// ------------------------------------------------------------------ merged meshes and opened cells
// meshers, one per material and terrace, and what fills them; K collects them
export function cellTools(K, cutY) {
  const mesher = (kind, zone) => (K[kind + zone] ||= Object.assign(new Mesher(kind === 'chlcap', kind === 'lining'), { kind, zone }));
  // a nucleus cut open, flattened against the wall at angle a
  const nucCap = (o, zone, a, ins, y, seed, k = 1, w = 2.4, t = 1.45) => {
    o.at(a, ins, k, _q);
    ellipseCap(mesher('orgcap', zone), _q[0], y, _q[1], -_q[3] * w, _q[2] * w, _q[2] * t, _q[3] * t, seed, 0);
  };
  // An opened cell: the section at height y (outline scaled by k there) and the inside below it.
  // opt: T (thickness of the plastids), rowsIn (rows of the inside for an inset), skip (places taken by the
  // nucleus), rng. Returns the plastids that the cut opens.
  const openCell = (o, zone, y, k, opt) => {
    const { T: tc = 1.45, seg = 24, seed, rowsIn, detail = false, rng } = opt;
    // where it touches a neighbour plasmodesmata cross the wall
    ring(mesher('wallcap', zone), o, y, k, 0, WALL, seg * 2, seed, (a) => (o.rad(a) < o.mean * 1.015 ? 1 : 0));
    ring(mesher('cyt', zone), o, y - 0.03, k, WALL, WALL + tc * 0.62, seg, seed, 0);
    // a cut meets on its outline the share of plastids that the wall has: each one takes ~4.5 µm of it
    const n = max(3, round(o.per * k * CHL_COVER / 4.5)), rot = opt.away !== undefined ? opt.away + PI / n : rng.range(0, TAU);
    const plates = [], cm = mesher('chlcap', zone);
    for (let i = 0; i < n; i++) {
      const c = { a0: rot + (i + rng.range(-0.13, 0.13)) / n * TAU, y0: y + rng.range(-0.9, 0.6), hl: rng.range(1.95, 2.3), hw: rng.range(1.5, 1.9), T: tc * rng.range(0.8, 1.15), in0: WALL + 0.1, k, seed: rng.next() };
      if (opt.skip?.(c.a0, c.y0)) continue;
      plateCap(cm, o, c, y, detail ? 22 : 9);
      plates.push(c);
    }
    if (rowsIn) shell(mesher('bowl', zone), o, rowsIn(WALL + tc * 0.95), seg, seed, opt.round ? 0 : max(3, round(o.per / CHL_NET[0])), true);
    return plates;
  };
  // the places of the wall that the nucleus takes
  const nucSkip = (o, nuc) => (nuc === null ? null : (a, y) => abs(angDiff(a, nuc)) * o.mean < 4.2 && abs(y - cutY + 1) < 4.6);
  return { mesher, nucCap, openCell, nucSkip };
}

const TYPE = { outerClear: 'epidermis', clear: 'epidermis', idio: 'crystal', wallcap: 'wall', cyt: 'cytoplasm', chlcap: 'chloroplast', chl: 'chloroplast', lining: 'cytoplasm', orgcap: 'nucleus', gland: 'gland', glandopen: 'epithelium' };
const CAPS = ['wallcap', 'cyt', 'chlcap', 'orgcap', 'gland', 'glandopen'];
// the meshes of the meshers K, in `parent`: [key, mesh, is it a cut face]
export function* mergedMeshes(T, K, parent, typeOf = null) {
  for (const [key, m] of Object.entries(K)) {
    if (!m.n) continue;
    const kind = m.kind === 'outerClear' ? 'clear' : m.kind, clear = kind === 'clear' || kind === 'idio', cap = CAPS.includes(kind);
    const mat = (T.shared[kind + m.zone] ||= T.mat(cellMaterial(kind, T.uCut[m.zone], { side: kind === 'bowl' || kind === 'lining' ? THREE.FrontSide : THREE.DoubleSide, transparent: clear, depthWrite: !clear, roughness: kind === 'chl' ? 0.45 : 0.62 }), cap || (kind === 'idio' && m.zone === 3) ? -1 : m.zone));
    const type = typeOf?.(m) ?? TYPE[m.kind] ?? (m.zone < 2 ? 'palisade' : 'spongy');
    yield [key, T.add(m.geometry(), mat, type === 'epidermis' && m.zone > 1 ? 'epidermisAb' : type, parent), cap, m.kind];
  }
}
// notes which triangles of the meshers K a piece of work adds: [key, first, last]
export function record(K, work) {
  const before = {}, out = [];
  for (const k in K) before[k] = K[k].I.length;
  const r = work();
  for (const k in K) { const a = before[k] || 0, b = K[k].I.length; if (b > a) out.push([k, a, b]); }
  return [out, r];
}

// ------------------------------------------------------------------ the inside of a cell
// A point of the wall by the angle a around the cell, the place v along the wall (µm, from v0 on the floor to v1 at the cut)
// and the depth d from the outside. at() fills P and leaves the outward normal in N, the direction of a in T and the one of v
// in U (U = T x N). girth: radius of the ring at v.
function column(o, y0, cut) {
  return {
    o, cut, v0: y0 + WALL + 0.2, v1: cut, k: 1, round: false, girth: () => o.mean,
    at(a, v, d, P = _P) { o.at(a, d, 1, _q); _N.set(_q[2], 0, _q[3]); _T.set(-_q[3], 0, _q[2]); _U.copy(UP); return P.set(_q[0], v, _q[1]); },
  };
}
// a flattened cell (ovoidRows of cellgeo.js): v is the length of the wall from the pole of the floor
function bowl(o, yc, h, cut) {
  const n = 64, S = [0], kOf = (s) => Math.pow(max(0, 1 - Math.pow(abs(s), 2.3)), 1 / 2.3), top = (d) => asin(max(-0.95, min(0.95, (cut - yc) / (h - d))));
  const t0 = top(0), tAt = (i) => -PI / 2 + (t0 + PI / 2) * i / n;
  for (let i = 1; i <= n; i++) S.push(S[i - 1] + hypot(o.mean * (kOf(sin(tAt(i))) - kOf(sin(tAt(i - 1)))), h * (sin(tAt(i)) - sin(tAt(i - 1)))));
  const L = S[n];
  const frac = (v) => { let i = 1; while (i < n && S[i] < v) i++; return max(0, min(1, (i - 1 + (v - S[i - 1]) / (S[i] - S[i - 1])) / n)); };
  // every depth ends at the cut, so the cut faces and what hangs below them meet
  const place = (a, v, d, P) => { const t = -PI / 2 + (top(d) + PI / 2) * frac(v), s = sin(t); o.at(a, d * sqrt(max(0, cos(t))), kOf(s), _q); return P.set(_q[0], yc + (h - d) * s, _q[1]); };
  const A = new V3(), B = new V3();
  return {
    o, cut, v0: 0, v1: L, k: kOf(sin(t0)), round: true, yc, h, girth: (v) => max(0.5, o.mean * kOf(sin(-PI / 2 + (t0 + PI / 2) * frac(v)))),
    at(a, v, d, P = _P) {
      const e = 0.15, lo = max(0, min(L - e, v - e / 2));
      place(a, lo, d, A); place(a, lo + e, d, B); _U.subVectors(B, A).normalize();
      place(a, v, d, P); _T.set(-_q[3], 0, _q[2]);
      _N.crossVectors(_U, _T).normalize(); _U.crossVectors(_T, _N);
      return P;
    },
  };
}
// frame of a body against the wall: x along the wall, y to the wall (or, `up`, to the vacuole), z along v
const frameQ = (up) => (up ? _b.makeBasis(_T, _N.clone().negate(), _U.clone().negate()) : _b.makeBasis(_T, _N, _U));

// Contact occlusion of the cell wall seen from inside. A patch of wall right beside a plastid or the
// nucleus sees less of the open cell than bare wall does, so it darkens; without this every organelle
// looked pasted onto a flat wall. The footprint metric is the same one the tonoplast drape uses, only
// with a wider and softer kernel, because what shows is the halo JUST OUTSIDE each body - directly
// behind it the wall is hidden anyway. It is baked once per vertex while the shell is being pushed, so
// it costs nothing per frame; and unlike screen-space AO it does not care that this tissue is
// translucent and built in layers, which is exactly why screen-space AO was rejected.
function wallAO(bodies, nuc) {
  return (x, y, z) => {
    let s = 0;
    for (const b of bodies) {
      const [u, v] = footprint(b, x, y, z);
      s += exp(-((u / (b.hl * 1.12 + 0.3)) ** 2 + (v / (b.hw * 1.12 + 0.3)) ** 2) * 2.2);
    }
    if (nuc) { const [u, v] = footprint(nuc, x, y, z); s += 2.2 * exp(-((u / 3.9) ** 2 + (v / 4.5) ** 2) * 2.2); }   // one big body, not a thin plate
    return 1 / (1 + 0.62 * s);
  };
}
// where a point falls on a body, along its length and across it (µm); far away on the other side of the cell counts as far
function footprint(b, x, y, z) {
  const dx = x - b.pos.x, dy = y - b.pos.y, dz = z - b.pos.z;
  if (b.a0 !== undefined) return [angDiff(atan2(z - b.o.cz, x - b.o.cx), b.a0) * max(1, b.o.rad(b.a0) * b.k - 0.5), dy];     // a plate that follows the curve of the wall
  const n = abs(dx * b.N.x + dy * b.N.y + dz * b.N.z);
  return n > 3.5 ? [99, 99] : [dx * b.T.x + dy * b.T.y + dz * b.T.z, dx * b.U.x + dy * b.U.y + dz * b.U.z];
}

// ------------------------------------------------------------------ building
// What one focus is made of: its own group, meshes to pick, moving parts and labels
function newFocus(T) {
  const group = new THREE.Group();
  group.userData.picks = [];
  return { group, K: {}, hide: [], caps: [], movers: [], gas: null, gasAt: null, placeMover: null, moving: [], movingMesh: null, labels: [], focal: null, onPore: null, lid: null };
}
// Builds, in short steps, the detail of cell i of the block and returns it; the block keeps the one it has until install()
export function* focusOn(T, i) {
  const cell = T.cells[i], F = newFocus(T), rng = new Rng(1 + floor(cell.seed * 1e9));
  if (cell.kind === 'stoma') yield* openGuards(T, F, cell, rng);
  else yield* openMesophyll(T, F, cell, rng);
  F.focal.index = i; F.focal.kind = cell.kind;
  return F;
}

function* openMesophyll(T, F, cell, rng) {
  const zone = cell.zone, cut = T.cutY[zone], X = cellTools(F.K, cut);
  const body = X.mesher('chl', zone), lining = X.mesher('lining', zone);
  const nucMat = (T.shared['nuc' + zone] ||= T.mat(nucleusMaterial(), zone));
  const nucleusBody = (S, a, v) => {                                    // flattened against the wall
    const m = T.add(new THREE.SphereGeometry(1, 32, 22), nucMat, 'nucleus', F.group);
    m.position.copy(S.at(a, v, 1.95)); m.scale.set(2.48, 3.2, 1.5);
    m.quaternion.setFromRotationMatrix(_b.makeBasis(_T, _U, _w.copy(_N).negate()));
  };
  const nucBody = (S, a) => (a === null ? null : { pos: S.at(a, S.v1 - 1.2, 1.95).clone(), T: _T.clone(), U: _U.clone(), N: _N.clone() });
  // the plastids of a round cell are whole plates laid on its wall, ring after ring from the floor
  const plateMat = (T.shared['plate' + zone] ||= T.mat(cellMaterial('chl', T.uCut[zone], { roughness: 0.45 }), zone));
  const laid = [[], [], []];
  const rings = (S, nuc, r, focal) => {
    const out = [];
    if (!focal) laid[1].push(new THREE.Matrix4().compose(new V3(S.o.cx, S.yc - S.h + WALL + 0.24 + PLATE[1], S.o.cz), new Q4().setFromAxisAngle(UP, r.range(0, TAU)), new V3(1, 1, 1)));   // on the pole; in the cell in focus it is the one of the dive
    const free = (a, v) => nuc === null || v < S.v1 - 6 || abs(angDiff(a, nuc)) * S.girth(v) > 4.6;
    for (let v = 6.0, n = 0; v < S.v1 - 3.0; v += 4.2, n++) {
      const per = TAU * (S.girth(v) - 1.2), m = max(1, round(per / 5.6)), rot = r.range(0, TAU);
      for (let j = 0; j < m; j++) {
        const a = rot + (j + r.range(-0.09, 0.09)) / m * TAU, vv = v + r.range(-0.4, 0.4);
        if (!free(a, vv)) continue;
        const k = r.range(0.86, 1.0), pos = S.at(a, vv, WALL + 0.1 + PLATE[1]).clone(), quat = new Q4().setFromRotationMatrix(frameQ(true));
        out.push({ pos, quat, ax: PLATE.map(x => x * k), T: _T.clone(), U: _U.clone(), N: _N.clone(), hl: PLATE[0] * k, hw: PLATE[2] * k, in0: WALL + 0.1, th: PLATE[1] * 2 * k, a, v: vv });
        laid[floor(r.next() * 3)].push(new THREE.Matrix4().compose(pos, quat, new V3(k, k, k)));
      }
    }
    return out;
  };
  // the plastids of the wall of a column below the cut, tier after tier
  const tiers = (o, y0, skip, r) => {
    const list = [], nP = max(4, round((o.per - 3) / 5.6));
    for (let t = 1; t < 10; t++) {
      const y = cut - 0.4 - t * 4.7, rot = r.range(0, TAU);
      if (y < y0 + 2.6) break;
      for (let i = 0; i < nP; i++) {
        const c = { a0: rot + (i + r.range(-0.08, 0.08)) / nP * TAU, y0: y + r.range(-0.6, 0.6), hl: r.range(1.95, 2.3), hw: r.range(1.55, 1.85), T: 1.45 * r.range(0.85, 1.15), in0: 0.6, k: 1, seed: r.next() };
        if (!skip?.(c.a0, c.y0)) list.push(c);
      }
    }
    return list;
  };
  // the plates that bend with the wall, as bodies with a place
  const bent = (o, p) => { o.at(p.a0, p.in0 + p.T * 0.5, p.k, _q); return { pos: new V3(_q[0], p.y0, _q[1]), a0: p.a0, o, k: p.k, hl: p.hl, hw: p.hw, in0: p.in0, th: p.T, N: new V3(_q[2], 0, _q[3]), T: new V3(-_q[3], 0, _q[2]), ax: [p.hl, p.T / 2, p.hw], plate: p }; };
  // the wall and the plastids of an opened cell below the cut; returns its bodies
  const fill = (S, rows, plates, nuc, r, focal) => {
    const o = S.o, low = S.round ? rings(S, nuc, r, focal) : tiers(o, S.v0 - WALL - 0.2, X.nucSkip(o, nuc), r).map(p => bent(o, p));
    const bodies = [...plates.map(p => bent(o, p)), ...low];
    lining.aoFn = wallAO(bodies, nucBody(S, nuc));                      // the wall is shaded against the bodies
    shell(lining, o, rows(WALL), focal ? 48 : 32, r.next(), 1, true);
    lining.aoFn = null;
    for (const b of bodies) if (b.plate) plateBody(body, o, b.plate, focal ? 30 : 18, focal ? 8 : 5);
    if (nuc !== null) nucleusBody(S, nuc, S.v1 - 1.2);
    return bodies;
  };

  if (cell.kind === 'palisade') {
    // the cell in focus is a little larger than the others, which make room for it
    const f = cell.p, push = (p) => { if (p === f) return p; const dx = p.x - f.x, dz = p.z - f.z, d = hypot(dx, dz), k = 1.25 * exp(-((d / 22) ** 2)) / d; return { x: p.x + dx * k, z: p.z + dz * k }; };
    const L = T.columns.filter(c => hypot(c.p.x - f.x, c.p.z - f.z) < NEAR_PAL + 26).map(c => ({ c, q: push(c.p) }));
    for (const { c, q } of L) {
      if (hypot(c.p.x - f.x, c.p.z - f.z) > NEAR_PAL || !c.ranges) continue;
      yield;
      const me = c === cell, r = me ? rng : new Rng(1 + floor(c.seed * 1e9)), nP = max(3, round(c.o.per / CHL_NET[0]));
      const o = voronoiOutline(q.x, q.z, L.filter(n => n.q !== q && abs(n.q.x - q.x) < 19 && abs(n.q.z - q.z) < 19).map(n => n.q), 11, me ? 1 : c.shrink, 6.2);
      F.hide.push(...c.ranges);
      shell(X.mesher('outer', c.zone), o, columnRows(c.y0, c.y1, 0, 3, 2), 32, c.seed, nP, false, true);
      if (me) { cell.fo = o; continue; }
      if (c.zone !== 1) continue;                                       // still closed, under the epidermis
      const plates = X.openCell(o, 1, cut, 1, { seed: c.seed, detail: true, skip: X.nucSkip(o, c.nuc), rng: r });
      if (c.nuc !== null) X.nucCap(o, 1, c.nuc, 1.95, cut + 0.02, r.next());
      for (let i = 0; i < 3; i++) mover(F, o, c.y0, c.seed * 6 + i * TAU / 3);
      fill(column(o, c.y0, cut), (ins) => columnRows(c.y0, c.y1, ins, 3, 2, cut), plates, c.nuc, r, false);
    }
    F.movingMesh = T.inst(plastidGeometry(0.62), T.shared['plate-1'] ||= T.mat(cellMaterial('chl', T.uCut[1], { roughness: 0.45 })), F.moving.map(m => new THREE.Matrix4().compose(m.lie, m.lieQ, new V3(1, 1, 1))), 'chloroplast', F.group);
    yield;
  } else {
    for (const c of T.cells) {
      if (c.kind !== 'spongy' || hypot(c.x - cell.x, c.z - cell.z) > NEAR_SPO) continue;
      F.hide.push(...c.ranges);
      yield;
      shell(X.mesher('outer', zone), c.o, ovoidRows(c.yc, c.h, 0, 14), 36, c.seed, 0);
      if (c === cell) continue;
      const r = new Rng(1 + floor(c.seed * 1e9)), S = bowl(c.o, c.yc, c.h, cut), skip = (a) => c.nuc !== null && abs(angDiff(a, c.nuc)) * c.o.mean < 4.6;
      const plates = X.openCell(c.o, zone, cut, S.k, { seed: c.seed, detail: true, skip, rng: r });
      if (c.nuc !== null) X.nucCap(c.o, zone, c.nuc, 1.95, cut + 0.02, r.next(), S.k);
      fill(S, (ins) => ovoidRows(c.yc, c.h, ins, 22, cut), plates, c.nuc, r, false);
    }
  }
  yield* focalCell(T, F, cell, { X, fill, zone, cut, body, laid, rng });
  for (const [g, list] of laid.entries()) T.inst(plastidGeometry(0.17 + g * 0.31), plateMat, list, 'chloroplast', F.group);
  for (const [, mesh, cap] of mergedMeshes(T, F.K, F.group)) { if (cap) F.caps.push(mesh); yield; }
}
// the plastids on the floor of each cell move with the light (photorelocation): in the dark and in
// weak light they lie on the floor, a wall that faces the light; in strong light they slide to the
// foot of the side walls, parallel to the rays (avoidance: phototropin 2 and actin, Kong et al. 2013;
// Wada 2016). Each one keeps two poses, and setDay() blends between them.
function mover(F, o, y0, a) {
  const off = o.rad(a) * 0.42;
  const lie = new V3(o.cx + cos(a) * off, y0 + 1.2, o.cz + sin(a) * off), lieQ = new Q4().setFromAxisAngle(UP, -a - PI / 2);
  o.at(a, 1.15, 1, _q);
  const t = new V3(-_q[3], 0, _q[2]), n = new V3(_q[2], 0, _q[3]);
  F.moving.push({ lie, lieQ, wall: new V3(_q[0], y0 + 2.25, _q[1]), wallQ: new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, n, new V3().crossVectors(t, n))) });
}

// The cell in focus itself: everything below the cut as real bodies. The vacuole fills the middle
// and presses a thin layer of cytoplasm, with the organelles, against the wall.
function* focalCell(T, F, cell, { X, fill, zone, cut, body, laid, rng }) {
  const g = F.group, spongy = cell.kind === 'spongy', o = spongy ? cell.o : cell.fo;
  const S = spongy ? bowl(o, cell.yc, cell.h, cut) : column(o, cell.y0, cut);
  const y0 = spongy ? cell.yc - cell.h : cell.y0, rows = spongy ? (ins) => ovoidRows(cell.yc, cell.h, ins, 28, cut) : (ins) => columnRows(cell.y0, cell.y1, ins, 3, 4, cut);
  const { v0, v1 } = S, H = v1 - v0;
  const na = rng.range(0.2, 0.9), skip = spongy ? (a) => abs(angDiff(a, na)) * o.mean < 4.6 : X.nucSkip(o, na);              // where the nucleus is
  const plates = X.openCell(o, zone, cut, S.k, { seed: cell.seed, detail: true, skip, away: na, seg: 48, rng });
  const all = fill(S, rows, plates, na, rng, true);
  yield;
  // the plates on the wall, as frames (x along, y to the wall, z up the cell; y to the vacuole for those laid on a round wall)
  const chl = all.map((b) => ({ pos: b.pos, quat: b.quat || new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(b.T, b.N, new V3().crossVectors(b.T, b.N))), ax: b.ax }));
  // the chloroplast the zoom goes into lies flat on the floor of the cell, face up: seen from above,
  // like the rest of the zoom (on a side wall it would turn the view onto its side)
  const off = spongy ? 0 : 0.35;
  const floorP = new V3(o.cx - cos(na) * off, y0 + WALL + 0.24 + PLATE[1], o.cz - sin(na) * off), floorQ = new Q4().setFromAxisAngle(UP, na + PI / 2);
  const fm = T.add(plastidGeometry(0.371), T.shared['plate' + zone], 'chloroplast', g);
  fm.position.copy(floorP); fm.quaternion.copy(floorQ);
  chl.push({ pos: floorP.clone(), quat: floorQ, ax: PLATE.slice() });
  if (spongy) all.push({ pos: floorP, T: new V3(1, 0, 0).applyQuaternion(floorQ), U: new V3(0, 0, 1).applyQuaternion(floorQ), N: new V3(0, -1, 0), hl: PLATE[0], hw: PLATE[2], in0: WALL + 0.24, th: PLATE[1] * 2 });

  // thickness of the cytoplasm (wall -> tonoplast) over angle and height: the tonoplast drapes over
  // the plastids and the nucleus
  const GA = spongy ? 144 : 96, GY = 56, N0 = nucFrame(S, na);
  let drape = new Float32Array(GA * (GY + 1));
  for (let j = 0; j <= GY; j++) {
    if (j % 4 === 0) yield;
    for (let i = 0; i < GA; i++) {
      const P = S.at(i / GA * TAU, v0 + H * j / GY, 1.3);
      let d = 0.62;
      for (const b of all) {
        const [u, v] = footprint(b, P.x, P.y, P.z), q = 1 - Math.pow(hypot(u / (b.hl + 0.25), v / (b.hw + 0.25)), 2.4);
        if (q > 0) d = max(d, b.in0 + 0.16 + b.th * (0.34 + 0.66 * Math.pow(q, 0.6)));
      }
      const [u, v] = footprint(N0, P.x, P.y, P.z), q = 1 - (u / 3.0) ** 2 - (v / 3.7) ** 2;
      if (q > 0) d = max(d, 3.75 * Math.pow(q, 0.45));
      drape[j * GA + i] = d;
    }
  }
  for (let it = 0; it < 2; it++) {
    const c = drape; drape = c.slice();
    for (let j = 0; j <= GY; j++) for (let i = 0; i < GA; i++) { const at = (a, b) => c[min(GY, max(0, j + b)) * GA + (i + a + GA) % GA]; drape[j * GA + i] = max(c[j * GA + i], (at(1, 0) + at(-1, 0) + at(0, 1) + at(0, -1)) / 4); }
  }
  const depth = (a, v) => {                                             // bilinear
    let u = a / TAU * GA; u -= floor(u / GA) * GA;
    const w = min(GY - 1e-3, max(0, (v - v0) / H * GY)), i = floor(u) % GA, i1 = (i + 1) % GA, j = floor(w), s = u - floor(u), t = w - j;
    return (drape[j * GA + i] * (1 - s) + drape[j * GA + i1] * s) * (1 - t) + (drape[(j + 1) * GA + i] * (1 - s) + drape[(j + 1) * GA + i1] * s) * t;
  };
  const inner = (a, v, lift = 0, P = new V3()) => S.at(a, v, depth(a, v) + lift, P);      // on the tonoplast, or `lift` into the vacuole
  // ... as a surface, closed over the floor
  {
    const pos = [], idx = [], R = spongy ? 0 : 6, yf = v0 + 1.95;
    for (let j = -R; j <= GY; j++) for (let i = 0; i <= GA; i++) {
      const a = i / GA * TAU;
      if (spongy) { inner(a, v0 + H * j / GY, 0, _c); pos.push(_c.x, _c.y, _c.z); continue; }
      const y = j >= 0 ? max(yf, v0 + H * j / GY) : yf, k = j < 0 ? sin((j + R) / R * PI / 2) : 1;
      o.at(a, depth(a, y), 1, _p);
      pos.push(o.cx + (_p[0] - o.cx) * k, y, o.cz + (_p[1] - o.cz) * k);
    }
    for (let r = 0; r < GY + R; r++) for (let i = 0; i < GA; i++) { const a = r * (GA + 1) + i, b = a + 1, c = a + GA + 1; idx.push(a, b, c, b, c + 1, c); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    T.add(geo, T.shared['tono' + zone] ||= T.mat(membraneMaterial(0xbfdccb, 0.025, 0.24), zone), null, g).renderOrder = 3;
  }
  yield;
  // the cut face of the cytoplasm reaches the tonoplast, which shows as a bright edge
  const edge = (a) => depth(a, v1 - 0.1);
  const rim = (kind, y, in0, in1, seg) => {
    const M = X.mesher(kind, zone), i0 = M.n;
    for (const w of [0, 1]) for (let c = 0; c <= seg; c++) { const a = c / seg * TAU, P = S.at(a, v1, w ? in1(a) : in0(a)); M.v(P.x, y, P.z, 0, 1, 0, c / seg * o.per * S.k, w, cell.seed, 0); }
    M.grid(i0, 2, seg + 1);
  };
  rim('cyt', cut - 0.02, () => WALL, edge, 96);
  rim('wallcap', cut - 0.005, edge, (a) => edge(a) + 0.05, 96);
  const nk = sqrt(1 - (1.2 / 3.2) ** 2);
  X.nucCap(o, zone, na, 1.95, cut + 0.02, 0.31, S.k, 2.48 * nk, 1.5 * nk);

  // ---- organelles of the thin cytoplasm, on the vacuole side of the plastids
  const sph = new THREE.SphereGeometry(1, 20, 14), where = {}, many = spongy ? 1.9 : 1;                 // twice the wall, twice the organelles
  const std = (name, color, roughness, z = -1, extra = {}) => (T.shared[name + z] ||= T.mat(new THREE.MeshStandardMaterial({ color, roughness, ...extra }), z));
  const MITO = 0x85573a, PEROX = 0x8a8350;
  // some mitochondria and peroxisomes sit in the gaps between plastids and are opened by the cut
  const opened = [[], []];
  plates.forEach((p, i) => {
    const gap = (plates[(i + 1) % plates.length].a0 - p.a0 + TAU) % TAU, a = p.a0 + gap / 2, kind = i % 3 === 1 ? 1 : 0;
    if (skip(a, cut)) return;                                           // the nucleus is there
    const rr = kind ? 0.46 : 0.40, el = kind ? 1 : 1.35, P = S.at(a, v1, depth(a, v1) + (kind ? 0.22 : 0.16)), t = _T.clone();
    _N.y = 0; _N.normalize();
    opened[kind].push(new THREE.Matrix4().compose(new V3(P.x, cut - 0.1, P.z), new Q4().setFromRotationMatrix(_b.makeBasis(t, UP, _w.crossVectors(t, UP))), new V3(rr * el, rr * 1.2, rr)));
    ellipseCap(X.mesher('orgcap', zone), P.x, cut + 0.03, P.z, t.x * rr * el, t.z * rr * el, _N.x * rr, _N.z * rr, rng.next(), kind + 1, 32);
    (where[kind] ||= []).push({ a, p: new V3(P.x, cut, P.z) });
  });
  T.inst(sph, std('mito', MITO, 0.5, zone), opened[0], 'mitochondrion', g);
  T.inst(sph, std('perox', PEROX, 0.5, zone), opened[1], 'peroxisome', g);
  // the others drift along the wall (cytoplasmic streaming, ~1 µm/s). anywhere: a place of the wall, as likely everywhere
  const lo = spongy ? 3.2 : v0 + 2.6, anywhere = (a, b) => { let v; do v = rng.range(a, b); while (rng.next() > S.girth(v) / S.o.mean); return v; };
  const drift = (geo, mat, type, n, size, lift) => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const m = { a: rng.range(0, TAU), v: anywhere(lo, v1 - 1.6), sp: rng.range(0.5, 1.5) * (rng.next() < 0.5 ? -1 : 1), ph: rng.range(0, TAU), s: size(), lift };
      if (abs(angDiff(m.a, na)) * o.mean > 3.6 || m.v < v1 - 5.5) L.push(m);
    }
    F.movers.push({ L, mesh: T.inst(geo, mat, L.map(() => _m), type, g) });
  };
  drift(sph, std('mito', MITO, 0.5), 'mitochondrion', round(30 * many), () => new V3(rng.range(0.42, 0.75), 0.33, 0.33), 0.05);
  drift(sph, std('perox', PEROX, 0.5), 'peroxisome', round(9 * many), () => new V3(0.42, 0.42, 0.42), 0.1);
  drift(golgiGeometry(), std('golgi', 0xc47f8c, 0.5, -1, { side: THREE.DoubleSide }), 'golgi', round(7 * many), () => new V3(1, 1, 1), 0.12);
  F.placeMover = (m, time) => {
    const s = m.sp * time * 0.5;                                        // back and forth over a few µm
    const a = m.a + (2.2 / max(3, S.girth(m.v))) * sin(s * 0.45 + m.ph), v = min(v1 - 1.2, max(lo - 0.2, m.v + 1.3 * sin(s * 0.31 + 2 * m.ph)));
    inner(a, v, m.lift, _c);
    _b.makeBasis(_T, _w.copy(_N).negate(), _P.crossVectors(_T, _w));
    _r.setFromRotationMatrix(_b).multiply(_r2.setFromAxisAngle(UP, m.ph + s * 0.2));
    return _m.compose(_c, _r, m.s);
  };
  yield;
  T.add(tubeMesh(spongy ? netRound(S, inner, rng) : netColumn(S, inner, rng), 0.034), std('er', 0xb3a488, 0.6, zone), 'er', g);
  // strands of cytoplasm across the vacuole, from the nucleus to the wall, and dark droplets of
  // phenolic compounds held against the tonoplast
  {
    const lines = [[2.35, v1 - 4.6], [-2.2, v1 - 8.5]].map(([da, v]) => {
      const A = S.at(na, v1 - 3.2, 3.2, new V3()), B = inner(na + da, v, -0.2), va = v1 - 3.2, L = [];
      for (let k = 0; k <= 20; k++) {                                   // bent around the middle of the cell, close to the wall
        const t = k / 20, a = na + da * t, vv = va + (v - va) * t - 0.5 * sin(PI * t);
        L.push(!k ? A : k === 20 ? B : S.at(a, vv, depth(a, vv) * (0.9 + 0.1 * t) + 0.75 * sin(PI * t), new V3()));
      }
      return L;
    });
    T.add(tubeMesh(lines, 0.07, 8), std('strand', 0x8d9a5c, 0.5, zone), 'cytoplasm', g);
    const dr = [];
    for (let i = 0; i < 16 * many; i++) { const a = rng.range(0, TAU), v = anywhere(lo + 0.4, v1 - 1), r = rng.range(0.10, 0.30); dr.push(new THREE.Matrix4().compose(inner(a, v, r * 0.9), new Q4(), new V3(r, r, r))); }
    T.inst(sph, std('phenol', 0x3a3020, 0.3, zone), dr, 'vacuole', g);
  }
  // CO2 coming in from the air spaces and O2 leaving (drawn far larger than the molecules)
  {
    const n = 46, col = new Float32Array(n * 3), L = [], out = spongy ? -2.2 : -0.75;
    for (let i = 0; i < n; i++) {
      const c = plates[floor(rng.next() * plates.length)], o2 = i % 2;
      let a = c.a0, best = 0;                                           // the corners of the outline face the air
      for (let k = -6; k <= 6; k++) { const aa = c.a0 + k * 0.09; if (o.rad(aa) > best) { best = o.rad(aa); a = aa; } }
      L.push({ a, b: c.a0 + rng.range(-0.25, 0.25) * 5 / o.mean, ph: rng.next(), o2, sp: rng.range(0.10, 0.17), j: rng.range(-0.25, 0.25) });
      col.set(o2 ? [0.35, 0.62, 1.0] : [1.0, 0.86, 0.55], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (!T.shared.gas) {
      const pm = T.shared.gas = T.mat(new THREE.PointsMaterial({ size: 0.7, vertexColors: true, transparent: true, depthWrite: false }));
      pm.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat rd = length(gl_PointCoord - 0.5) * 2.0; if (rd > 1.0) discard; diffuseColor.rgb *= 1.05 - 0.5 * rd * rd; diffuseColor.a *= 1.0 - smoothstep(0.8, 1.0, rd);'); };
    }
    const points = new THREE.Points(geo, T.shared.gas); points.frustumCulled = false; points.renderOrder = 5;
    g.add(points);
    F.gas = { L, points };
    F.gasAt = (p, time, P) => {
      const t = (p.ph + time * p.sp) % 1, e = t * t * (3 - 2 * t), u = !!p.o2 !== T.night ? 1 - e : e, w = 0.06 * sin(time * 2 + p.ph * 40);   // u: 0 outside, 1 in the plastid; by night only respiration is left: O2 in, CO2 out
      S.at(p.a + angDiff(p.b, p.a) * u, v1, out + u * (1.2 - out), P);
      return P.set(P.x + w + p.j * (1 - u), cut + 0.12, P.z + w - p.j * (1 - u));
    };
  }
  // labels around the cell; a wide cell is seen whole from further away
  const far = spongy ? 0.25 : 0, rg = (a, b) => ({ minL: a + (a > -4.9 ? far * 0.5 : 0), maxL: b + far });
  const P = (a, ins) => { const q = S.at(a, v1, ins, new V3()); q.y = cut; return q; };
  // each near the direction (from the nucleus) given, so that they do not pile up
  const near = (L, da) => L.slice().sort((p, q) => abs(angDiff(p.a ?? p.a0, na + da)) - abs(angDiff(q.a ?? q.a0, na + da)))[0];
  const c1 = near(plates, 0.9);
  let airA = na + PI, best = 0;
  for (let k = -12; k <= 12; k++) { const a = na + PI + k * 0.06; if (o.rad(a) > best) { best = o.rad(a); airA = a; } }
  const mid = spongy ? 0.42 * o.mean : 1.6;
  F.labels = [
    { text: 'Parede celular', pos: P(na - 1.15, 0), ...rg(-4.85, -4.12) },
    { text: 'Núcleo', pos: P(na, 2), ...rg(-4.85, -4.1) },
    { text: 'Cloroplasto, em corte', pos: P(c1.a0, 1), ...rg(-4.85, -4.1) },
    { text: 'Vacúolo', pos: new V3(o.cx - cos(na) * mid, cut - 1, o.cz - sin(na) * mid), ...rg(-4.6, -4.15) },
    { text: 'Espaço de ar: entra CO₂, sai O₂', night: 'Espaço de ar: entra O₂, sai CO₂', pos: P(airA, spongy ? -2.6 : -1.0), ...rg(-4.7, -4.2) },
    { text: 'O zoom entra neste cloroplasto', pos: floorP.clone().add(new V3(0, 0.8, 0)), minL: -5.1, maxL: -4.6 + far * 0.6, cls: 'lbl focal' },
  ];
  if (where[0]) F.labels.push({ text: 'Mitocôndria', pos: near(where[0], 2.3).p, minL: -4.95, maxL: -4.3 });
  if (where[1]) F.labels.push({ text: 'Peroxissomo', pos: near(where[1], -2.2).p, minL: -4.95, maxL: -4.3 });
  const top = new V3(o.cx, cut, o.cz);
  F.labels.unshift({ text: 'Célula em foco', pos: top.clone().add(new V3(0, 0, spongy ? o.rad(PI / 2) * S.k + 1.5 : 6.6)), minL: -4.15 + far, maxL: -3.3, cls: 'lbl focal' });
  F.focal = { top, chl, dive: chl.length - 1, perCell: spongy ? spongyChl(o, cell.h) : palisadeChl(o, cell.y1 - cell.y0), size: spongy ? [round(o.mean * 2.04), round(cell.h * 2)] : [round(o.mean * 2), round(cell.y1 - cell.y0)] };
}
const nucFrame = (S, a) => ({ pos: S.at(a, S.v1 - 1.2, 1.95).clone(), T: _T.clone(), U: _U.clone(), N: _N.clone() });

// endoplasmic reticulum: a polygonal net of thin tubules over the plastids. On a column the net is rolled around it ...
function netColumn({ v0, v1 }, inner, rng) {
  const lines = [], nodes = [], H = v1 - v0, cols = 20, rows = round(H / 1.7);
  for (let j = 0; j <= rows; j++) for (let i = 0; i < cols; i++) nodes.push({ a: (i + (j % 2) * 0.5 + rng.range(-0.3, 0.3)) / cols * TAU, y: min(v1 - 0.1, v0 + 2.4 + (H - 2.7) * (j + rng.range(-0.3, 0.3)) / rows) });
  const node = (i, j) => nodes[j * cols + (i + cols) % cols];
  const link = (A, B) => {
    if (rng.next() < 0.22) return;
    const L = [], bow = rng.range(-0.28, 0.28), da = angDiff(B.a, A.a), dy = B.y - A.y;
    for (let k = 0; k <= 9; k++) { const t = k / 9, w = bow * sin(PI * t), a = A.a + da * t - dy * w / 4.5, y = min(v1 - 0.08, A.y + dy * t + da * 4.5 * w); L.push(inner(a, y, -0.02)); }
    lines.push(L);
  };
  for (let j = 0; j <= rows; j++) for (let i = 0; i < cols; i++) {
    const s = j % 2;
    if ((i + j) % 2) link(node(i, j), node(i + 1, j));
    if (j < rows) { link(node(i, j), node(i + s, j + 1)); if ((i + j) % 3 === 0) link(node(i, j), node(i + s - 1, j + 1)); }
  }
  return lines;
}
// ... and on a round floor it lies spread from the pole
function netRound({ v1 }, inner, rng) {
  const lines = [], at = new Map(), D = 1.9, n = Math.ceil(v1 / D) + 1;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const x = (i + (j & 1) * 0.5 + rng.range(-0.28, 0.28)) * D, z = (j * 0.866 + rng.range(-0.28, 0.28)) * D;
    if (hypot(x, z) < v1 - 0.1) at.set(i + ',' + j, [x, z]);
  }
  const link = (A, B) => {
    if (!A || !B || rng.next() < 0.3) return;
    const L = [], bow = rng.range(-0.28, 0.28), dx = B[0] - A[0], dz = B[1] - A[1];
    for (let k = 0; k <= 9; k++) { const t = k / 9, w = bow * sin(PI * t), x = A[0] + dx * t - dz * w, z = A[1] + dz * t + dx * w; L.push(inner(atan2(z, x), min(v1 - 0.08, hypot(x, z)), -0.02)); }
    lines.push(L);
  };
  for (const [k, A] of at) {
    const [i, j] = k.split(',').map(Number), s = j & 1;
    if ((i + j) & 1) link(A, at.get((i + 1) + ',' + j));
    link(A, at.get((i + s) + ',' + (j + 1)));
    if ((i + j) % 3 === 0) link(A, at.get((i + s - 1) + ',' + (j + 1)));
  }
  return lines;
}

// ------------------------------------------------------------------ the guard cells
// The two guard cells of a stoma, cut at half height. Their shape is the one of guardPair() (cellgeo.js) and moves with the
// aperture of the pore, so what is inside is built again when the pore moves. The lid is the closed pair, cut away from the
// top as the view comes in.
// Per guard cell, an estimate: a review gives 10-15 (Santelia & Lawson 2016), but diploid watermelon has 5-7 (Jaskani et al. 2005)
// and the one count in lemon is lower still, ~3.6 per stoma, and doubtful (Bhuvaneswari et al. 2020; README).
const GUARD_CHL = 6;
function* openGuards(T, F, cell, rng) {
  const s = cell.s, cr = cos(cell.rot), sr = sin(cell.rot), yc = s.y + 0.3, seeds = cell.seeds, zone = 3;
  F.hide.push(...cell.ranges);
  const things = [1, -1].map(() => {                                    // where each organelle is: t along the cell, al around the section
    const L = [];
    for (let i = 0; i < GUARD_CHL; i++) { let t = (i + 0.5) / GUARD_CHL; t = t < 0.5 ? 0.07 + t * 0.70 : 0.58 + (t - 0.5) * 0.70; L.push({ t: (t + rng.range(-0.012, 0.012)) * PI, al: -PI / 2 + (i % 2 ? 1 : -1) * rng.range(0.55, 1.05), k: rng.range(0.85, 1.1), seed: rng.next() }); }
    const M = Array.from({ length: 9 }, () => ({ t: rng.range(0.08, 0.92) * PI, al: -PI / 2 + rng.range(-1.1, 1.1), k: rng.range(0.8, 1.15) }));
    return { L, M };
  });
  // the pore side (u = -1) has the thicker wall
  const insOf = (u) => 0.35 + 0.4 * max(0, -u);
  const build = (open) => {
    const K = {}, X = cellTools(K, yc), nuclei = [], mito = [];
    [1, -1].forEach((side, q) => {
      // a point of the cell: t along it, (u, v) across and up in units of its radius less ins
      const at = (t, u, v, ins, P = new V3()) => {
        const r = 2.5 + 0.55 * sin(t) - ins; let nx = cos(t) * 3.75, nz = side * sin(t) * 7.2; const l = hypot(nx, nz) || 1; nx /= l; nz /= l;
        const x = cos(t) * 7.2 + nx * u * r, z = side * sin(t) * (3.12 + 1.75 * open) + nz * u * r;
        return P.set(s.x + x * cr - z * sr, s.y + v * r * 0.95, s.z + x * sr + z * cr);
      };
      const basis = (t, al) => {                                        // along the cell, away from its middle, and across both
        const A = at(t - 0.02, 0, 0, 0), B = at(t + 0.02, 0, 0, 0), X1 = B.sub(A).normalize(), Y1 = at(t, cos(al), sin(al), 0).sub(at(t, 0, 0, 0)).normalize();
        Y1.addScaledVector(X1, -Y1.dot(X1)).normalize();
        return [X1, Y1, new V3().crossVectors(X1, Y1)];
      };
      const n = 36, lin = X.mesher('lining', zone), i0 = lin.n, m = 16, top = (r) => asin((yc - s.y) / (r * 0.95));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {       // the wall from inside, below the cut
        const t = PI * i / n, a1 = top(2.5 + 0.55 * sin(t) - 0.4), al = PI - a1 + (PI + 2 * a1) * j / m, u = cos(al), v = sin(al), P = at(t, u, v, insOf(u)), C = at(t, 0, 0, 0).sub(P).normalize();
        lin.v(P.x, P.y, P.z, C.x, C.y, C.z, 0, 0, seeds[q], 1);
      }
      lin.grid(i0, n + 1, m + 1, side < 0);
      // cut faces: the wall along both sides and between the two cells, and the cytoplasm inside it
      const strip = (kind, y, d0, d1) => { for (const u of [1, -1]) { const M = X.mesher(kind, zone), a = M.n; for (const w of [0, 1]) for (let i = 0; i <= n; i++) { const t = PI * i / n, P = at(t, u, 0, w ? d1(u) : d0(u)); M.v(P.x, y, P.z, 0, 1, 0, i / n * 18, w, seeds[q], 0); } M.grid(a, 2, n + 1, u * side < 0); } };
      strip('wallcap', yc, () => 0, insOf); strip('cyt', yc - 0.02, insOf, (u) => insOf(u) + 0.42);
      if (side > 0) for (const end of [0, PI]) { const M = X.mesher('wallcap', zone), a = M.n; for (const e of [-0.02, 0.02]) for (let i = 0; i <= 8; i++) { const P = at(end, i / 4 - 1, 0, 0), D = basis(PI / 2, 0)[1]; M.v(P.x + D.x * e * 10, yc + 0.01, P.z + D.z * e * 10, 0, 1, 0, i / 8 * 5, e > 0 ? 1 : 0, seeds[q], 0); } M.grid(a, 2, 9, end > 0); }
      for (const c of things[q].L) { const [A, B, C] = basis(c.t, c.al), P = at(c.t, cos(c.al), sin(c.al), 1.05); blob(X.mesher('chl', zone), P, A, B, C, 1.2 * c.k, 0.5, 0.85 * c.k, c.seed); }
      for (const c of things[q].M) { const [A, B] = basis(c.t, c.al), P = at(c.t, cos(c.al), sin(c.al), 1.7); mito.push(new THREE.Matrix4().compose(P, new Q4().setFromRotationMatrix(_b.makeBasis(A, B, _w.crossVectors(A, B))), new V3(0.42 * c.k, 0.22, 0.22))); }
      const [A] = basis(PI / 2, 0), P = at(PI / 2, 0, -0.18, 0);
      nuclei.push({ pos: P, quat: new Q4().setFromRotationMatrix(_b.makeBasis(A, UP, _w.crossVectors(A, UP))) });
      const h = yc - P.y, k = sqrt(1 - (h / 1.75) ** 2), Bx = -A.z, Bz = A.x;
      ellipseCap(X.mesher('orgcap', zone), P.x, yc + 0.02, P.z, A.x * 2.1 * k, A.z * 2.1 * k, Bx * 1.45 * k, Bz * 1.45 * k, seeds[q], 0, 40);
    });
    return { K, nuclei, mito, open };
  };
  const now = build(T.day.open);
  yield;
  const meshes = {}, plane = new THREE.Plane(new V3(0, -1, 0), 1e4);
  for (const [key, mesh, cap] of mergedMeshes(T, now.K, F.group, (m) => (m.kind === 'chl' ? 'guardPlastid' : m.kind === 'orgcap' ? 'nucleus' : m.kind === 'cyt' || m.kind === 'lining' ? 'guard' : null))) { meshes[key] = mesh; if (cap) F.caps.push(mesh); }
  // the nucleus would stick out of the cut: it is clipped there, and its cut face covers the hole
  const nucMat = (T.shared.nucGuard ||= T.mat(nucleusMaterial()));
  nucMat.clippingPlanes = [new THREE.Plane(new V3(0, -1, 0), yc)];
  const nuc = now.nuclei.map(() => { const m = T.add(new THREE.SphereGeometry(1, 28, 20), nucMat, 'nucleus', F.group); m.scale.set(2.1, 1.75, 1.45); return m; });
  const mitoM = T.inst(new THREE.SphereGeometry(1, 14, 10), T.shared['mito-1'] ||= T.mat(new THREE.MeshStandardMaterial({ color: 0x85573a, roughness: 0.5 })), now.mito, 'mitochondrion', F.group);
  const place = (b) => { nuc.forEach((m, i) => { m.position.copy(b.nuclei[i].pos); m.quaternion.copy(b.nuclei[i].quat); }); b.mito.forEach((x, i) => mitoM.setMatrixAt(i, x)); mitoM.instanceMatrix.needsUpdate = true; };
  place(now);
  F.onPore = (open) => {
    if (abs(open - F.pore) < 0.01) return;
    F.pore = open;
    const b = build(open);
    for (const k in b.K) { const a = meshes[k].geometry.attributes, M = b.K[k]; a.position.array.set(M.P.subarray(0, M.n * 3)); a.normal.array.set(M.N.subarray(0, M.n * 3)); a.position.needsUpdate = a.normal.needsUpdate = true; }
    place(b);
  };
  F.pore = now.open;
  // the closed pair above
  const gm = new Mesher(), D = [];
  guardPair(gm, s, cell.rot, seeds, D);
  const geo = gm.geometry(); geo.setAttribute('aO', new THREE.Float32BufferAttribute(D, 3));
  const lidMat = (T.shared.lid ||= T.mat(cellMaterial('guard', { value: T.BOT + 14 }, { roughness: 0.5 })));
  lidMat.clippingPlanes = [plane];
  const lid = T.add(geo, lidMat, 'guard', F.group);
  // k: 0 closed, 1 open
  F.lid = (k) => { plane.constant = T.BOT + 9.6 + (yc - T.BOT - 9.6) * k; lid.visible = k < 0.995; for (const m of F.caps) m.visible = k > 0.995 && T.peel > 0.995; };
  const at = (x, z) => new V3(s.x + x * cr - z * sr, yc, s.z + x * sr + z * cr), R = { minL: -4.9, maxL: -4.3 };
  F.labels = [
    { text: 'Estômato em foco', pos: at(0, 0).add(new V3(0, 3, 13)), minL: -4.15, maxL: -3.3, cls: 'lbl focal' },
    { text: 'Célula-guarda', pos: at(5.4, 5.2), ...R }, { text: 'Núcleo', pos: at(0, -4.8), ...R },
    { text: 'Cloroplastos da célula-guarda', pos: at(-5.2, 5.0), ...R }, { text: 'Poro (ostíolo)', pos: at(0, 0), ...R },
  ];
  F.focal = { top: new V3(s.x, yc, s.z), chl: [], dive: -1, perCell: GUARD_CHL, size: [20, 6] };
}
// an ellipsoid with axes X, Y, Z, into a merged mesh of the plastids
function blob(M, P, X, Y, Z, rx, ry, rz, seed, nu = 16, nv = 10) {
  const i0 = M.n;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const b = PI * j / nv, a = i / nu * TAU, x = sin(b) * cos(a), y = cos(b), z = sin(b) * sin(a);
    _U.set(0, 0, 0).addScaledVector(X, x / rx).addScaledVector(Y, y / ry).addScaledVector(Z, z / rz).normalize();
    M.v(P.x + X.x * x * rx + Y.x * y * ry + Z.x * z * rz, P.y + X.y * x * rx + Y.y * y * ry + Z.y * z * rz, P.z + X.z * x * rx + Y.z * y * ry + Z.z * z * rz, _U.x, _U.y, _U.z, x * rx, z * rz, seed, 1);
  }
  M.grid(i0, nv + 1, nu + 1, true);
}
