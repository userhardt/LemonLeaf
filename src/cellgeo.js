// Geometry of the cells (µm): outlines, walls, plastid plates and their sections, merged by the thousand.
import * as THREE from 'three';
import { plastidPoint, CHL_NET } from './plastid.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const UP = new V3(0, 1, 0);
const { abs, min, max, sqrt, PI, sin, cos, hypot, floor } = Math;
export const TAU = 2 * PI;
export const angDiff = (a, b) => { const d = (a - b) % TAU; return d > PI ? d - TAU : d < -PI ? d + TAU : d; };   // a - b in (-PI, PI]

// ------------------------------------------------------------------ merged meshes
// Thousands of cells go into a few merged meshes (one per material and terrace).
export class Mesher {
  // ao: keep a baked contact-occlusion channel (aA). It is filled from aoFn, a hook the builder sets for
  // as long as it is pushing vertices that something sits against; everywhere else it stays at 1, open
  // sky. Going through the hook instead of a new argument means shell(), ring() and the rest need no
  // change at all: they just push vertices, and the ones pushed while the hook is set come out shaded.
  constructor(extra = false, ao = false) {
    this.n = 0; this.cap = 4096; this.I = [];
    this.P = new Float32Array(this.cap * 3); this.N = new Float32Array(this.cap * 3); this.U = new Float32Array(this.cap * 4);
    this.E = extra ? new Float32Array(this.cap) : null;
    this.A = ao ? new Float32Array(this.cap) : null;
    this.aoFn = null;
  }
  // vertex: position, normal, aU (u, w), aS (s0, s1), aE (e); returns its index
  v(x, y, z, nx, ny, nz, u, w, s0, s1, e = 0) {
    if (this.n === this.cap) {
      this.cap *= 2;
      for (const [k, c] of [['P', 3], ['N', 3], ['U', 4], ['E', 1], ['A', 1]]) if (this[k]) { const a = new Float32Array(this.cap * c); a.set(this[k]); this[k] = a; }
    }
    const i = this.n++, a = i * 3, b = i * 4;
    this.P[a] = x; this.P[a + 1] = y; this.P[a + 2] = z;
    this.N[a] = nx; this.N[a + 1] = ny; this.N[a + 2] = nz;
    this.U[b] = u; this.U[b + 1] = w; this.U[b + 2] = s0; this.U[b + 3] = s1;
    if (this.E) this.E[i] = e;
    if (this.A) this.A[i] = this.aoFn ? this.aoFn(x, y, z) : 1;
    return i;
  }
  // triangles of a rows x cols grid of vertices starting at i0 (cols = vertices per row)
  grid(i0, rows, cols, flip = false) {
    for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
      const a = i0 + r * cols + c, b = a + 1, d = a + cols, e = d + 1;
      if (flip) this.I.push(a, b, d, b, e, d); else this.I.push(a, d, b, b, d, e);
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.n;
    g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 3), 3));
    const u = new THREE.InterleavedBuffer(this.U.slice(0, n * 4), 4);
    g.setAttribute('aU', new THREE.InterleavedBufferAttribute(u, 2, 0));
    g.setAttribute('aS', new THREE.InterleavedBufferAttribute(u, 2, 2));
    if (this.E) g.setAttribute('aE', new THREE.BufferAttribute(this.E.slice(0, n), 1));
    if (this.A) g.setAttribute('aA', new THREE.BufferAttribute(this.A.slice(0, n), 1));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1));
    return g;
  }
}

