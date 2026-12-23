// A secondary vein opened from above (µm, frame of the tissue block: x along the vein, towards the margin).
// The bundle is cut lengthwise at two depths side by side: for z < 0 through the xylem, which lies on the
// adaxial side, and for z > 0 deeper, through the phloem. Cells are whole elongated bodies opened by the
// cut. Arrangement: collateral bundle with a parenchyma sheath; the widths of the vessels are
// interpolated from the petiole of the Rangpur lime, those of the sieve tubes estimated (README, "Precisão").
import * as THREE from 'three';
import { Rng } from './rng.js';
import { leafModel, world, midribHalf, halfWidth } from './leafmodel.js';
import { cellMaterial, veiled } from './cellshaders.js';
import { tubes as tubeMesh } from './cellgeo.js';

const V3 = THREE.Vector3;
const { abs, min, max, sqrt, PI, sin, cos, hypot, floor } = Math;

// where the vein is opened: a straight stretch of a secondary vein, with no oil gland over it
let site = null;
export function veinSite() {
  if (site) return site;
  const M = leafModel();
  let best = -Infinity;
  for (const v of M.veins) {
    if (v.order !== 1) continue;
    for (let i = 2; i < v.pts.length - 2; i++) {
      const [x, y] = v.pts[i], r = v.r0 + (v.r1 - v.r0) * i / (v.pts.length - 1);
      if (x < 24 || x > 56 || abs(y) < midribHalf(x) + 0.6 || abs(y) > halfWidth(x) - 3) continue;
      const a = v.pts[i - 1], b = v.pts[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const near = M.glandIndex.inBox(x - 0.4, y - 0.4, x + 0.4, y + 0.4).reduce((m, g) => min(m, hypot(g.x - x, g.y - y) - g.r), 1);
      const score = r * 20 + min(near, 0.2) * 6 - hypot(x - 37.6, y - 9.2) * 0.03;
      if (score <= best) continue;
      best = score;
      const p = world(x, y), q = world(x + d[0] * 0.1, y + d[1] * 0.1);
      site = { x, y, r, dir: d, ax: new V3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize() };
    }
  }
  return site;
}

// ------------------------------------------------------------------ opened elongated cells
class Cells {
  constructor() { this.P = []; this.C = []; this.I = []; }
  row(pts, y, col) { const i = this.P.length / 3; for (const p of pts) { this.P.push(p[0], y, p[1]); this.C.push(...col); } return i; }
  band(a, b, n) { for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.I.push(a + i, a + j, b + i, a + j, b + j, b + i); } }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    g.setIndex(this.I); g.computeVertexNormals();
    return g;
  }
}
// rounded rectangle, moved inward by ins; square: its sharp-cornered version with matching points
function outline([x0, x1, z0, z1], ins, rc, square) {
  const X0 = x0 + ins, X1 = x1 - ins, Z0 = z0 + ins, Z1 = z1 - ins, r = max(0.01, min(rc, (Z1 - Z0) / 2, (X1 - X0) / 2)), out = [];
  for (const [cx, cz, q] of [[X1 - r, Z1 - r, 0], [X0 + r, Z1 - r, 1], [X0 + r, Z0 + r, 2], [X1 - r, Z0 + r, 3]]) for (let i = 0; i <= 5; i++) {
    const a = (q + i / 5) * PI / 2, c = cos(a), s = sin(a), k = square ? r / max(abs(c), abs(s)) : r;
    out.push([cx + c * k, cz + s * k]);
  }
  return out;
}
// box: [x0, x1, z0, z1] at the cut height y; depth of the lumen; wall and cytoplasm thickness; colours
function openCell(B, box, y, { depth, wall, cyt = 0, rc = 3, cw, cc = cw, ci }) {
  const n = 24, w = (box[3] - box[2]) / 2 - wall - cyt, dim = (c, k) => c.map(v => v * k);
  B.band(B.row(outline(box, 0, rc, true), y, cw), B.row(outline(box, wall, rc, false), y, cw), n);
  if (cyt) B.band(B.row(outline(box, wall, rc, false), y - 0.02, cc), B.row(outline(box, wall + cyt, rc, false), y - 0.02, cc), n);
  let last = -1;
  for (let j = 0; j <= 6; j++) {
    const f = j / 6 * PI / 2, r = B.row(outline(box, wall + cyt + w * (1 - cos(f)) * 0.985, rc, false), y - 0.02 - depth * sin(f), dim(ci, 1 - 0.5 * sin(f) ** 2 * min(1, depth / 5)));
    if (last >= 0) B.band(last, r, n);
    last = r;
  }
}

