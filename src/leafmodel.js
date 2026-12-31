// Geometry of one leaf of Citrus limonia (Rangpur lime), units: millimetres.
//
// Leaf coordinates: x along the midrib, from the base of the blade (x = 0, at the articulation with
// the petiole) to the apex (x = LB); y across the blade (left +); the adaxial (upper) face is +z.
// World coordinates of the scene (three.js, y up): (x - XC, h(x, y), -y).
//
// Everything here is a procedural model written from botanical descriptions (README, "Precisão"):
// the blade is elliptic, 88.5 x 42.5 mm: the mean of two leaves of the tree this project follows,
// measured with a ruler (95 x 45 and 82 x 40 mm, blade only). Two leaves is a small sample (see
// README, "Precisão"). With a crenulate margin, a slightly folded and arched lamina, a midrib prominent
// beneath, ~11 pairs of brochidodromous secondary veins joined by an intramarginal vein, a
// reticulate tertiary network, areoles of ~0.25 mm with free veinlets, and oil glands (secretory
// cavities, the translucent "pellucid dots" of Citrus) over the whole blade.
import { Rng, jitterTable, JIT_N } from './rng.js';

export const LB = 88.5;        // blade length
export const WH = 21.25;       // largest half-width
export const XC = LB / 2;      // the scene is centred on the middle of the blade
export const TH = 0.25;        // lamina thickness between veins (~250 µm)
export const EPI_CELL = 17;    // width of the epidermis cells, µm: the same on the blade, in the section and in the block
export const PETIOLE = 13;     // petiole length
const { PI, sin, cos, abs, sqrt, min, max, pow, exp, hypot } = Math;
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ outline
// Half-width of the blade at x: elliptic, widest a little below the middle, cuneate base (it
// narrows onto the midrib, ~0.8 mm, at the articulation), obtuse to slightly acuminate apex, and a
// crenulate margin (shallow rounded teeth every ~3.2 mm, more marked toward the apex).
export const CREN = 3.2;
export const SHAPE_A = 0.98, SHAPE_B = 1.08;
export function halfWidth(x) {
  const t = min(1, max(0, x / LB));
  if (t >= 1) return 0;
  const a = SHAPE_A, b = SHAPE_B, tm = a / (a + b);         // widest a little below the middle
  const f = pow(t / tm, a) * pow((1 - t) / (1 - tm), b);   // = 1 at its maximum, t = tm
  let w = WH * min(1, f) + 0.35 * (1 - smooth(0, 0.05, t));  // cuneate base, running into the wing
  w *= 1 - 0.07 * smooth(0.82, 1, t) * smooth(0.82, 1, t);   // slightly drawn-out apex
  const s = (1 - t) * LB / 6;                                // and its very tip, blunt (~1 mm), not a needle
  if (s < 1) w += sqrt(s) * (1 - s) * (1 - s);
  const c = 0.5 + 0.5 * cos(2 * PI * (x - 1.2) / CREN);
  w *= 1 - (0.002 + 0.006 * smooth(0.15, 0.85, t)) * c * c * c * smooth(0.05, 0.2, t) * (1 - smooth(0.88, 0.97, t));   // margin entire to slightly crenulate
  return w;
}

// ------------------------------------------------------------------ mid-surface
// Height of the mid-surface (world y) above the plane of the leaf: the lamina is folded upward
// along the midrib (~14 degrees, a shallow V), arched (the middle higher than base and apex), with a
// gentle undulation toward the margin, the edge itself rolled slightly under (revolute), and a slight twist.
export function height(x, y) {
  const t = x / LB, ay = sqrt(y * y + 1.5) - sqrt(1.5);
  let h = 0.25 * ay * (0.55 + 0.45 * smooth(0, 0.3, t));
  h -= 0.0034 * (x - 40) * (x - 40);
  const w = halfWidth(x), e = abs(y) / max(1, w), k = smooth(0.6, 5, w);   // k: no waves or rolled edge where the blade is too narrow for them
  h += k * 0.55 * sin(x / 6.5 + (y > 0 ? 0.6 : 2.2)) * e * e;
  const r = smooth(0.9, 1, e); h -= k * 0.3 * r * r;
  h += 0.012 * y * (x - 43) / 20;
  return h;
}
const E = 0.01;
// outward (adaxial) unit normal of the mid-surface, world axes
export function normal(x, y, out = [0, 0, 0]) {
  const hx = (height(x + E, y) - height(x - E, y)) / (2 * E);
  const hy = (height(x, y + E) - height(x, y - E)) / (2 * E);
  // world point (x - XC, h, -y): tangents (1, hx, 0) and (0, hy, -1); normal = tz x tx
  const nx = -hx, ny = 1, nz = hy, l = hypot(nx, ny, nz);
  out[0] = nx / l; out[1] = ny / l; out[2] = nz / l;
  return out;
}
export function world(x, y, out = [0, 0, 0]) { out[0] = x - XC; out[1] = height(x, y); out[2] = -y; return out; }