// ------------------------------------------------------------------ cell outlines
// Outline of a cell seen from above, in polar coordinates around its centre: radius and outward normal
// at NS samples.
const NS = 48;
export class Outline {
  constructor(cx, cz, rho) {
    this.cx = cx; this.cz = cz; this.r = rho;
    this.nx = new Float32Array(NS); this.nz = new Float32Array(NS); this.mean = 0; this.per = 0;
    for (let i = 0; i < NS; i++) {
      const a = i / NS * TAU, d = (rho[(i + 1) % NS] - rho[(i + NS - 1) % NS]) / (2 * TAU / NS), r = rho[i], c = cos(a), s = sin(a);
      const x = r * c + d * s, z = r * s - d * c, l = hypot(x, z);
      this.nx[i] = x / l; this.nz[i] = z / l; this.mean += r / NS; this.per += hypot(r, d) * TAU / NS;
    }
  }
  // point at angle a, scaled by k and moved inward by `ins`: [x, z, nx, nz]
  at(a, ins = 0, k = 1, out = []) {
    let f = a / TAU * NS; f -= floor(f / NS) * NS;
    const i = floor(f) % NS, j = (i + 1) % NS, t = f - floor(f);
    const r = (this.r[i] * (1 - t) + this.r[j] * t) * k;
    let nx = this.nx[i] * (1 - t) + this.nx[j] * t, nz = this.nz[i] * (1 - t) + this.nz[j] * t;
    const l = hypot(nx, nz); nx /= l; nz /= l;
    out[0] = this.cx + r * cos(a) - nx * ins; out[1] = this.cz + r * sin(a) - nz * ins; out[2] = nx; out[3] = nz;
    return out;
  }
  rad(a) { let f = a / TAU * NS; f -= floor(f / NS) * NS; return this.r[floor(f) % NS]; }
}
// Neighbouring cells get their outlines from the distances to each other (a rounded Voronoi cell):
// they touch along flat facets and leave triangular air channels at the corners. The exponent p sets
// how sharp the corners are (low: round cells and wide channels; high: polygons, no channels).
// pads: ellipses { x, z, a, b, rot } that the cell bends around (the guard cells of a stoma)
export function voronoiOutline(x, z, nbrs, p, shrink, rmax, pads = []) {
  const rho = new Float32Array(NS);
  for (let i = 0; i < NS; i++) {
    const c = cos(i / NS * TAU), s = sin(i / NS * TAU);
    let q = Math.pow(1 / rmax, p);
    for (const n of nbrs) { const dx = n.x - x, dz = n.z - z, k = (dx * c + dz * s) / (dx * dx + dz * dz) * 2; if (k > 0) q += Math.pow(k, p); }
    rho[i] = Math.pow(q, -1 / p) * shrink;
    for (const e of pads) {                                             // where the ray from the centre of the cell meets the ellipse
      const er = cos(e.rot), es = sin(e.rot), X = ((x - e.x) * er + (z - e.z) * es) / e.a, Z = ((z - e.z) * er - (x - e.x) * es) / e.b, U = (c * er + s * es) / e.a, W = (s * er - c * es) / e.b;
      const A = U * U + W * W, B = X * U + Z * W, D = B * B - A * (X * X + Z * Z - 1);
      if (D > 0 && B < 0) rho[i] = Math.min(rho[i], Math.max(0.5, (-B - sqrt(D)) / A));
    }
  }
  return new Outline(x, z, rho);
}
// nbrs: cells of the same layer it touches; there it flattens against them instead of running into them
export function ovalOutline(x, z, a, b, rot, rng, lump = 0.05, nbrs = []) {
  const rho = new Float32Array(NS), p2 = rng.range(0, TAU), p3 = rng.range(0, TAU);
  for (let i = 0; i < NS; i++) { const t = i / NS * TAU, u = t - rot; rho[i] = a * b / hypot(b * cos(u), a * sin(u)) * (1 + lump * sin(2 * t + p2) + lump * 0.8 * sin(3 * t + p3)); }
  if (nbrs.length) for (let i = 0; i < NS; i++) {
    const c = cos(i / NS * TAU), s = sin(i / NS * TAU);
    let q = Math.pow(1 / rho[i], 12);
    for (const n of nbrs) { const dx = n.x - x, dz = n.z - z, k = (dx * c + dz * s) / (dx * dx + dz * dz) * 2; if (k > 0) q += Math.pow(k, 12); }
    rho[i] = Math.pow(q, -1 / 12);
  }
  return new Outline(x, z, rho);
}

