// The lower face of the leaf, where the stomata are: one stoma per cell of a jittered lattice (so the
// density is exact), drawn by the blade shader (STOMA_GLSL) and found here at the same places, and
// the gases that cross the open pores.
import * as THREE from 'three';
import { jitterTable, JIT_N } from './rng.js';
import { leafModel, minorVein, world, normal, thickness, halfWidth, midribHalf, LB, XC } from './leafmodel.js';
import { PORE } from './day.js';

const { floor, hypot, abs, cos, sin, PI } = Math;
export const STOMATA_MM2 = 400;                      // measured in diploid Rangpur lime (Allario et al. 2011)
const ST = 1 / Math.sqrt(STOMATA_MM2);               // mm between the stomata of the lattice (50 µm)
const OX = 37, OY = 91;

// needs jitAt (VEIN_GLSL) and uVein; p in leaf mm
export const STOMA_GLSL = `
uniform float uPore; uniform float uPx;
vec2 stomaAt(ivec2 c) { return (vec2(c) + 0.5 + (jitAt(c + ivec2(${OX}, ${OY})) - 0.5) * 0.5) * ${ST.toFixed(6)}; }
// the stomata around p (the cells are pushed aside by all of them); s1, c1: the nearest and its lattice cell
void stomataAround(vec2 p, out vec2 s1, out ivec2 c1, out vec2 A[9]) {
  ivec2 n = ivec2(floor(p / ${ST.toFixed(6)})); float d1 = 1e9; s1 = vec2(1e6); c1 = n; int k = 0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    ivec2 c = n + ivec2(i, j); vec2 s = stomaAt(c); float d = dot(p - s, p - s);
    A[k++] = s; if (d < d1) { d1 = d; s1 = s; c1 = c; }
  }
}
// signed distance (first order) to an ellipse
float ellD(vec2 r, vec2 ab) { float f = length(r / ab); return f * (f - 1.0) / max(1e-4, length(r / (ab * ab))); }
// pavement cells: long polygons in rows, pushed aside by the stomata. x: distance to the wall (mm), yz: which cell; n: towards that wall
vec3 pavement(vec2 p, vec2 A[9], out vec2 wn) {
  const vec2 C = vec2(0.0215, 0.0125); const float PUSH = 0.0155;
  ivec2 n = ivec2(floor(p / C)); vec2 S[25]; float md = 1e9; int k = 0, mk = 0; ivec2 id = n;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    ivec2 c = n + ivec2(i, j); vec2 s = (vec2(c) + 0.5 * vec2(float(c.y & 1), 0.0) + jitAt(c) * 0.8) * C;
    for (int q = 0; q < 9; q++) { vec2 a = s - A[q]; float l = dot(a, a); if (l < PUSH * PUSH) { s = A[q] + a * PUSH / max(sqrt(l), 1e-5); break; } }
    S[k] = s - p; float d = dot(S[k], S[k]); if (d < md) { md = d; mk = k; id = c; }
    k++;
  }
  md = 1e9; vec2 m = S[mk];
  for (int q = 0; q < 25; q++) { vec2 e = S[q] - m; if (dot(e, e) > 1e-9) { e = normalize(e); float d = dot(0.5 * (m + S[q]), e); if (d < md) { md = d; wn = e; } } }
  return vec3(md, vec2(id));
}
`;