// ------------------------------------------------------------------ thickness
// The midrib is prominent beneath (abaxial bulge of ~1 mm at the base, a few tenths at the apex)
// and slightly raised above; the lamina thins a little toward the margin.
// about 1 mm wide halfway along the blade: 1.02 mm in diploid Rangpur lime (Allario et al. 2011)
export function midribHalf(x) { const t = min(1, max(0, x / LB)); return 0.64 * pow(1 - t, 0.85) + 0.16; }
export function midribBulge(x) { const t = min(1, max(0, x / LB)); return 0.9 * pow(1 - t, 0.9) + 0.08; }
// where the round profile of the midrib is sampled (fractions of its half-width): even steps of angle, so no corners show
export const RIB_U = Array.from({ length: 17 }, (_, k) => sin(PI / 2 * k / 16));
// [adaxial offset, abaxial offset] from the mid-surface, mm
export function thickness(x, y, out = [0, 0]) {
  const w = max(0.3, halfWidth(x)), e = min(1, abs(y) / w);
  const lam = TH * (1 - 0.22 * smooth(0.8, 1, e));
  const mh = midribHalf(x), u = abs(y) / mh;
  const prof = u < 1 ? sqrt(1 - u * u) : 0;
  const shoulder = u < 1.6 ? 0.5 + 0.5 * cos(PI * min(1, u / 1.6)) : 0;
  out[0] = lam / 2 + midribBulge(x) * (0.14 * prof + 0.05 * shoulder);
  out[1] = lam / 2 + midribBulge(x) * (0.86 * prof + 0.1 * shoulder);
  return out;
}

// ------------------------------------------------------------------ veins
// Polylines in leaf coordinates. order sets how a vein is drawn and which ones keep the glands away: 0 midrib,
// 1 secondary, 2 the loops of the secondaries, 3 the finer ones. kind is what the vein IS, and what names it
// (partAt, the section): the loops are secondaries, and the intramarginal and intersecondary veins are as thin
// as a tertiary without being one. r: radius of the vascular bundle with its sheath (mm).
export const VEIN_KINDS = ['midrib', 'secondary', 'intramarginal', 'intersecondary', 'tertiary'];
export const VEIN_R = [0, 0.06, 0.038, 0.024];
export const MINOR_R = 0.0125;        // veinlets of the areoles (~25 µm bundles)
export const AREOLE = 0.25;           // areole size: 1/0.25^2 = 16 areoles per mm2, the vein-islet number measured in lemon leaves (README)