// ------------------------------------------------------------------ surfaces of a cell
const _p = [];
// rows = [{ y, ins, k }] from bottom to top, closed at the bottom (and at the top when `top`);
// `inside` turns the surface toward the vacuole. aU: along the wall in units of plastids (nPl around the
// cell) and height; with nPl = 0 (round cells) distances from the pole that is seen, so that the
// pattern does not converge there
export function shell(M, o, rows, seg, seed, nPl, inside = false, top = false) {
  const i0 = M.n, sg = inside ? -1 : 1, R = rows.length, arc = new Float32Array(R);
  if (!nPl) {
    const rr = (w) => o.mean * w.k - w.ins;
    if (inside) for (let r = 0; r < R; r++) arc[r] = r ? arc[r - 1] + hypot(rr(rows[r]) - rr(rows[r - 1]), rows[r].y - rows[r - 1].y) : rr(rows[0]);
    else for (let r = R - 1; r >= 0; r--) arc[r] = r < R - 1 ? arc[r + 1] + hypot(rr(rows[r]) - rr(rows[r + 1]), rows[r].y - rows[r + 1].y) : rr(rows[r]);
  }
  for (let r = 0; r < R; r++) {
    const w = rows[r], a = rows[max(0, r - 1)], b = rows[min(R - 1, r + 1)];
    const dy = (b.y - a.y) || 1e-6, sl = (o.mean * b.k - b.ins) - (o.mean * a.k - a.ins), l = hypot(dy, sl), nh = dy / l, ny = -sl / l;
    for (let c = 0; c <= seg; c++) {
      o.at(c / seg * TAU, w.ins, w.k, _p);
      M.v(_p[0], w.y, _p[1], _p[2] * nh * sg, ny * sg, _p[3] * nh * sg, nPl ? c / seg * nPl : arc[r] * cos(c / seg * TAU) / CHL_NET[0], nPl ? w.y : arc[r] * sin(c / seg * TAU), seed, nPl);
    }
  }
  M.grid(i0, R, seg + 1, inside);
  const cap = (w, dir) => {
    const ic = M.v(o.cx, w.y, o.cz, 0, dir * sg, 0, 0, 0, seed, nPl), j0 = M.n;   // plane coordinates on the flat ends
    for (let c = 0; c <= seg; c++) { o.at(c / seg * TAU, w.ins, w.k, _p); M.v(_p[0], w.y, _p[1], 0, dir * sg, 0, (_p[0] - o.cx) / CHL_NET[0], _p[1] - o.cz, seed, nPl); }
    for (let c = 0; c < seg; c++) if ((dir > 0) !== inside) M.I.push(ic, j0 + c + 1, j0 + c); else M.I.push(ic, j0 + c, j0 + c + 1);
  };
  cap(rows[0], -1);
  if (top) cap(rows[R - 1], 1);
}
// rows of a column with rounded ends (radius rr) from y0 to y1; only the part below yTop when given
export function columnRows(y0, y1, ins, rr, n, yTop = Infinity) {
  const rows = [], e = max(0.3, rr - ins * 0.4), end = (h) => e - sqrt(max(0, e * e - (e - h) * (e - h)));
  const a = y0 + ins, b = y1 - ins;
  for (const h of [0, 0.12, 0.4, 1]) rows.push({ y: a + e * h, ins: ins + end(e * h), k: 1 });
  for (let i = 1; i < n; i++) rows.push({ y: a + e + (b - a - 2 * e) * i / n, ins, k: 1 });
  for (const h of [1, 0.4, 0.12, 0]) rows.push({ y: b - e * h, ins: ins + end(e * h), k: 1 });
  return cutRows(rows, yTop);
}
// area (µm²) of the wall of an ovoid of mean radius R and half height h, the shape of ovoidRows
export function ovoidArea(R, h, n = 24) {
  let A = 0, y0 = -h, r0 = 0;
  for (let i = 1; i <= n; i++) {
    const s = sin(-PI / 2 + PI * i / n), y = h * s, r = R * Math.pow(max(0, 1 - Math.pow(abs(s), 2.3)), 1 / 2.3);
    A += PI * (r + r0) * hypot(y - y0, r - r0); y0 = y; r0 = r;
  }
  return A;
}
// rows of an ovoid centred at yc, half height h
export function ovoidRows(yc, h, ins, n, yTop = Infinity) {
  const rows = [], H = h - ins;
  for (let i = 0; i <= n; i++) {
    const t = -PI / 2 + PI * i / n, s = sin(t);
    rows.push({ y: yc + H * s, ins: ins * sqrt(max(0, cos(t))), k: max(0.04, Math.pow(max(0, 1 - Math.pow(abs(s), 2.3)), 1 / 2.3)) });
  }
  return cutRows(rows, yTop);
}
function cutRows(rows, yTop) {
  if (yTop === Infinity) return rows;
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i], p = rows[i - 1];
    if (r.y <= yTop) { out.push(r); continue; }
    if (p) { const t = (yTop - p.y) / (r.y - p.y); out.push({ y: yTop, ins: p.ins + (r.ins - p.ins) * t, k: p.k + (r.k - p.k) * t }); }
    break;
  }
  return out;
}
// flat ring on the cut, between two insets (numbers, or functions of the angle); s1 as well
export function ring(M, o, y, k, in0, in1, seg, seed, s1) {
  const i0 = M.n, f = (v, a) => (typeof v === 'function' ? v(a) : v);
  for (const w of [0, 1]) for (let c = 0; c <= seg; c++) {
    const a = c / seg * TAU; o.at(a, f(w ? in1 : in0, a), k, _p);
    M.v(_p[0], y, _p[1], 0, 1, 0, c / seg * o.per * k, w, seed, f(s1, a));
  }
  M.grid(i0, 2, seg + 1);
}
// filled ellipse on the cut (axes given as vectors in the plane)
export function ellipseCap(M, x, y, z, ax, az, bx, bz, seed, kind, n = 28) {
  const ic = M.v(x, y, z, 0, 1, 0, 0, 0, seed, kind), j0 = M.n;
  for (let j = 0; j <= n; j++) { const c = cos(j / n * TAU), s = sin(j / n * TAU); M.v(x + ax * c + bx * s, y, z + az * c + bz * s, 0, 1, 0, c, s, seed, kind); }
  const up = ax * bz - az * bx < 0;
  for (let j = 0; j < n; j++) if (up) M.I.push(ic, j0 + j, j0 + j + 1); else M.I.push(ic, j0 + j + 1, j0 + j);
}