const LIGNIN = [0.62, 0.55, 0.30], WALL = [0.46, 0.50, 0.34], LUMEN_X = [0.27, 0.29, 0.23];
const PALE = [0.44, 0.52, 0.30], CYT = [0.25, 0.33, 0.12], DENSE = [0.30, 0.27, 0.13], SIEVE = [0.40, 0.38, 0.25], NACRE = [0.70, 0.70, 0.58];

// Fills the block's scene (S: TissueScene). R: radius of the bundle; yc: height of its axis;
// yX, yP: heights of the two cuts; x0, x1: stretch that is drawn.
export function* buildVein(S, { R, yc, yX, yP, x0, x1, rng }) {
  const half = (y) => sqrt(R * R - (y - yc) ** 2), hX = half(yX), hP = half(yP);
  // ---- files of cells across the bundle, from the mesophyll to the step in the middle: [kind, width]
  const fit = (list, w, place) => { const s = list.reduce((a, q) => a + q[1], 0); let z = 0; return list.map(([k, v]) => { const a = z * w / s; z += v; return place(k, a, z * w / s); }); };
  const xyl = fit([['S', 10], ['P', 5], ['V', 8], ['P', 3.6], ['V', 12], ['T', 4.6], ['V', 14.5], ['P', 4], ['V', 10], ['P', 3.5], ['T', 4]], hX, (k, a, b) => ({ k, z0: a - hX, z1: b - hX }));
  const phl = fit([['S', 10.5], ['P', 6], ['C', 2.8], ['E', 5.2], ['P', 5.2], ['E', 6], ['C', 3], ['P', 4.6], ['C', 2.6], ['E', 5.4], ['P', 4.4], ['K', 2.6], ['K', 2.6]], hP, (k, a, b) => ({ k, z0: hP - b, z1: hP - a }));
  const B = { sheath: new Cells(), xylem: new Cells(), parenchyma: new Cells(), sieve: new Cells(), companion: new Cells() };
  // greening: the companion cells that die are kept apart (healthy, and collapsed with a swollen wall), with
  // their organelles; callose and bacteria. A generator of its own, so that the healthy vein does not change
  const sick = new Rng(4099), dying = new Cells(), dead = new Cells(), nucleiD = [], mitoD = [], callose = [], bacteria = [];
  const plast = [], nuclei = [], mito = [], pits = [], coils = [], pores = [], vessels = [], sieves = [];
  const at = (p, s, ry = 0) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), ry), s);
  // plastids against the wall of a living cell
  const plastids = (box, y, n, wall) => {
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, w = (box[3] - box[2]) / 2; plast.push(at(new V3(rng.range(box[0] + 3, box[1] - 3), y - rng.range(0.2, 1.4), (box[2] + box[3]) / 2 + s * (w - wall - 0.75)), new V3(rng.range(1.5, 2.2), 1.0, 0.6))); }
  };
  const file = (q, l0, l1, f) => { let x = x0 - rng.range(0, l1); while (x < x1) { const l = rng.range(l0, l1); f([x, x + l, q.z0, q.z1]); x += l; } };
  // round forms up to ~1 µm and long thin ones, which can pass a plate
  const bacterium = (x, y, w, zc) => {
    const r = sick.range(0.2, 0.48), long = sick.next() < 0.4;
    bacteria.push(at(new V3(x, y - sick.range(0.15, w * 0.55), zc + sick.range(-1, 1) * (w - 1.3)), long ? new V3(sick.range(0.8, 1.6), 0.17, 0.17) : new V3(r, r, r), sick.range(-0.6, 0.6)));
  };
  const draw = {
    S: (q, y, w, zc) => file(q, 24, 34, (b) => {                                 // bundle sheath
      openCell(B.sheath, b, y, { depth: 5, wall: 0.45, cyt: 0.7, rc: 3.2, cw: WALL, cc: CYT, ci: PALE });
      plastids(b, y, 9, 0.6);
      if (rng.next() < 0.5) nuclei.push(at(new V3(rng.range(b[0] + 6, b[1] - 6), y - 0.6, zc + w * 0.45), new V3(2.6, 1.2, 1.5)));
    }),
    P: (q, y, w, zc) => file(q, 30, 52, (b) => {                                 // vascular parenchyma
      openCell(B.parenchyma, b, y, { depth: w * 1.2, wall: 0.4, cyt: 0.4, rc: 1.6, cw: WALL, cc: CYT, ci: [0.40, 0.46, 0.27] });
      plastids(b, y, 3, 0.4);
      if (rng.next() < 0.6) nuclei.push(at(new V3((b[0] + b[1]) / 2 + rng.range(-6, 6), y - 0.4, zc), new V3(2.2, 0.9, min(1.1, w * 0.55))));
    }),
    K: (q, y) => file(q, 45, 70, (b) => openCell(B.parenchyma, b, y, { depth: 1.0, wall: 0.22, cyt: 0.2, rc: 0.8, cw: WALL, cc: CYT, ci: [0.36, 0.42, 0.22] })),   // cambium
    T: (q, y, w, zc) => file(q, 60, 95, (b) => {                                 // tracheids: narrow, pitted
      openCell(B.xylem, b, y, { depth: w, wall: 0.7, rc: 1.8, cw: LIGNIN, ci: LUMEN_X });
      for (let x = b[0] + 4; x < b[1] - 4; x += 2.6) for (const s of [-1, 1]) pits.push(at(new V3(x + rng.range(-0.3, 0.3), y - w * 0.62, zc + s * (w - 0.7) * 0.72), new V3(0.75, 0.45, 0.35)));
    }),
    V: (q, y, w, zc) => {
      // a vessel: a continuous pipe of dead cells, open from one to the next through the rim of the
      // dissolved end wall; the lignin makes rings or helices (first vessels) or a pitted wall
      const type = vessels.length % 4, ew = 0.85, a = w - ew;
      openCell(B.xylem, [x0 - 4, x1 + 10, q.z0, q.z1], y, { depth: a, wall: ew, rc: 2, cw: LIGNIN, ci: LUMEN_X });
      const arc = (x, lean, r) => Array.from({ length: 11 }, (_, i) => { const f = i / 10 * PI; return new V3(x + lean * (i / 10 - 0.5), y - 0.02 - sin(f) * a * r, zc - cos(f) * a * r); });
      if (type === 1) for (let x = x0 + 2; x < x1 + 8; x += 2.5) for (const s of [-1, 1]) for (const g of [0.3, 0.65, 0.9]) pits.push(at(new V3(x + rng.range(-0.2, 0.2) + g, y - a * sqrt(1 - g * g) * 0.97, zc + s * a * g * 0.97), new V3(0.85, 0.5, 0.42)));
      else for (let x = x0; x < x1 + 8; x += type === 2 ? 3.6 : 2.5) coils.push(arc(x + (type === 2 ? rng.range(-0.3, 0.3) : 0), type === 2 ? 0 : 1.25, 0.955));
      for (let x = x0 + rng.range(40, 90); x < x1; x += rng.range(95, 140)) for (const d of [-0.35, 0, 0.35]) coils.push(arc(x + d, 0, 0.90));
      vessels.push({ z: zc, a, y });
    },
    E: (q, y, w, zc) => {
      // a sieve tube: living cells without nucleus or vacuole, joined by plates full of pores
      openCell(B.sieve, [x0 - 4, x1 + 10, q.z0, q.z1], y, { depth: w * 0.95, wall: 0.55, cyt: 0.14, rc: 1.4, cw: NACRE, cc: [0.36, 0.40, 0.22], ci: SIEVE });
      const tube = { z: zc, a: w - 0.7, y, plates: [] };
      for (let x = x0 + rng.range(20, 60); x < x1; x += rng.range(62, 96)) {
        tube.plates.push(x);
        const g = (w - 0.6) * 2 / 5;
        for (let i = 0; i <= 5; i++) {
          const p = new V3(x, y - w * 0.28, zc - w + 0.6 + i * g);
          pores.push(at(p, new V3(1.15, w * 0.62, g * 0.52)));
          callose.push(at(p, new V3(1.15 * sick.range(0.85, 1.2), w * 0.36, g * 0.392)));     // the gap falls to 45%: 265 -> ~120 nm in the orange tree
        }
        // bacteria pile up where the plate stops them
        for (let i = 0; i < 16; i++) bacterium(x + sick.range(1.5, 14), y, w, zc);
        for (let i = 0; i < 5; i++) plast.push(at(new V3(x - rng.range(1.6, 6), y - rng.range(0.4, 0.9), zc + (i % 2 ? 1 : -1) * (w - 1.1)), new V3(0.45, 0.4, 0.4)));
      }
      for (let x = x0; x < x1; x += sick.range(2, 9)) callose.push(at(new V3(x, y - sick.range(0.1, 0.8), zc + (sick.next() < 0.5 ? 1 : -1) * (w - 0.75)), new V3(sick.range(0.5, 1.1), 0.4, 0.28)));
      for (let x = x0; x < x1; x += sick.range(1.5, 7)) bacterium(x, y, w, zc);
      sieves.push(tube);
    },
    C: (q, y, w, zc) => file(q, 30, 48, (b) => {                                 // companion cells: narrow, full of cytoplasm
      const dies = sick.next() < 0.75;
      openCell(dies ? dying : B.companion, b, y, { depth: 0.55, wall: 0.28, cyt: w * 0.3, rc: 1, cw: WALL, cc: DENSE, ci: DENSE });
      if (dies) openCell(dead, b, y, { depth: 0.9, wall: w * sick.range(0.5, 0.72), rc: 1.2, cw: [0.50, 0.42, 0.25], ci: [0.17, 0.10, 0.05] });
      (dies ? nucleiD : nuclei).push(at(new V3((b[0] + b[1]) / 2, y - 0.15, zc), new V3(2.4, 0.7, w * 0.55)));
      for (let i = 0; i < 12; i++) (dies ? mitoD : mito).push(at(new V3(rng.range(b[0] + 1.5, b[1] - 1.5), y - 0.2, zc + rng.range(-0.55, 0.55) * w), new V3(0.62, 0.4, 0.34), rng.range(-0.5, 0.5)));
    }),
  };
  for (const [files, y] of [[xyl, yX], [phl, yP]]) for (const q of files) { yield; draw[q.k](q, y, (q.z1 - q.z0) / 2, (q.z0 + q.z1) / 2); }
  yield;
  const living = S.mat(cellMaterial('tint', S.uCut[2], { vertexColors: true, side: THREE.DoubleSide, roughness: 0.6 }));
  const lignified = S.mat(cellMaterial('tint', S.uCut[2], { vertexColors: true, side: THREE.DoubleSide, roughness: 0.35 }));
  for (const k in B) S.add(B[k].geometry(), k === 'xylem' ? lignified : living, k);
  S.healthyOnly.push(S.add(dying.geometry(), living, 'companion')); S.sickOnly.push(S.add(dead.geometry(), living, 'companion'));
  yield;
  const std = (color, roughness = 0.5, extra = {}, zone = -1) => S.mat(veiled(new THREE.MeshStandardMaterial({ color, roughness, ...extra })), zone);
  const sph = new THREE.SphereGeometry(1, 14, 10);
  S.inst(sph, std(0x4f8a34), plast, 'chloroplast');
  S.inst(sph, std(0x8d8296), nuclei, 'nucleus');
  S.inst(sph, std(0x9c6a42), mito, 'mitochondrion');
  S.healthyOnly.push(S.inst(sph, std(0x8d8296), nucleiD, 'nucleus'), S.inst(sph, std(0x9c6a42), mitoD, 'mitochondrion'));
  S.sickOnly.push(S.inst(sph, std(0xa9c6d6, 0.3), callose, 'callose'), S.inst(sph, std(0xc04a94), bacteria, 'bacterium'));
  S.inst(sph, std(0x4a4226), pits, 'xylem');
  S.inst(new THREE.BoxGeometry(1, 1, 1), std(0xe9e6cf), pores, 'sieve');
  S.add(tubeMesh(coils, 0.42, 6), std(0xdccb8c, 0.35), 'xylem');
  yield;
  // ---- the rest of the bundle under the cuts (each side clipped at its own), and the step between them
  for (const [zone, flip] of [[2, -1], [3, 1]]) {
    const n = 24, P = [], I = [];
    for (let i = 0; i <= n; i++) { const a = -PI / 2 + PI * i / n; for (const x of [x0, x1 + 10]) P.push(x, yc + sin(a) * R, flip * cos(a) * R); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    S.add(g, std(0x66783f, 0.7, { side: THREE.DoubleSide }, zone), 'sheath');
  }
  const step = S.add(new THREE.PlaneGeometry(x1 - x0 + 10, yX - yP), std(0x596a36, 0.8), null);
  step.position.set((x0 + x1) / 2, (yX + yP) / 2, 0.02);
  S.flow = new Flow({ vessels, sieves, x0: -60, x1, hX, hP, yX, yP, rng });
  S.mat(S.flow.points.material);
  S.group.add(S.flow.points);
  const E = sieves[1], plate = E.plates.slice().sort((a, b) => abs(a - 25) - abs(b - 25))[0];
  const nearest = (s, x) => s.plates.slice().sort((a, b) => abs(a - x) - abs(b - x))[0], calP = nearest(sieves[2], 5), bacP = nearest(sieves[0], 5);
  const cc = phl.filter(q => q.k === 'C')[2], all = { minL: -4.45, maxL: -3.1 }, deep = { minL: -4.45, maxL: -3.55 };
  S.labelsSpec = [
    { text: 'Vaso do xilema: água e sais', pos: new V3(-8, yX, vessels[2].z), ...all },
    { text: 'Tubo crivado do floema: sacarose', pos: new V3(62, yP, E.z), ...all },
    { text: 'Bainha do feixe', pos: new V3(-20, yP, hP - 4), ...all },
    { text: 'Hélice de lignina', pos: new V3(48, yX, vessels[0].z), ...deep },
    { text: 'Placa crivada', pos: new V3(plate, yP, E.z), ...deep },
    { text: 'Célula companheira', pos: new V3(-24, yP, (cc.z0 + cc.z1) / 2), ...deep },
    { text: 'Calose', pos: new V3(calP, yP, sieves[2].z), ...deep, sick: true },
    { text: 'Bactéria do greening', pos: new V3(bacP + 8, yP, sieves[0].z), ...deep, sick: true },
  ];
}