function buildVeins() {
  const rng = new Rng(1913);           // fixed seed: the same leaf every time
  const veins = [];
  const add = (pts, order, r0, r1 = r0, kind = order === 3 ? 'tertiary' : 'secondary') => veins.push({ pts, order, r0, r1, kind });

  // midrib
  const mid = [];
  for (let x = -0.2; x <= LB - 0.05; x += 0.5) mid.push([x, 0]);
  veins.push({ pts: mid, order: 0, r0: 0.34, r1: 0.025, midrib: true, kind: 'midrib' });

  // secondary veins: ~11 pairs, alternate to subopposite, leaving the midrib at ~55-65 degrees and
  // curving toward the apex; each one loops near the margin and joins the next one (brochidodromous)
  const sec = [[], []];
  for (const [k, side] of [[0, 1], [1, -1]]) {
    const n = 11;
    for (let i = 0; i < n; i++) {
      const x0 = LB * (0.045 + (i + (k ? 0.42 : 0)) * 0.083) + rng.range(-0.8, 0.8);
      if (x0 > LB * 0.93) continue;
      const pts = [[x0, 0]];
      let x = x0, y = 0, ang = (rng.range(54, 64) * PI) / 180 * (0.85 + 0.15 * (1 - x0 / LB));
      const step = 0.4;
      for (let s = 0; s < 200; s++) {
        const w = halfWidth(x);
        const e = abs(y) / max(0.5, w);
        if (e > 0.86 || x > LB - 0.6) break;
        // a basal secondary that has flattened out near the edge stops here and loops, instead of
        // running straight along the widening cuneate base
        if (e > 0.62 && ang < 0.45 && x - x0 > LB * 0.08) break;
        ang += -0.004 - 0.075 * smooth(0.45, 0.9, e) + rng.range(-0.012, 0.012);
        ang = max(ang, 0.32);
        x += cos(ang) * step; y += side * sin(ang) * step;
        pts.push([x, y]);
      }
      sec[k].push(pts);
      add(pts, 1, 0.07 - 0.02 * x0 / LB, 0.035);
    }
  }
  // loops: each secondary curves up along the margin to meet the next one
  for (const [k, side] of [[0, 1], [1, -1]]) {
    const s = sec[k];
    for (let i = 0; i < s.length; i++) {
      const a = s[i][s[i].length - 1];
      // meet the next secondary where it is already close to the margin (not at a fixed fraction of
      // its length: near the cuneate base that made long, straight arcs parallel to the edge)
      let b = [LB - 0.5, 0];
      if (i + 1 < s.length) {
        const nx = s[i + 1];
        b = nx[nx.length - 1];
        for (const p of nx) if (p[0] > a[0] && abs(p[1]) / max(0.5, halfWidth(p[0])) > 0.72) { b = p; break; }
      }
      const pts = [];
      for (let u = 0; u <= 1.0001; u += 0.05) {
        const x = a[0] + (b[0] - a[0]) * u;
        const bow = sin(PI * u) * 0.9;
        const ef = abs(a[1]) / max(0.5, halfWidth(a[0])) * (1 - u) + abs(b[1]) / max(0.5, halfWidth(b[0])) * u;
        const y = side * min(halfWidth(x) * 0.9, (ef * halfWidth(x)) + bow);
        pts.push([x, y]);
      }
      add(pts, 2, 0.036, 0.032);
      // intramarginal vein: a second, smaller arc between the loop and the margin
      const im = [];
      for (let u = 0; u <= 1.0001; u += 0.05) {
        const x = a[0] + (b[0] - a[0]) * u;
        im.push([x, side * halfWidth(x) * (0.955 - 0.02 * sin(PI * u))]);
      }
      add(im, 3, 0.02, 0.02, 'intramarginal');
    }
    // intersecondary veins: shorter, between two secondaries, fading out in the lamina
    for (let i = 0; i + 1 < s.length; i++) {
      if (rng.next() < 0.35) continue;
      const x0 = (s[i][0][0] + s[i + 1][0][0]) / 2;
      const pts = [[x0, 0]];
      let x = x0, y = 0, ang = rng.range(0.95, 1.15);
      const len = rng.range(0.3, 0.55);
      for (let q = 0; q < 120; q++) {
        if (abs(y) > halfWidth(x) * len) break;
        ang -= 0.02; x += cos(ang) * 0.4; y += side * sin(ang) * 0.4;
        pts.push([x, y]);
      }
      add(pts, 3, 0.026, 0.018, 'intersecondary');
    }
    // tertiary veins: a reticulum between neighbouring secondaries (mostly percurrent, wavy)
    for (let i = 0; i + 1 < s.length; i++) {
      const A = s[i], B = s[i + 1];
      const n = Math.floor(min(A.length, B.length) * 0.4 / 4.2) + 2;
      for (let j = 1; j <= n; j++) {
        const pa = A[Math.min(A.length - 1, Math.floor((j / (n + 1)) * A.length))];
        const pb = B[Math.min(B.length - 1, Math.floor((j / (n + 1)) * B.length * rng.range(0.85, 1.1)))];
        if (!pa || !pb) continue;
        const pts = [];
        const nx = -(pb[1] - pa[1]), ny = pb[0] - pa[0], nl = hypot(nx, ny) || 1;
        const wob = rng.range(-0.5, 0.5), ph = rng.range(0, 6.28);
        for (let u = 0; u <= 1.0001; u += 0.08) {
          const o = wob * sin(PI * u) + 0.18 * sin(u * 9 + ph);
          pts.push([pa[0] + (pb[0] - pa[0]) * u + nx / nl * o, pa[1] + (pb[1] - pa[1]) * u + ny / nl * o]);
        }
        add(pts, 3, VEIN_R[3]);
      }
    }
  }
  // tertiaries between the midrib and the first secondary of each side, near the base, and from the
  // midrib between secondaries (short, oblique)
  for (const side of [1, -1]) {
    for (let x0 = 2; x0 < LB * 0.9; x0 += rng.range(2.2, 3.4)) {
      const pts = [[x0, 0]];
      let x = x0, y = 0, ang = rng.range(1.1, 1.4);
      const L = rng.range(1.2, 2.6);
      for (let d = 0; d < L; d += 0.3) { ang += rng.range(-0.25, 0.25); x += cos(ang) * 0.3; y += side * sin(ang) * 0.3; pts.push([x, y]); }
      add(pts, 3, VEIN_R[3]);
    }
  }
  return veins;
}