// ------------------------------------------------------------------ chloroplasts on the wall
// A plate against the wall: centre angle a0 and height y0, half length hl (along the outline), half
// width hw (vertical), thickness T, distance in0 from the outline; the wall side follows the wall and
// the other side bulges into the vacuole (a meniscus, as in the micrographs).
// s along (µm), v vertical (µm), t from the wall side (0) to the vacuole side (1)
function platePoint(c, o, s, v, t) {
  const q = max(0, 1 - Math.pow(hypot(s / c.hl, v / c.hw), 2.4)), e = Math.pow(q, 0.6);
  return [c.a0 + s / max(1.5, o.rad(c.a0) * c.k - c.in0), c.in0 + c.T * (0.34 - 0.34 * e + t * e), e];
}
export function plateBody(M, o, c, nu, nv) {
  for (const side of [0, 1]) {
    const i0 = M.n, sg = side ? -1 : 1;
    for (let r = 0; r <= nv; r++) for (let j = 0; j <= nu; j++) {
      const th = j / nu * TAU, rr = sin(r / nv * PI / 2), s = cos(th) * rr * c.hl, v = sin(th) * rr * c.hw;
      const [a, ins] = platePoint(c, o, s, v, side); o.at(a, ins, c.k, _p);
      const rim = Math.pow(rr, 3), nn = sqrt(max(0, 1 - rim * rim)), st = cos(th) * rim;
      M.v(_p[0], c.y0 + v, _p[1], _p[2] * sg * nn - _p[3] * st, sin(th) * rim, _p[3] * sg * nn + _p[2] * st, s, v, c.seed, 1 - side);
    }
    M.grid(i0, nv + 1, nu + 1, !side);
  }
}
// its section by the cut at height y: the envelope's outline with the middle line (aE: 0 at the edge, 1 inside)
export function plateCap(M, o, c, y, n) {
  const v = y - c.y0, f = 1 - (v / c.hw) ** 2;
  if (f <= 0.03) return false;
  const sm = c.hl * sqrt(f) * 0.995, i0 = M.n;
  for (const t of [0, 0.5, 1]) for (let j = 0; j <= n; j++) {
    const s = -sm * cos(PI * j / n), [a, ins, e] = platePoint(c, o, s, v, t);
    o.at(a, ins, c.k, _p);
    M.v(_p[0], y, _p[1], 0, 1, 0, s, (0.5 - t) * c.T * e, c.seed, c.hl, t === 0.5 ? min(1, e * 1.3) : 0);
  }
  M.grid(i0, 3, n + 1);
  return true;
}
// the plastid of the dive: the same shape as the envelope of the nanometre model
export function plastidGeometry(seed) {
  const geo = new THREE.SphereGeometry(1, 64, 40), p = geo.attributes.position, n = p.count;
  const U = new Float32Array(n * 2), S = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const q = plastidPoint(p.getX(i), p.getY(i), p.getZ(i));
    U[i * 2] = q[0] * 1e-3; U[i * 2 + 1] = q[2] * 1e-3; S[i * 2] = seed;
    p.setXYZ(i, q[0] * 1e-3, q[1] * 1e-3, q[2] * 1e-3);
  }
  geo.setAttribute('aU', new THREE.BufferAttribute(U, 2)); geo.setAttribute('aS', new THREE.BufferAttribute(S, 2));
  geo.computeVertexNormals();
  return geo;
}