// the same stomata, here
function stomaAt(i, j) {
  const J = jitterTable(), k = (((j + OY) & (JIT_N - 1)) * JIT_N + ((i + OX) & (JIT_N - 1))) * 2;
  return [(i + 0.5 + (J[k] - 0.5) * 0.5) * ST, (j + 0.5 + (J[k + 1] - 0.5) * 0.5) * ST];
}
const clear = (x, y) => {
  const M = leafModel(), v = M.segIndex.nearest(x, y, 0.3, 3);
  return x > 4 && x < LB - 4 && abs(y) > midribHalf(x) + 0.4 && abs(y) < halfWidth(x) - 0.6 && minorVein(x, y).d > 0.03 && (!v || v.d - v.r > 0.12)
    && M.glandIndex.inBox(x - 0.3, y - 0.3, x + 0.3, y + 0.3).every((g) => hypot(g.x - x, g.y - y) > g.r + 0.03);
};
export function stomataNear(x, y, R) {
  const out = [], i0 = floor((x - R) / ST), i1 = floor((x + R) / ST), j0 = floor((y - R) / ST), j1 = floor((y + R) / ST);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const [a, b] = stomaAt(i, j), d = hypot(a - x, b - y); if (d < R && minorVein(a, b).edge > 0.021) out.push({ x: a, y: b, d }); }
  return out.sort((a, b) => a.d - b.d);
}
// the stoma to look at: the nearest one to x, y that is away from veins and glands
export function underSite(x, y) {
  for (let R = 0.3; R < 4; R *= 1.7) { const s = stomataNear(x, y, R).find((q) => clear(q.x, q.y)); if (s) return s; }
  return null;
}
export function lowerPoint(x, y, out = 0) {
  const p = world(x, y), n = normal(x, y), t = -thickness(x, y)[1] - out;
  return new THREE.Vector3(p[0] + n[0] * t, p[1] + n[1] * t, p[2] + n[2] * t);
}

// the point of the leaf (x, y in leaf mm) whose lower surface is at T
export function lowerLeaf(T) {
  let x = T.x + XC, y = -T.z;
  for (let k = 0; k < 5; k++) { const p = lowerPoint(x, y); x += T.x - p.x; y -= T.z - p.z; }
  const X = Math.min(LB - 0.2, Math.max(0.2, x)), w = halfWidth(X);
  return [X, Math.min(w, Math.max(-w, y))];
}

// CO2 going in and water vapour coming out of the stomata around the view
const PER = 26;
export class UnderGas {
  constructor(scene) {
    const n = 14 * PER, C = new Float32Array(n * 3);
    this.L = [];
    for (let i = 0; i < n; i++) {
      const out = i % 8 > 1, h = (k) => { const v = sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - floor(v); };
      C.set(out ? [0.35, 0.66, 1.0] : [1.0, 0.8, 0.42], i * 3);
      this.L.push({ out, ph: h(1), a: h(2) * 2 * PI, r: 0.004 + 0.014 * h(3), sp: 0.16 + 0.14 * h(4) });
    }
    const geo = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    geo.setAttribute('position', this.pos); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const m = new THREE.PointsMaterial({ size: 0.0021, vertexColors: true, transparent: true, depthWrite: false });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat rd = length(gl_PointCoord - 0.5) * 2.0; if (rd > 1.0) discard; diffuseColor.a *= 1.0 - smoothstep(0.75, 1.0, rd);'); };
    this.points = new THREE.Points(geo, m); this.points.frustumCulled = false; this.points.visible = false; this.points.renderOrder = 6;
    scene.add(this.points);
    this.at = null; this.S = [];
  }
  // x, y: leaf mm at the centre of the view; a: 0..1 how visible
  update(x, y, a, time) {
    a *= Math.min(1, Math.max(0, (PORE.value - 0.08) * 5));
    this.points.visible = a > 0.01;
    if (!this.points.visible) return;
    this.points.material.opacity = a;
    if (!this.at || hypot(this.at[0] - x, this.at[1] - y) > 0.015) {
      this.at = [x, y];
      this.S = stomataNear(x, y, 0.12).slice(0, 14).map((s) => { const n = normal(s.x, s.y), N = new THREE.Vector3(n[0], n[1], n[2]), u = new THREE.Vector3(1, 0, 0).cross(N).normalize(); return { p: lowerPoint(s.x, s.y), N, u, v: u.clone().cross(N) }; });
    }
    this.points.geometry.setDrawRange(0, this.S.length * PER);
    const q = new THREE.Vector3();
    for (let i = 0; i < this.S.length * PER; i++) {
      const s = this.S[floor(i / PER)], p = this.L[i], t = (p.ph + time * p.sp) % 1, u = p.out ? t : 1 - t, r = p.r * u * u;
      q.copy(s.p).addScaledVector(s.N, -0.0006 - 0.020 * u).addScaledVector(s.u, cos(p.a) * r).addScaledVector(s.v, sin(p.a) * r);
      this.pos.setXYZ(i, q.x, q.y, q.z);
    }
    this.pos.needsUpdate = true;
  }
}