// ------------------------------------------------------------------ oil glands
// The wall of a gland, the same in the section, in the tissue block and in the opened gland: 3 layers of
// sheath outside and 3 of epithelium inside (3 to 5 of each in Citrus: Turner & Lange 2015), of flattened
// cells ~3.3 µm thick (an estimate: the nucleus has to fit). Outside in, µm.
export const GLAND_CELL = 3.3, SHEATH = 3 * GLAND_CELL, LINING = 6 * GLAND_CELL;
// Secretory cavities of 114-165 µm (mean 139 µm) at ~2 per mm², just under the
// epidermis of either face (more often under the adaxial one), kept off the larger veins; one more
// in the sinus of each crenation of the margin. Both figures come from cleared leaves of a lemon
// (Citrus limon cv. 'Glueck'): 1-2 glands per mm², 139.40 +- 25.72 µm across (README).
function buildGlands(segIndex) {
  const rng = new Rng(4004);
  const out = [];
  const sp = 0.667;        // grid step: 1/0.667^2 = 2.25 per mm2, and ~11% are dropped on the veins
  for (let x = 0.6; x < LB - 0.4; x += sp) {
    for (let y = -WH; y <= WH; y += sp) {
      const gx = x + rng.range(-0.45, 0.45) * sp, gy = y + rng.range(-0.45, 0.45) * sp;
      const w = halfWidth(gx);
      if (abs(gy) > w - 0.18) continue;
      const r = rng.range(0.0568, 0.0826);      // 113.7-165.1 µm across: the measured mean, give or take one SD
      const near = segIndex.nearest(gx, gy, 0.6);
      if (near && near.d < near.r + r + 0.04 && near.order <= 2) continue;
      if (abs(gy) < midribHalf(gx) + 0.1) continue;
      out.push({ x: gx, y: gy, r, side: rng.next() < 0.68 ? 1 : -1 });
    }
  }
  // glands in the sinuses of the crenations
  for (let x = 1.2 + CREN / 2; x < LB - 1; x += CREN) {
    for (const s of [1, -1]) out.push({ x, y: s * (halfWidth(x) - 0.14), r: 0.07, side: 1, margin: true });
  }
  return out;
}