// ------------------------------------------------------------------ other organelles
function merged(P, N, I) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
  return g;
}
// a dictyosome: five stacked cisternae, slightly curved, and the vesicles that bud from their rims
export function golgiGeometry() {
  const P = [], N = [], I = [];
  const push = (geo) => { const o = P.length / 3; P.push(...geo.attributes.position.array); N.push(...geo.attributes.normal.array); for (const v of geo.index.array) I.push(v + o); };
  for (let k = 0; k < 5; k++) {
    const g = new THREE.SphereGeometry(1, 20, 10), p = g.attributes.position, R = 0.44 - 0.035 * abs(k - 1.5);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * R, z = p.getZ(i) * R; p.setXYZ(i, x, p.getY(i) * 0.022 + (k - 2) * 0.072 + (x * x + z * z) * 0.55, z); }
    g.computeVertexNormals(); push(g);
  }
  for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.46 + 0.07 * sin(k * 5); push(new THREE.SphereGeometry(0.038, 8, 6).translate(cos(a) * r, (k % 5 - 2) * 0.075 + 0.11, sin(a) * r)); }
  return merged(P, N, I);
}
// thin tubes of radius r along many polylines
export function tubes(lines, r, n = 5) {
  const P = [], N = [], I = [], d = new V3(), a = new V3(), b = new V3();
  for (const L of lines) {
    const o = P.length / 3;
    L.forEach((p, i) => {
      d.subVectors(L[min(L.length - 1, i + 1)], L[max(0, i - 1)]).normalize();
      if (abs(d.y) > 0.9) a.set(1, 0, 0); else a.set(0, 1, 0);
      a.cross(d).normalize(); b.crossVectors(d, a);
      for (let k = 0; k < n; k++) { const c = cos(k / n * TAU), s = sin(k / n * TAU), x = a.x * c + b.x * s, y = a.y * c + b.y * s, z = a.z * c + b.z * s; P.push(p.x + x * r, p.y + y * r, p.z + z * r); N.push(x, y, z); }
    });
    for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < n; k++) { const q = o + i * n + k, w = o + i * n + (k + 1) % n; I.push(q, w, q + n, w, w + n, q + n); }
  }
  return merged(P, N, I);
}
// two guard cells around the pore, ~20 µm long: each a tube bent along half an ellipse. Built closed;
// D collects how far each vertex moves when they swell and bow apart (attribute aO)
export function guardPair(M, s, rot, seeds, D) {
  const cr = cos(rot), sr = sin(rot), n = 18, m = 14;
  for (const side of [1, -1]) {
    const i0 = M.n, seed = seeds[side > 0 ? 0 : 1];
    for (let i = 0; i <= n; i++) {
      const t = PI * i / n, r = 2.5 + 0.55 * sin(t), cx = cos(t) * 7.2, cz = side * sin(t) * 3.12, dz = side * sin(t) * 1.75;
      let nx = cos(t) * 3.75, nz = side * sin(t) * 7.2; const l = hypot(nx, nz) || 1; nx /= l; nz /= l;
      for (let j = 0; j <= m; j++) {
        const a = j / m * TAU, u = cos(a), v = sin(a), x = cx + nx * u * r, z = cz + nz * u * r;
        M.v(s.x + x * cr - z * sr, s.y + v * r * 0.95, s.z + x * sr + z * cr, (nx * cr - nz * sr) * u, v, (nx * sr + nz * cr) * u, j / m * 5, i / n * 18, seed, 5);
        D.push(-dz * sr, 0, dz * cr);
      }
    }
    M.grid(i0, n + 1, m + 1, side > 0);
  }
}
// matrix of a unit shape with its y axis along a -> b
export function placeAlong(m4, a, b, rx, rz, extra = 0) {
  const d = b.clone().sub(a), L = d.length();
  return m4.compose(a.clone().add(b).multiplyScalar(0.5), new Q4().setFromUnitVectors(UP, d.normalize()), new V3(rx, L + extra, rz));
}