// ------------------------------------------------------------------ what flows
// Water runs along the vessels from the midrib to the margin and leaves them sideways to the mesophyll;
// sugar comes from the mesophyll into the sieve tubes and runs the other way. The dots are far larger
// than molecules; each stream has its own clock, so its pace can change with the hour.
const N_W = 190, N_WX = 80, N_S = 150, N_SX = 80;
class Flow {
  constructor(o) {
    Object.assign(this, { x0: o.x0, x1: o.x1, hX: o.hX, hP: o.hP, yX: o.yX, yP: o.yP });
    const n = N_W + N_WX + N_S + N_SX, rng = o.rng, pick = (L) => L[floor(rng.next() * L.length)];
    this.col = new Float32Array(n * 4); this.L = [];
    for (let i = 0; i < n; i++) {
      const water = i < N_W + N_WX, side = (i >= N_W && water) || i >= N_W + N_WX + N_S, c = pick(water ? o.vessels : o.sieves);
      this.col.set(water ? [0.05, 0.42, 1.0, 1] : [1.0, 0.42, 0.02, 1], i * 4);
      this.L.push({ water, side, c, ph: rng.next(), j: rng.range(-0.6, 0.6), x: rng.range(o.x0 + 8, o.x1 - 40), sp: rng.range(0.85, 1.15), far: rng.range(18, 62), amp: rng.range(-6, 6) });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 4));
    const m = new THREE.PointsMaterial({ size: 5.2, vertexColors: true, transparent: true, depthWrite: false });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat rd = length(gl_PointCoord - 0.5) * 2.0; if (rd > 1.0) discard; diffuseColor.rgb *= 1.3 - 0.75 * rd * rd; diffuseColor.a *= 1.0 - smoothstep(0.75, 1.0, rd);'); };
    this.points = new THREE.Points(g, m); this.points.frustumCulled = false; this.points.renderOrder = 6;
    this.water = 0; this.sugar = 0;                      // how far each stream has run
    this.update(0, 1, 1);
  }
  // pace of each stream, 0..1
  update(dt, water, sugar) {
    this.water += dt * (0.02 + 0.98 * water); this.sugar += dt * sugar;
    const P = this.points.geometry.attributes.position, len = this.x1 - this.x0;
    this.L.forEach((p, i) => {
      const run = p.water ? this.water * (p.side ? 0.16 : 0.11) : this.sugar * (p.side ? 0.12 : 0.055);
      const t = (p.ph + run * p.sp) % 1, e = t * t * (3 - 2 * t), c = p.c;
      let x, y, z, a;
      if (!p.side) {
        x = p.water ? this.x0 + t * len : this.x1 - t * len; z = c.z + p.j * c.a; y = c.y - c.a * 0.25; a = min(1, t * 12, (1 - t) * 12);
      } else if (p.water) {                                      // vessel -> sheath -> mesophyll
        z = c.z + (-this.hX - p.far - c.z) * e; x = p.x + p.amp * sin(t * 5) + 10 * t; y = this.yX + 0.9; a = min(1, t * 8, (1 - t) * 4);
      } else {                                                   // mesophyll -> sheath -> sieve tube
        z = c.z + (this.hP + p.far - c.z) * (1 - e); x = p.x + p.amp * sin(t * 5) - 6 * t; y = this.yP + 0.9; a = min(1, t * 6, (1 - t) * 8);
      }
      P.setXYZ(i, x, y, z); this.col[i * 4 + 3] = a;
    });
    P.needsUpdate = true; this.points.geometry.attributes.color.needsUpdate = true;
  }
}