// ------------------------------------------------------------------ spatial index of the segments
class SegIndex {
  constructor(veins) {
    const segs = [], kinds = [];
    for (const v of veins) {
      const n = v.pts.length;
      for (let i = 0; i + 1 < n; i++) {
        const r = v.r0 + (v.r1 - v.r0) * (i / max(1, n - 1));
        segs.push(v.pts[i][0], v.pts[i][1], v.pts[i + 1][0], v.pts[i + 1][1], r, v.order);
        kinds.push(VEIN_KINDS.indexOf(v.kind));
      }
    }
    this.segs = new Float32Array(segs);
    this.kinds = new Uint8Array(kinds);      // one per segment, beside the six numbers of each
    this.C = 1.0;
    this.x0 = -2; this.y0 = -WH - 2;
    this.nx = Math.ceil((LB + 4) / this.C); this.ny = Math.ceil((2 * WH + 4) / this.C);
    const cells = Array.from({ length: this.nx * this.ny }, () => []);
    const S = this.segs;
    for (let k = 0; k < S.length / 6; k++) {
      const o = k * 6;
      const ax = min(S[o], S[o + 2]) - 0.3, bx = max(S[o], S[o + 2]) + 0.3, ay = min(S[o + 1], S[o + 3]) - 0.3, by = max(S[o + 1], S[o + 3]) + 0.3;
      for (let j = this.cy(ay); j <= this.cy(by); j++) for (let i = this.cx(ax); i <= this.cx(bx); i++) cells[j * this.nx + i].push(k);
    }
    this.cells = cells;
  }
  cx(x) { return min(this.nx - 1, max(0, Math.floor((x - this.x0) / this.C))); }
  cy(y) { return min(this.ny - 1, max(0, Math.floor((y - this.y0) / this.C))); }
  // nearest segment within `rad` mm: { d (to the centre line), r, order, kind, k, dx, dy (direction) }
  nearest(x, y, rad = 0.5, maxOrder = 3) {
    const S = this.segs;
    let best = null, bd = Infinity;
    const seen = new Set();
    for (let j = this.cy(y - rad); j <= this.cy(y + rad); j++) for (let i = this.cx(x - rad); i <= this.cx(x + rad); i++) {
      for (const k of this.cells[j * this.nx + i]) {
        if (seen.has(k)) continue; seen.add(k);
        const o = k * 6;
        if (S[o + 5] > maxOrder) continue;
        const ax = S[o], ay = S[o + 1], bx = S[o + 2], by = S[o + 3];
        const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1e-9;
        const t = min(1, max(0, ((x - ax) * vx + (y - ay) * vy) / l2));
        const d = hypot(x - ax - vx * t, y - ay - vy * t) - S[o + 4];
        if (d < bd) { bd = d; const l = sqrt(l2); best = { d: d + S[o + 4], r: S[o + 4], order: S[o + 5], kind: VEIN_KINDS[this.kinds[k]], k, dx: vx / l, dy: vy / l }; }
      }
    }
    return best;
  }
  // segments whose bounding box meets the box [x0, y0, x1, y1]
  inBox(x0, y0, x1, y1) {
    const out = new Set();
    for (let j = this.cy(y0); j <= this.cy(y1); j++) for (let i = this.cx(x0); i <= this.cx(x1); i++) for (const k of this.cells[j * this.nx + i]) out.add(k);
    return [...out];
  }
}

// glands indexed on a grid too (the section asks for those near its plane)
class GlandIndex {
  constructor(glands) {
    this.g = glands; this.C = 2; this.x0 = -2; this.y0 = -WH - 2;
    this.nx = Math.ceil((LB + 4) / this.C); this.ny = Math.ceil((2 * WH + 4) / this.C);
    this.cells = Array.from({ length: this.nx * this.ny }, () => []);
    glands.forEach((g, i) => this.cells[this.cell(g.x, g.y)].push(i));
  }
  cell(x, y) { return min(this.ny - 1, max(0, Math.floor((y - this.y0) / this.C))) * this.nx + min(this.nx - 1, max(0, Math.floor((x - this.x0) / this.C))); }
  inBox(x0, y0, x1, y1) {
    const out = [];
    const i0 = max(0, Math.floor((x0 - this.x0) / this.C)), i1 = min(this.nx - 1, Math.floor((x1 - this.x0) / this.C));
    const j0 = max(0, Math.floor((y0 - this.y0) / this.C)), j1 = min(this.ny - 1, Math.floor((y1 - this.y0) / this.C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const k of this.cells[j * this.nx + i]) out.push(this.g[k]);
    return out;
  }
}

// ------------------------------------------------------------------ minor veins (areoles)
// A Voronoi network in leaf coordinates (cells of ~0.25 mm): its borders are the quaternary veins
// that close the areoles. The seeds come from the shared jitter table, so the section shader
// (VEIN_GLSL, same algorithm) and the tissue block (here) draw the same veinlets.
//
// Inside the areoles some veinlets end freely. Each one is a straight line from a border of the areole to
// near its seed: an areole is convex, so the line always starts on a border and never leaves the cell. How
// many, and which way, come from two more numbers of the same table: none in 10% of the areoles, one in 72%,
// two in 18% - 1.08 per areole, 17 per mm2, against the 16-19 counted in Citrus leaves (Gupta & Singh 2019).
export const GX0 = 4, GY0 = 30;
const FREE_I = 101, FREE_J = 57, FREE_0 = 0.10, FREE_2 = 0.82;
// the free endings of the areole (i, j): [angle, where it ends (from the seed, in units of AREOLE)]
function freeOf(i, j) {
  const J = jitterTable(), k = (((j + FREE_J) & (JIT_N - 1)) * JIT_N + ((i + FREE_I) & (JIT_N - 1))) * 2;
  const a = (J[k] - 0.12) / 0.76 * 2 * PI, h = (J[k + 1] - 0.12) / 0.76, t = 0.04 + 0.12 * h;
  return h < FREE_0 ? [] : h < FREE_2 ? [[a, t]] : [[a, t], [a + 2.3 + (h - FREE_2) * 8.9, t]];
}
// distance (mm) to the border of the areole (edge) and to the nearest veinlet, border or free ending (d), with
// the direction of that veinlet
export function minorVein(x, y) {
  const J = jitterTable();
  const px = (x + GX0) / AREOLE, py = (y + GY0) / AREOLE;
  const nx = Math.floor(px), ny = Math.floor(py), fx = px - nx, fy = py - ny;
  const jx = (i, j) => J[(((ny + j) & (JIT_N - 1)) * JIT_N + ((nx + i) & (JIT_N - 1))) * 2];
  const jy = (i, j) => J[(((ny + j) & (JIT_N - 1)) * JIT_N + ((nx + i) & (JIT_N - 1))) * 2 + 1];
  let md = 8, mrx = 0, mry = 0, mgx = 0, mgy = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const rx = i + jx(i, j) - fx, ry = j + jy(i, j) - fy, d = rx * rx + ry * ry;
    if (d < md) { md = d; mrx = rx; mry = ry; mgx = i; mgy = j; }
  }
  md = 8;
  let bdx = 1, bdy = 0;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const gi = mgx + i, gj = mgy + j;
    const rx = gi + jx(gi, gj) - fx, ry = gj + jy(gi, gj) - fy;
    const ex = rx - mrx, ey = ry - mry, el = ex * ex + ey * ey;
    if (el < 1e-5) continue;
    const l = sqrt(el), d = (0.5 * (mrx + rx) * ex + 0.5 * (mry + ry) * ey) / l;
    if (d < md) { md = d; bdx = -ey / l; bdy = ex / l; }
  }
  const edge = md * AREOLE;
  for (const [a, t] of freeOf(nx + mgx, ny + mgy)) {
    const ux = cos(a), uy = sin(a), l = max(t, -mrx * ux - mry * uy), d = hypot(-mrx - ux * l, -mry - uy * l);
    if (d < md) { md = d; bdx = ux; bdy = uy; }
  }
  return { d: md * AREOLE, edge, dx: bdx, dy: bdy };
}
// the free endings inside a box of the leaf (mm), as segments [x, y of the tip, x, y on the border]
export function freeEndings(x0, y0, x1, y1) {
  const J = jitterTable(), C = AREOLE, out = [];
  const seed = (i, j) => { const k = ((j & (JIT_N - 1)) * JIT_N + (i & (JIT_N - 1))) * 2; return [(i + J[k]) * C - GX0, (j + J[k + 1]) * C - GY0]; };
  for (let j = Math.floor((y0 + GY0) / C) - 1; j <= Math.floor((y1 + GY0) / C) + 1; j++) for (let i = Math.floor((x0 + GX0) / C) - 1; i <= Math.floor((x1 + GX0) / C) + 1; i++) {
    const s = seed(i, j);
    for (const [a, t] of freeOf(i, j)) {
      const ux = cos(a), uy = sin(a);
      let l = Infinity;
      for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) if (b || c) {
        const q = seed(i + c, j + b), ex = q[0] - s[0], ey = q[1] - s[1], k = ux * ex + uy * ey;
        if (k > 1e-9) l = min(l, (ex * ex + ey * ey) / 2 / k);
      }
      if (l > t * C + 0.01) out.push([s[0] + ux * t * C, s[1] + uy * t * C, s[0] + ux * l, s[1] + uy * l]);
    }
  }
  return out;
}
// the same in GLSL (uniform sampler2D uJit: RG32F, JIT_N x JIT_N)
export const VEIN_GLSL = `
uniform highp sampler2D uJit;
vec2 jitAt(ivec2 c) { return texelFetch(uJit, ivec2(c.x & ${JIT_N - 1}, c.y & ${JIT_N - 1}), 0).rg; }
// distance (mm) from leaf point p to the nearest veinlet (x: a border of the areole or a free ending) and to
// the border alone (y)
vec2 minorVeins(vec2 p) {
  vec2 q = (p + vec2(${GX0}.0, ${GY0}.0)) / ${AREOLE};
  ivec2 n = ivec2(floor(q)); vec2 f = q - floor(q);
  float md = 8.0; vec2 mr = vec2(0.0); ivec2 mg = ivec2(0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    ivec2 g = ivec2(i, j); vec2 r = vec2(g) + jitAt(n + g) - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    ivec2 g = mg + ivec2(i, j); vec2 r = vec2(g) + jitAt(n + g) - f; vec2 e = r - mr;
    if (dot(e, e) < 1e-5) continue;
    md = min(md, dot(0.5 * (mr + r), normalize(e)));
  }
  float bd = md;
  vec2 q2 = (jitAt(n + mg + ivec2(${FREE_I}, ${FREE_J})) - 0.12) / 0.76;
  float a = q2.x * 6.2831853, t = 0.04 + 0.12 * q2.y;
  for (int k = 0; k < 2; k++) {
    if (q2.y < (k == 0 ? ${FREE_0.toFixed(2)} : ${FREE_2.toFixed(2)})) break;
    vec2 u = vec2(cos(a), sin(a));
    md = min(md, length(mr + u * max(t, -dot(mr, u))));
    a += 2.3 + (q2.y - ${FREE_2.toFixed(2)}) * 8.9;
  }
  return vec2(md, bd) * ${AREOLE};
}
float minorVein(vec2 p) { return minorVeins(p).x; }
`;

// smooth noise in leaf coordinates, and the patches of greening: the surface and the section share them
export const MOTTLE_GLSL = `
float lfHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lfNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lfHash(i), lfHash(i + vec2(1, 0)), f.x), mix(lfHash(i + vec2(0, 1)), lfHash(i + vec2(1, 1)), f.x), f.y); }
// blotchy mottle of greening: patches that cross the veins and do not mirror each other over the midrib
float mottle(vec2 p) {
  float n = lfNoise(p * 0.10 + 3.7) * 0.42 + lfNoise(p * 0.23 + 11.3) * 0.36 + lfNoise(p * 0.6 + 5.1) * 0.15 + lfNoise(p * 1.7) * 0.07;
  return smoothstep(0.38, 0.74, n + 0.17 * smoothstep(-5.0, 5.0, p.y) - 0.09);
}
`;

// minor veins exist inside the blade, off the midrib and not right at the margin
export function minorAllowed(x, y) {
  const w = halfWidth(x);
  return x > 0.5 && x < LB - 0.5 && abs(y) < w - 0.12 && abs(y) > midribHalf(x) + 0.05;
}

// ------------------------------------------------------------------ the model
let model = null;
export function leafModel() {
  if (model) return model;
  const veins = buildVeins();
  const segIndex = new SegIndex(veins);
  const glands = buildGlands(segIndex);
  model = { veins, segIndex, glands, glandIndex: new GlandIndex(glands) };
  return model;
}

// What is at a point of the blade (for clicks and the info panel)
export function partAt(x, y) {
  const M = leafModel();
  const w = halfWidth(x);
  if (x < 0 || x > LB || abs(y) > w + 0.05) return null;
  if (abs(y) < midribHalf(x) * 0.8) return { part: 'midrib' };
  for (const g of M.glandIndex.inBox(x - 0.2, y - 0.2, x + 0.2, y + 0.2)) if (hypot(g.x - x, g.y - y) < g.r + 0.03) return { part: 'gland', gland: g };
  const n = M.segIndex.nearest(x, y, 0.4, 3);
  if (n && n.d < max(0.12, n.r * 2.2)) return { part: n.kind };
  if (abs(y) > w - 0.4) return { part: 'margin' };
  return { part: 'lamina' };
}
export { smooth };
