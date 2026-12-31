// The histological section of the leaf: where the cutting plane crosses the blade, a strip of
// geometry joins the adaxial and the abaxial faces, and a shader draws the tissues of a fresh,
// unstained transverse section as seen in a brightfield microscope (chlorophyll green, walls
// colourless, oil yellowish), in micrometres: cuticle, epidermis, crystal idioblasts, two palisade
// layers, spongy mesophyll with air spaces, stomata with their substomatal chambers, vascular
// bundles with sheath and extensions, the midrib (collenchyma, fibre ring, xylem, phloem) and
// the oil glands. Veins and glands come from the leaf model, so the section is that of this leaf.
import { trAll } from './i18n.js';
import { SICK } from './day.js';
import * as THREE from 'three';
import { LB, WH, XC, halfWidth, height, normal, thickness, world, leafModel, midribHalf, VEIN_GLSL, MOTTLE_GLSL, RIB_U, MINOR_R, GLAND_CELL, SHEATH, LINING, EPI_CELL } from './leafmodel.js';

const V3 = THREE.Vector3;
const { abs, min, max, sqrt, hypot } = Math;
const MAXV = 96, MAXG = 48;

// cuticles, µm: ~1 on the upper face of sour orange grown in a greenhouse (Jetter & Riederer 2016), thicker in full sun
// (Bernardi et al. 2026, sweet orange); the lower one is an estimate
export const CUTICLE = 1.5, CUTICLE_AB = 1;
// lamina layers (µm from the adaxial surface; the spongy layer fills what remains)
export const LAYERS = trAll([
  { key: 'cuticle', name: 'Cutícula adaxial', top: 0, bottom: CUTICLE },
  { key: 'epi', name: 'Epiderme adaxial', top: CUTICLE, bottom: 19 },
  { key: 'pal1', name: 'Parênquima paliçádico (1ª camada)', top: 19, bottom: 54 },
  { key: 'pal2', name: 'Parênquima paliçádico (2ª camada)', top: 54, bottom: 88 },
  { key: 'spongy', name: 'Parênquima lacunoso', top: 88, bottom: -15 },
  { key: 'epiAb', name: 'Epiderme abaxial (com estômatos)', top: -15, bottom: -CUTICLE_AB },
  { key: 'cuticleAb', name: 'Cutícula abaxial', top: -CUTICLE_AB, bottom: 0 },
]);
export function layerAt(dUm, thUm) {
  for (const l of LAYERS) {
    const t = l.top < 0 || (l.top === 0 && l.key === 'cuticleAb') ? thUm + l.top : l.top;
    const b = l.bottom <= 0 && l.key !== 'cuticle' ? thUm + l.bottom : l.bottom;
    if (dUm >= t && dUm < b) return l;
  }
  return null;
}

const FRAG = /* glsl */`
precision highp float;
varying float vS, vD, vTh, vMidU, vMidW;
varying vec2 vLeaf;
uniform vec4 uVeins[${MAXV}]; uniform int uNV;     // s (µm), radius (µm), order, elongation
uniform vec4 uGlands[${MAXG}]; uniform int uNG;    // s (µm), depth of centre (µm), radius in the section (µm), side
uniform vec3 uBlock;                               // s0, s1, k: where the 3D tissue block takes over
uniform float uLight, uSick;
${VEIN_GLSL}${MOTTLE_GLSL}
float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// 1D cells of jittered width along s: returns (local position from the left wall, width, cell id)
vec3 cells1(float s, float w, float seed) {
  float k = floor(s / w);
  float b0 = (k + 0.5 * (h1(k + seed) - 0.5)) * w;
  if (s < b0) { k -= 1.0; b0 = (k + 0.5 * (h1(k + seed) - 0.5)) * w; }
  float b1 = (k + 1.0 + 0.5 * (h1(k + 1.0 + seed) - 0.5)) * w;
  return vec3(s - b0, b1 - b0, k);
}
// 2D Voronoi: (distance to the border, distance to the seed, cell id hash)
vec3 voro(vec2 p, float sc, float seed) {
  vec2 q = p / sc, n = floor(q), f = q - n;
  float md = 8.0; vec2 mr = vec2(0.0), mg = vec2(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)); vec2 o = vec2(h2(n + g + seed), h2(n + g + seed + 19.7)) * 0.8 + 0.1;
    vec2 r = g + o - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  float bd = 8.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j)); vec2 o = vec2(h2(n + g + seed), h2(n + g + seed + 19.7)) * 0.8 + 0.1;
    vec2 r = g + o - f; vec2 e = r - mr;
    if (dot(e, e) < 1e-5) continue;
    bd = min(bd, dot(0.5 * (mr + r), normalize(e)));
  }
  return vec3(bd * sc, sqrt(md) * sc, h2(n + mg + seed + 3.3));
}

// living cells rounded and joined in chains: p in µm, sc: width and height of the lattice cell; returns (depth inside the cell, < 0 in the air between
// them; cell id), the vector to its seed, and its two nearest walls: normal (outwards), distance; w1.w: a number of
// that wall. Each pair of neighbours either touches or is held apart
vec2 chain(vec2 p, vec2 sc, float seed, out vec2 c, out vec4 w1, out vec3 w2) {
  vec2 q = p / sc, n = floor(q), f = q - n;
  float md = 8.0; vec2 mr = vec2(0.0), mg = vec2(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)); vec2 o = vec2(h2(n + g + seed), h2(n + g + seed + 19.7)) * 0.6 + 0.2;
    vec2 r = g + o - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  float id = h2(n + mg + seed + 3.3), sum = 0.0;
  w1 = vec4(1.0, 0.0, 1e3, 0.0); w2 = vec3(1.0, 0.0, 1e3);
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j)); vec2 o = vec2(h2(n + g + seed), h2(n + g + seed + 19.7)) * 0.6 + 0.2;
    vec2 r = g + o - f; vec2 e = r - mr;
    if (dot(e, e) < 1e-5) continue;
    float pair = fract((id + h2(n + g + seed + 3.3)) * 7.13);
    float gap = pair < 0.47 ? 0.0 : 0.3 + 2.8 * pair;                    // touching, or apart
    vec2 nn = e / sc; float l = length(nn), dd = dot(0.5 * (mr + r), e) / l - gap;   // µm to that side
    if (dd < w1.z) { w2 = w1.xyz; w1 = vec4(nn / l, dd, pair); } else if (dd < w2.z) w2 = vec3(nn / l, dd);
    sum += exp(-0.5 * dd);                                               // a smooth minimum: no corners
  }
  c = mr * sc;
  return vec2(-log(sum) / 0.5, id);
}
// A cut along a bundle shows its cells lengthwise. axial: position along the bundle (µm); al: how much of
// it a step along the cut covers (0 across the bundle, 1 along it). The distance to the end wall of a cell of length len
float ends(float axial, float al, float len, float id) {
  if (al < 0.12) return 1e3;
  float f = fract(axial / len + h1(id * 57.0) * 9.0);
  return min(f, 1.0 - f) * len / al;
}

const vec3 WALL = vec3(0.80, 0.84, 0.72);      // cellulose walls (colourless, slightly refractive)
const vec3 LUMEN = vec3(0.90, 0.93, 0.86);     // vacuolated cells, nearly clear
const vec3 CHL = vec3(0.16, 0.46, 0.10);       // chloroplasts
const vec3 AIR = vec3(0.30, 0.35, 0.28);       // intercellular air spaces
const vec3 CUT = vec3(0.86, 0.80, 0.46);       // cuticle
const float KU = ${CUTICLE.toFixed(1)}, KL = ${CUTICLE_AB.toFixed(1)};      // its thickness above and below
const vec3 LIGNIN = vec3(0.93, 0.90, 0.70);    // lignified walls (xylem, fibres)
const vec3 OIL = vec3(0.96, 0.90, 0.52);

float px;                                      // µm per pixel
float edge(float d, float w) { return 1.0 - smoothstep(w, w + max(px, 0.15), d); }
float detail() { return 1.0 - smoothstep(1.2, 5.0, px); }

// greening: starch grains, colourless with a darker outline, ~sc apart
vec3 starch(vec3 c, vec2 p, float sc, float k) {
  vec3 v = voro(p, sc, 83.0);
  float r = v.y / sc, on = k * step(0.25, v.z);
  c = mix(c, vec3(0.50, 0.50, 0.44), on * (1.0 - smoothstep(0.40, 0.48, r)) * 0.8);
  return mix(c, vec3(0.99, 0.98, 0.94), on * (1.0 - smoothstep(0.28, 0.36, r)));
}
// phloem: sieve tubes and companion cells. With greening it collapses: flattened cells, thick
// brownish walls, callose in some of them (bluish, as in the opened vein: illustrative)
vec3 phloem(vec2 r, float sc, float axial, float al) {
  vec3 v = voro(r, sc, 13.0);
  float comp = step(0.6, v.z);                                 // companion cells: shorter, full of cytoplasm
  vec3 c = mix(mix(vec3(0.66, 0.70, 0.64), vec3(0.55, 0.58, 0.60), comp), WALL * 0.75, edge(v.x, 0.38));
  float en = ends(axial, al, comp > 0.5 ? 39.0 : 79.0, v.z);
  // the end wall of a sieve tube is a plate with pores; a companion cell just ends
  float plate = comp > 0.5 ? edge(en, 0.3) : edge(en, 0.55) * mix(1.0, 0.55 + 0.45 * step(0.45, fract(v.x / 0.8)), detail());
  c = mix(c, comp > 0.5 ? WALL * 0.75 : vec3(0.86, 0.87, 0.80), plate);
  if (uSick > 0.0) {
    vec2 q = r + 1.6 * sin(r.yx / 7.0);
    v = voro(q, sc * 1.5, 13.0);
    vec3 k = mix(vec3(0.70, 0.64, 0.50), vec3(0.50, 0.42, 0.30), edge(v.x, sc * 0.22));
    if (v.z > 0.84) k = vec3(0.42, 0.60, 0.86);
    c = mix(c, starch(k, r, sc * 2.2, 0.7), uSick);
  }
  return c;
}

// a vacuolated cell: walls at the border, chloroplasts along them (n per µm of wall)
vec3 cellWithChl(float bd, float cd, float id, float chlDensity, float wallW) {
  vec3 c = mix(LUMEN, CHL, 0.14 * chlDensity) * (0.96 + 0.04 * h1(id));
  float ring = smoothstep(wallW + 0.4, wallW + 1.0, bd) * (1.0 - smoothstep(wallW + 2.6, wallW + 3.2, bd));
  c = mix(c, CHL * (0.85 + 0.3 * h1(id + 2.0)), ring * chlDensity);
  c = mix(c, WALL * 0.82, edge(bd, wallW));
  return c;
}

vec3 palisade(float s, float d, float top, float bot, float seed) {
  vec3 cc = cells1(s, 10.0, seed);
  float x = cc.x, w = cc.y, id = cc.z + seed;
  float gap = 0.5 + 0.7 * h1(id + 5.0);                       // narrow air spaces between the columns
  float hx = w * 0.5 - gap, cx = x - w * 0.5;
  // crystal idioblasts (first layer only): a rounded colourless cell just under the epidermis, with a
  // prismatic crystal of calcium oxalate; a shorter column goes on below it (Storey & Leigh 2004)
  if (seed < 12.0 && h1(id + 13.0) < 0.07) {
    if (d < top + 17.0) {
      float iy = d - (top + 8.5);
      vec2 iq = abs(vec2(cx, iy)) - vec2(hx - 3.5, 4.4);
      float io = length(max(iq, 0.0)) + min(max(iq.x, iq.y), 0.0) - 3.5;
      if (io > 0.0) return AIR;
      vec3 ic = mix(LUMEN, vec3(0.88, 0.92, 0.84), 0.5);
      float hex = max(abs(cx) * 0.866 + abs(iy) * 0.5, abs(iy)) - min(3.8, hx - 1.2);
      ic = mix(ic, vec3(0.97, 0.98, 1.0), 1.0 - smoothstep(-0.4, 0.2, hex));
      ic = mix(ic, vec3(0.45, 0.48, 0.5), edge(abs(hex), 0.35) * detail());
      return mix(ic, WALL * 0.8, edge(-io, 0.45) * detail());
    }
    top += 17.0;
  }
  float yy = d - (top + bot) * 0.5, hy = (bot - top) * 0.5 - 0.6;
  // rounded column: distance to its outline
  vec2 q = abs(vec2(cx, yy)) - vec2(hx - 2.5, hy - 2.5);
  float out_ = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 2.5;
  if (out_ > 0.0) return AIR;
  float bd = -out_;
  vec3 c = mix(LUMEN, CHL, 0.22) * (0.95 + 0.05 * h1(id));
  // chloroplasts: discs ~5 x 2 µm along the anticlinal walls. They cover a third of the wall (plastid.js), but a fresh
  // section is about a cell thick, and along its walls show the ones of more than one depth: 1 - (1 - 0.32)^2, ~54%
  float side = hx - abs(cx);
  float along = mod(yy + h1(id + 3.0 * step(0.0, cx)) * 9.2, 9.2) - 4.6;
  vec2 e = vec2((side - 1.6) / 1.25, along / 2.7);
  float chl = 1.0 - smoothstep(0.85, 1.0, length(e));
  // grana: tiny darker dots inside each chloroplast, visible close up
  vec2 gq = vec2(cx, yy) * vec2(2.2, 1.7), gc = floor(gq);
  float gr = step(0.45, h2(gc + id)) * (1.0 - smoothstep(0.24, 0.40, length(fract(gq) - 0.5))) * (1.0 - smoothstep(0.15, 0.5, px));
  c = mix(c, CHL * (1.0 - 0.35 * gr), chl);
  c = mix(c, vec3(0.97, 0.97, 0.90), uSick * (1.0 - smoothstep(0.42, 0.56, length(e))));   // greening: a large starch grain in each
  // a nucleus in some cells, against a wall
  if (h1(id + 7.0) < 0.3) {
    float ny = (h1(id + 8.0) - 0.5) * (hy - 4.0) * 1.4;
    float nd = length(vec2((cx - sign(h1(id + 9.0) - 0.5) * (hx - 3.2)) / 2.6, (yy - ny) / 3.4));
    c = mix(c, vec3(0.62, 0.60, 0.66), 1.0 - smoothstep(0.88, 1.0, nd));
    c = mix(c, vec3(0.42, 0.38, 0.48), 1.0 - smoothstep(0.3, 0.42, nd));
  }
  return mix(c, WALL * 0.8, edge(bd, 0.45) * detail());
}

vec3 epidermis(float s, float d, float top, float bot, float w, float seed, bool abaxial) {
  vec3 cc = cells1(s, w, seed);
  float x = cc.x, cw = cc.y, id = cc.z + seed;
  float bd = min(min(x, cw - x), min(d - top, bot - d));
  vec3 c = mix(LUMEN, vec3(0.88, 0.92, 0.84), 0.5);
  // outer periclinal wall thicker, under the cuticle
  float outer = abaxial ? bot - d : d - top;
  c = mix(c, WALL * 0.85, edge(outer, 1.6) * detail());
  c = mix(c, WALL * 0.8, edge(bd, 0.5) * detail());
  return c;
}

vec3 spongy(float s, float d) {
  // smooth, wide and flat cells in chains, with arms toward the neighbours they touch. The lattice gives them ~39 x 17 µm
  // and ~510 µm2, with ~29% of air: the cell of the tissue block (tissue.js), 518 +- 32 µm2 and 28-29% of air in
  // Rangpur lime (Allario et al. 2011). The rows wave a little, or they would look like bricks.
  const vec2 SC = vec2(40.0, 18.0);
  vec2 to; vec4 w1; vec3 w2; vec2 v = chain(vec2(s, d + 4.5 * sin(s / 43.0) + 2.5 * sin(s / 17.0 + d / 40.0)), SC, 41.0, to, w1, w2);
  float bd = v.x, id = v.y * 91.0;
  if (bd < 0.0) return AIR;
  vec3 c = mix(LUMEN, CHL, 0.10) * (0.96 + 0.04 * h1(id));
  // chloroplasts: flattened against the wall, one row
  // (evenly spaced along each wall, as sparse as those of the palisade; those that would fall in the corner with the next wall are left out)
  vec2 tg = vec2(-w1.y, w1.x); float pitch = 7.2 + 1.4 * h1(w1.w * 57.0 + id);
  float off = (fract(dot(-to, tg) / pitch + h1(w1.w * 91.0 + id)) - 0.5) * pitch;
  vec2 e = vec2((bd - 1.75) / 1.15, off / 2.3);
  float chl = (1.0 - smoothstep(0.82, 1.0, length(e))) * step(1.3, w2.z - dot(w1.xy * (bd - 1.75) - tg * off, w2.xy) - 2.1 * abs(dot(tg, w2.xy)));
  float far = smoothstep(0.7, 1.6, px);                        // farther away the row blurs into a band
  chl = mix(chl, 0.5 * smoothstep(0.4, 1.0, bd) * (1.0 - smoothstep(2.6, 3.4, bd)), far);
  c = mix(c, CHL * (0.88 + 0.24 * h1(id + 2.0)), chl);
  if (h1(id + 7.0) < 0.3) {                                      // a nucleus
    float nd = length((to - 2.2 * vec2(h1(id + 8.0) - 0.5, h1(id + 9.0) - 0.5)) / vec2(3.0, 2.3));
    c = mix(c, vec3(0.62, 0.60, 0.66), (1.0 - smoothstep(0.88, 1.0, nd)) * step(3.0, bd));
  }
  c = mix(c, WALL * 0.80, edge(bd, 0.40));
  if (uSick > 0.0) c = starch(c, vec2(s, d), 3.4, uSick * (1.0 - smoothstep(3.4, 4.4, bd)) * smoothstep(0.6, 1.2, bd));
  return c;
}

// the stoma of the stretch k of the section, 50 µm each (~400 per mm² of the abaxial epidermis): where it is; true if the plane cuts one
bool stomaOf(float k, out float s0) { s0 = (k + 0.25 + 0.5 * h1(k + 77.0)) * 50.0; return h1(k + 31.0) <= 0.40; }

// the smaller crystal idioblasts under the lower side of the spongy tissue, on the epidermis and away from the substomatal
// chambers (Storey & Leigh 2004; Coutinho et al. 2026). a: 1 where there is one
vec4 lowIdioblast(float s, float d, float spBot) {
  float k = floor(s / 40.0), x0 = (k + 0.3 + 0.4 * h1(k + 53.0)) * 40.0, r = 5.0 + 0.8 * h1(k + 61.0), s0;
  vec2 q = vec2(s - x0, d - (spBot - r));
  float io = length(q / vec2(1.12, 1.0)) - r;
  if (h1(k + 59.0) > 0.30 || io > 0.8) return vec4(0.0);
  for (int i = -1; i <= 1; i++) if (stomaOf(floor(x0 / 50.0) + float(i), s0) && abs(x0 - s0) < 22.0) return vec4(0.0);
  if (io > 0.0) return vec4(AIR, 1.0);
  vec3 c = mix(LUMEN, vec3(0.88, 0.92, 0.84), 0.5);
  float hex = max(abs(q.x) * 0.866 + abs(q.y) * 0.5, abs(q.y)) - 2.3;
  c = mix(c, vec3(0.97, 0.98, 1.0), 1.0 - smoothstep(-0.4, 0.2, hex));
  c = mix(c, vec3(0.45, 0.48, 0.5), edge(abs(hex), 0.3) * detail());
  return vec4(mix(c, WALL * 0.8, edge(-io, 0.45) * detail()), 1.0);
}

vec3 stomaLayer(float s, float d, float th, inout bool hit) {
  float k = floor(s / 50.0), s0;
  if (!stomaOf(k, s0) || abs(s - s0) > 13.0) { hit = false; return vec3(0.0); }
  hit = true;
  float dy = d - (th - 9.0), dx = s - s0;
  vec3 c = AIR * 0.85;
  for (int i = 0; i < 2; i++) {
    float sx = i == 0 ? -5.6 : 5.6;
    float g = length(vec2((dx - sx) / 5.4, dy / 5.0));
    if (g < 1.0) {
      c = vec3(0.78, 0.86, 0.72);
      float r = length(vec2(dx - sx, dy));
      float ang = fract(atan(dy, dx - sx) * 1.6 + h1(k + float(i)));
      if (r > 1.6 && r < 3.8 && ang < 0.5) c = mix(c, CHL, 0.85);        // guard cells have chloroplasts
      c = mix(c, WALL * 0.6, edge(1.0 - g, 0.12));
      // thick inner (ventral) walls, the ledges around the pore
      if (abs(dx) < 3.2 && abs(dy) < 3.6) c = mix(c, WALL * 0.75, 0.7);
    }
  }
  return c;
}

// xylem seen lengthwise: rings and helices of lignin on the wall of the vessels, open from one element to the
// next through a rim (simple perforation plate); the narrow cells have pitted walls and closed ends
vec3 lignified(vec3 c, vec3 v, float axial, float al, float len) {
  if (al < 0.12) return c;
  float en = ends(axial, al, v.z > 0.45 ? len : 78.0, v.z), t = axial / (v.z > 0.75 ? 3.6 : 2.5) + h1(v.z * 31.0);
  if (v.z > 0.45) {
    float k = abs(fract(t + (v.z > 0.75 ? 0.0 : v.x * 0.16)) - 0.5) * 2.0;
    c = mix(c, LIGNIN * 0.80, smoothstep(0.52, 0.68, k) * 0.75 * al * (1.0 - smoothstep(0.5, 1.6, px)));
    return mix(c, LIGNIN * 0.86, edge(en, 0.7) * (1.0 - smoothstep(1.2, 1.9, v.x)));   // the rim
  }
  float pit = 1.0 - smoothstep(0.5, 0.75, length(vec2((fract(t) - 0.5) * 2.5, v.x - 1.5) / vec2(0.8, 0.5)));
  c = mix(c, LIGNIN * 0.62, pit * al * detail());
  return mix(c, LIGNIN * 0.9, edge(en, 0.7));
}
// a vascular bundle crossing the section: xylem toward the adaxial side, phloem beneath,
// a sheath of large parenchyma cells; larger veins also get fibre caps
vec3 bundle(vec2 r, float R, float order, float axial, float al, out float inside) {
  float q = length(r) / R;
  inside = 1.0 - step(1.0, q);
  if (q >= 1.0) return vec3(0.0);
  vec3 c;
  if (q > 0.74) {
    float ang = atan(r.y, r.x), n = max(6.0, floor(6.283 * R / 9.0));
    float a = fract(ang / 6.283 * n), ring = (q - 0.74) / 0.26;
    float bd = min(min(a, 1.0 - a) * 6.283 * R / n, min(ring, 1.0 - ring) * R * 0.26);
    bd = min(bd, ends(axial, al, 29.0, floor(ang / 6.283 * n)));
    c = cellWithChl(bd, 0.0, floor(ang / 6.283 * n), 0.35, 0.45);
    if (order < 2.5 && R > 28.0 && abs(r.x) < R * 0.5) c = mix(c, LIGNIN, 0.6);   // fibre caps
  } else if (r.y < R * 0.06) {
    vec3 v = voro(r, 3.2, 7.0);                               // xylem: vessels and tracheids, lignified
    float lum = 1.0 - smoothstep(0.0, 0.9, v.x);
    c = mix(vec3(0.70, 0.74, 0.66), LIGNIN, edge(v.x, 0.7));
    c = mix(c, vec3(0.97, 0.97, 0.92), (1.0 - edge(v.x, 0.9)) * 0.6);
    c = lignified(c, v, axial, al, 120.0);
  } else {
    c = phloem(r, 2.2, axial, al);
  }
  return c;
}

vec3 gland(vec2 r, float R) {
  const float CW = ${GLAND_CELL.toFixed(1)}, SH = ${SHEATH.toFixed(1)}, LN = ${LINING.toFixed(1)};   // leafmodel.js: the same wall in every view
  float q = length(r), dep = R - q;                             // µm from the outside in
  if (dep > LN) {
    // the cavity: essential oil, with refraction rings at its rim
    float k = dep - LN;
    return mix(OIL * 0.92, OIL, smoothstep(0.0, 6.0, k)) - vec3(0.06, 0.08, 0.1) * edge(abs(k - 1.5), 0.6);
  }
  // the wall: layers of flattened cells, a thick-walled sheath outside and the secretory epithelium inside
  float ring = dep / CW, layer = floor(ring), n = max(8.0, floor(6.283 * R / 17.0));
  float turn = atan(r.y, r.x) / 6.283 * n + layer * 0.5, a = fract(turn), id = mod(floor(turn), n) + layer * 37.0;
  float bd = min(min(a, 1.0 - a) * 6.283 * q / n, min(fract(ring), 1.0 - fract(ring)) * CW);
  bool sheath = dep < SH;
  vec3 c = sheath ? vec3(0.82, 0.87, 0.72) : mix(vec3(0.84, 0.86, 0.70), vec3(0.92, 0.90, 0.72), (dep - SH) / (LN - SH));
  vec2 at = vec2((a - 0.5) * 6.283 * q / n, (fract(ring) - 0.5) * CW);
  if (sheath) c = mix(c, CHL, (1.0 - smoothstep(0.8, 1.0, length((at - vec2(3.0 * h1(id) - 1.5, 0.0)) / vec2(1.5, 0.7)))) * step(0.4, h1(id + 5.0)) * 0.8);   // small chloroplasts
  else c = mix(c, vec3(0.60, 0.58, 0.62), (1.0 - smoothstep(0.8, 1.0, length(at / vec2(1.9, 0.95)))) * step(0.35, h1(id + 9.0)));      // nuclei
  return mix(c, WALL * (sheath ? 0.68 : 0.75), edge(bd, sheath ? 0.55 : 0.3) * detail());
}

vec3 midrib(float lat, float d, float th, float hw, float axial, float al) {
  if (d < KU || d > th - KL) return CUT;
  float u = al > 0.6 ? axial : lat;                               // position along the cut
  if (d < 17.0) return epidermis(u, d, KU, 17.0, 13.0, 3.0, false);
  if (d > th - 15.0) return epidermis(u, d, th - 15.0, th - KL, 12.0, 5.0, true);
  float dc = th * 0.43, Rx = hw * 0.56, Ry = th * 0.31;
  vec2 e = vec2(lat / Rx, (d - dc) / Ry);
  float q = length(e);
  if (q < 1.0) {
    vec2 rr = vec2(lat, d - dc);
    // rings around the pith: xylem, cambium, phloem and an incomplete ring of fibres. The phloem and the fibres are
    // thicker beneath, and the ring of fibres has narrow gaps and a wide one on each side (Ammar et al. 2014)
    float low = smoothstep(-0.55, 0.75, e.y / max(q, 1e-3));
    float qp = mix(0.42, 0.30, low), qc = mix(0.72, 0.56, low), qf = mix(0.90, 0.87, low);
    if (q < qp) {                                                 // pith parenchyma
      vec3 v = voro(rr, 14.0, 5.0); v.x = min(v.x, ends(axial, al, 42.0, v.z)); vec3 c = cellWithChl(v.x, v.y, v.z * 50.0, 0.1, 0.5);
      return uSick > 0.0 ? starch(c, rr, 5.0, uSick * smoothstep(0.8, 1.6, v.x) * step(0.35, v.z)) : c;
    }
    if (q < qc) {                                               // xylem in radial files
      float ang = atan(e.y, e.x);
      vec2 pr = vec2(ang * length(rr), (q - qp) * Ry * 3.0);
      vec3 v = voro(pr, 5.0, 9.0);
      vec3 c = mix(vec3(0.72, 0.75, 0.66), LIGNIN, edge(v.x, 0.9));
      c = mix(c, vec3(0.97, 0.97, 0.92), (1.0 - edge(v.x, 1.4)) * step(0.45, v.z) * 0.55);
      return lignified(c, v, axial, al, 200.0);
    }
    if (q < qc + 0.03) return vec3(0.70, 0.74, 0.66);            // cambium
    if (q < qf) return phloem(rr, 3.0, axial, al);
    float fa = atan(e.y, e.x) * 9.0, fk = floor(fa);
    if (abs(e.y / q) < 0.17 + 0.05 * h1(floor(q * 40.0)) || (h1(fk + 3.0) < 0.4 && abs(fract(fa) - 0.5) < 0.07)) {   // the gaps: parenchyma
      vec3 v = voro(rr, 11.0, 29.0); v.x = min(v.x, ends(axial, al, 40.0, v.z)); return cellWithChl(v.x, v.y, v.z * 60.0, 0.15, 0.5);
    }
    vec3 v = voro(rr, 8.0, 21.0);                                // fibre ring (sclerenchyma)
    v.x = min(v.x, ends(axial, al, 700.0, v.z) * 0.06);          // long cells with tapered tips
    vec3 c = mix(vec3(0.97, 0.96, 0.88), LIGNIN * 0.92, edge(v.x, 2.3));     // thick walls, a narrow lumen
    return mix(c, LIGNIN * 0.62, edge(v.x, 0.25));                // the middle lamella between two fibres
  }
  // collenchyma under both epidermes, ground parenchyma in between (few chloroplasts)
  bool coll = d < 60.0 || d > th - 62.0;
  vec3 v = voro(vec2(coll ? lat : u, d), coll ? 9.0 : 24.0, coll ? 61.0 : 67.0);
  if (coll) v.x = min(v.x, ends(axial, al, 85.0, v.z));
  if (coll) return mix(vec3(0.86, 0.90, 0.80), WALL * 0.8, edge(v.x, 1.6) + 0.5 * edge(v.x, 2.6) * step(v.y, 3.0));
  if (v.x < 0.9) return AIR;
  return cellWithChl(v.x - 0.9, v.y, v.z * 70.0, 0.22, 0.5);
}

void main() {
  float s = vS, d = vD, th = vTh;
  px = max(fwidth(vS), 1e-3);
  float along = vLeaf.x * 1000.0, alM = clamp(length(vec2(dFdx(along), dFdy(along))) / max(length(vec2(dFdx(vS), dFdy(vS))), 1e-4), 0.0, 1.0);
  vec3 c;
  bool done = false;
  // oil glands cut by the plane
  for (int i = 0; i < ${MAXG}; i++) {
    if (i >= uNG) break;
    vec4 g = uGlands[i];
    vec2 r = vec2(s - g.x, d - g.y);
    if (dot(r, r) < g.z * g.z) { c = gland(r, g.z); done = true; break; }
  }
  // the mesophyll does not stop at the midrib in a straight line: its layers thin out over the side of it, the spongy one first
  // and the palisade last (the shape is an estimate). Depth it reaches here:
  float um = abs(vMidU), reach = um < 0.72 ? 0.0 : um < 0.88 ? mix(17.0, 88.0, (um - 0.72) / 0.16) : mix(88.0, th - 15.0, smoothstep(0.88, 1.0, um));
  bool mid = um < 1.0 && d > reach;
  if (!done && mid) { c = midrib(vMidU * vMidW, d, th, vMidW, along, alM); if (um > 0.73) c = mix(c, WALL * 0.8, edge(d - reach, 0.5) * detail()); done = true; }
  if (!done) {
    float spBot = th - 15.0, palBot = um < 1.0 ? reach : 88.0;
    // vascular bundles (veins of order 1-3 from the list, then the minor network)
    if (d > 19.0 && d < spBot) {
      for (int i = 0; i < ${MAXV}; i++) {
        if (i >= uNV) break;
        vec4 v = uVeins[i];
        float R = v.y, dv = R > 45.0 ? th * 0.47 : min(th * 0.5, 88.0 + R * 0.85);
        vec2 r = vec2((s - v.x) / v.w, d - dv);
        float ins;
        float al = sqrt(max(0.0, 1.0 - 1.0 / (v.w * v.w)));
        vec3 bc = bundle(r, R, v.z, (s - v.x) * al, al, ins);
        if (ins > 0.5) { c = bc; done = true; break; }
        // bundle sheath extensions of the larger veins: columns of colourless cells to both epidermes
        if (R > 28.0 && abs(r.x) < R * 0.42) {
          vec3 cc = cells1(d, 13.0, v.x);
          float bd = min(min(cc.x, cc.y - cc.x), R * 0.42 - abs(r.x));
          c = mix(LUMEN, WALL * 0.8, edge(bd, 0.5) * detail()); done = true; break;
        }
      }
      if (!done) {
        if (abs(vLeaf.y) > 0.25) {
          float dm = minorVein(vLeaf) * 1000.0;
          float R = ${(MINOR_R * 1000).toFixed(1)};
          if (dm < R * 1.05) {
            vec2 r = vec2(dm, d - (88.0 + R * 0.9));
            float ins; vec3 bc = bundle(r, R, 4.0, 0.0, 0.0, ins);
            if (ins > 0.5) { c = bc; done = true; }
          }
        }
      }
    }
    if (!done) {
      if (d < KU) c = CUT;
      else if (d < 19.0) c = epidermis(s, d, KU, 19.0, ${EPI_CELL.toFixed(1)}, 1.0, false);
      else if (d < 54.0) c = palisade(s, d, 19.0, max(25.0, min(54.0, palBot)), 11.0);
      else if (d < 88.0) c = palisade(s + 4.3, d, 54.0, max(60.0, min(88.0, palBot)), 23.0);
      else if (d < spBot) {
        // substomatal chambers: air pockets above the stomata
        float s0; bool st = stomaOf(floor(s / 50.0), s0) && length(vec2((s - s0) / 15.0, (d - (spBot - 8.0)) / 14.0)) < 1.0;
        vec4 id = lowIdioblast(s, d, spBot);
        c = id.a > 0.5 ? id.rgb : st ? AIR * 0.9 : spongy(s, d);
      } else if (d < th - KL) {
        bool hit;
        vec3 sc = stomaLayer(s, d, th, hit);
        c = hit ? sc : epidermis(s, d, spBot, th - KL, ${EPI_CELL.toFixed(1)}, 2.0, true);
      } else c = CUT;
    }
  }
  // the cuticles are thinner than a pixel from most distances: they are blended, or they would break into dots
  c = mix(c, CUT, max(1.0 - smoothstep(KU - 0.3 * px, KU + 0.6 * px, d), smoothstep(th - KL - 0.6 * px, th - KL + 0.3 * px, d)));
  // far away the cells are below a pixel: the layers keep their average colour
  float far = smoothstep(1.4, 5.0, px);
  if (far > 0.0) {
    vec3 avg = d < max(KU, 0.6 * px) || d > th - max(KL, 0.6 * px) ? CUT : d < 19.0 || d > th - 15.0 ? vec3(0.86, 0.9, 0.8) : d < 88.0 ? mix(LUMEN, CHL, 0.72) : mix(LUMEN, CHL, 0.5) * 0.88;
    if (mid) avg = mix(vec3(0.84, 0.88, 0.78), vec3(0.9, 0.88, 0.72), 0.4);
    c = mix(c, avg, far * 0.85);
  }
  // where the 3D tissue block takes over, the face recedes into dim tissue
  if (uBlock.z > 0.0 && s > uBlock.x && s < uBlock.y) c = mix(c, c * 0.18, uBlock.z);
  // greening: less chlorophyll, and much less in the yellow patches that the surface shows
  if (uSick > 0.0) {
    float green = clamp((c.g - max(c.r, c.b)) * 5.0, 0.0, 1.0);
    c = mix(c, vec3(c.g * 1.12 + 0.08, c.g * 1.05 + 0.05, c.b * 0.72), green * uSick * (0.15 + 0.8 * mottle(vLeaf)));
  }
  gl_FragColor = vec4(c * uLight, 1.0);
  #include <colorspace_fragment>
}
`;
const VERT = /* glsl */`
attribute float aS, aD, aTh, aMidU, aMidW;
attribute vec2 aLeaf;
varying float vS, vD, vTh, vMidU, vMidW;
varying vec2 vLeaf;
#include <common>
void main() {
  vS = aS; vD = aD; vTh = aTh; vMidU = aMidU; vMidW = aMidW; vLeaf = aLeaf;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
}
`;

// ------------------------------------------------------------------ the strip
// The mid-surface of the blade on a fine grid (~0.2 mm), cached; a cut extracts the curve where the
// plane crosses it (marching over the cells), keeps the piece through the point in focus, and
// builds the strip from the adaxial to the abaxial face along that curve.
const GX = 440, GS = 240;
export class Section {
  constructor(leaf) {
    this.leaf = leaf;
    const M = leafModel();
    this.M = M;
    // grid: x from 0 to LB, y = (j/GS*2 - 1) * halfWidth(x)
    const P = new Float64Array((GX + 1) * (GS + 1) * 3), Q = new Float64Array((GX + 1) * (GS + 1) * 2);
    const p = [0, 0, 0];
    for (let i = 0; i <= GX; i++) {
      const x = LB * i / GX, w = halfWidth(x);
      for (let j = 0; j <= GS; j++) {
        const y = (j / GS * 2 - 1) * w, k = i * (GS + 1) + j;
        world(x, y, p);
        P[k * 3] = p[0]; P[k * 3 + 1] = p[1]; P[k * 3 + 2] = p[2];
        Q[k * 2] = x; Q[k * 2 + 1] = y;
      }
    }
    this.P = P; this.Q = Q;
    this.uniforms = {
      uVeins: { value: Array.from({ length: MAXV }, () => new THREE.Vector4()) }, uNV: { value: 0 },
      uGlands: { value: Array.from({ length: MAXG }, () => new THREE.Vector4()) }, uNG: { value: 0 },
      uBlock: { value: new THREE.Vector3(0, 0, 0) }, uJit: { value: leaf.jitTex }, uLight: { value: 1 }, uSick: SICK,
    };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1;   // before the leaf: what lies behind the face is then not shaded (15 -> 5 ms per frame up close)
    this.mesh.visible = false;
    leaf.scene.add(this.mesh);
    this.applied = null;
    this.onChange = null;
  }

  reset() { this.applied = null; this.mesh.visible = false; }

  // plane through `point` with normal m (toward the viewer); only the part of the blade within R mm
  update({ point, m, R, own = true }) {
    const P = this.P, Q = this.Q, W = GS + 1;
    const dist = new Float64Array((GX + 1) * W);
    const mx = m.x, my = m.y, mz = m.z, c = m.x * point.x + m.y * point.y + m.z * point.z;
    for (let k = 0; k < dist.length; k++) dist[k] = P[k * 3] * mx + P[k * 3 + 1] * my + P[k * 3 + 2] * mz - c;
    // cells near the point: the grid is not uniform in y, so test the cell's own points
    const segs = [];
    const lerpPt = (a, b) => { const t = dist[a] / (dist[a] - dist[b]); return [Q[a * 2] + (Q[b * 2] - Q[a * 2]) * t, Q[a * 2 + 1] + (Q[b * 2 + 1] - Q[a * 2 + 1]) * t]; };
    const i0 = max(0, Math.floor((point.x + XC - R) / LB * GX)), i1 = min(GX - 1, Math.ceil((point.x + XC + R) / LB * GX));
    for (let i = i0; i <= i1; i++) for (let j = 0; j < GS; j++) {
      const a = i * W + j, b = a + W, cc = b + 1, d = a + 1;
      const neg = dist[a] < 0;
      if ((dist[b] < 0) === neg && (dist[cc] < 0) === neg && (dist[d] < 0) === neg) continue;   // nearly all of them
      // two triangles per cell: (a, b, c) and (a, c, d)
      for (const tri of [[a, b, cc], [a, cc, d]]) {
        const pts = [];
        for (let e = 0; e < 3; e++) {
          const u = tri[e], v = tri[(e + 1) % 3];
          if ((dist[u] < 0) !== (dist[v] < 0)) pts.push(lerpPt(u, v));
        }
        if (pts.length === 2) segs.push(pts[0], pts[1]);
      }
    }
    if (!segs.length) { this.applied = null; this.mesh.visible = false; this.onChange?.(); return; }
    // chain the segments into polylines (points are shared exactly between neighbouring triangles)
    const key = (p) => p[0].toFixed(6) + ',' + p[1].toFixed(6);
    const adj = new Map();
    for (let k = 0; k < segs.length; k += 2) {
      const ka = key(segs[k]), kb = key(segs[k + 1]);
      if (ka === kb) continue;
      if (!adj.has(ka)) adj.set(ka, { p: segs[k], n: [] });
      if (!adj.has(kb)) adj.set(kb, { p: segs[k + 1], n: [] });
      adj.get(ka).n.push(kb); adj.get(kb).n.push(ka);
    }
    // start from the point nearest to the one in focus
    const fx = point.x + XC, fy = -point.z;
    let start = null, bd = Infinity;
    for (const [k, v] of adj) { const d = hypot(v.p[0] - fx, v.p[1] - fy); if (d < bd) { bd = d; start = k; } }
    const walk = (from, prev) => {
      const out = [];
      let cur = from, last = prev;
      const seen = new Set([from]);
      for (;;) {
        const nx = adj.get(cur).n.find(n => n !== last && !seen.has(n));
        if (!nx) break;
        out.push(adj.get(nx).p); seen.add(nx); last = cur; cur = nx;
        if (out.length > 20000) break;
      }
      return out;
    };
    const s0 = adj.get(start);
    const fwd = walk(start, null);
    const back = walk(start, fwd.length ? key(fwd[0]) : null);
    let line = back.reverse().concat([s0.p], fwd);
    // keep the part within R of the point in focus (leaf coordinates ~ world xz)
    line = line.filter(q => hypot(q[0] - fx, q[1] - fy) < R * 1.05);
    if (line.length < 2) { this.applied = null; this.mesh.visible = false; this.onChange?.(); return; }
    line = this.roundRib(line);
    this.buildStrip(line, point, m);
    this.applied = { point: point.clone(), m: m.clone(), R, own };
    this.onApplied?.(this.applied);
    this.onChange?.();
  }

  // more points where the line crosses the midrib, at the same places as the surface has them: its round
  // profile without corners
  roundRib(line) {
    const out = [line[0]];
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], ua = a[1] / midribHalf(a[0]), ub = b[1] / midribHalf(b[0]);
      if (min(abs(ua), abs(ub)) < 1 || ua * ub < 0) {
        const ts = [];
        for (const r of RIB_U) for (const u of r ? [r, -r] : [0]) { const t = (u - ua) / (ub - ua); if (t > 1e-4 && t < 1 - 1e-4) ts.push(t); }
        for (const t of ts.sort((p, q) => p - q)) out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
      out.push(b);
    }
    return out;
  }

  buildStrip(line, point, m) {
    const n = line.length;
    const pos = new Float32Array(n * 2 * 3), aS = new Float32Array(n * 2), aD = new Float32Array(n * 2), aTh = new Float32Array(n * 2);
    const aMidU = new Float32Array(n * 2), aMidW = new Float32Array(n * 2), aLeaf = new Float32Array(n * 4);
    const p = [0, 0, 0], nn = [0, 0, 0], th = [0, 0];
    // s: arc length, offset so that it reads as the position along e = n x m (stable for this plane)
    const nf = normal(point.x + XC, -point.z), e = new V3(nf[0], nf[1], nf[2]).cross(m).normalize();
    let arc = 0, iRef = 0, bd = Infinity;
    const arcs = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      if (i) arc += hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1], height(line[i][0], line[i][1]) - height(line[i - 1][0], line[i - 1][1]));
      arcs[i] = arc;
      const d = hypot(line[i][0] - point.x - XC, line[i][1] + point.z);
      if (d < bd) { bd = d; iRef = i; }
    }
    world(line[iRef][0], line[iRef][1], p);
    const dir = new V3(...world(line[min(n - 1, iRef + 1)][0], line[min(n - 1, iRef + 1)][1])).sub(new V3(...world(line[max(0, iRef - 1)][0], line[max(0, iRef - 1)][1])));
    const sgn = dir.dot(e) >= 0 ? 1 : -1;
    const sRef = new V3(...p).dot(e) * 1000;
    this.sOf = (i) => sRef + sgn * (arcs[i] - arcs[iRef]) * 1000;
    for (let i = 0; i < n; i++) {
      const [x, y] = line[i];
      world(x, y, p); normal(x, y, nn); thickness(x, y, th);
      const nv = new V3(nn[0], nn[1], nn[2]);
      const np = nv.clone().addScaledVector(m, -nv.dot(m)).normalize();
      const k = 1 / max(0.3, nv.dot(np));
      const s = this.sOf(i), T = (th[0] + th[1]) * 1000;
      for (let r = 0; r < 2; r++) {
        const o = r === 0 ? th[0] * k : -th[1] * k, v = i * 2 + r;
        pos[v * 3] = p[0] + np.x * o; pos[v * 3 + 1] = p[1] + np.y * o; pos[v * 3 + 2] = p[2] + np.z * o;
        aS[v] = s; aD[v] = r === 0 ? 0 : T; aTh[v] = T;
        aMidU[v] = y / midribHalf(x); aMidW[v] = midribHalf(x) * 1000;
        aLeaf[v * 2] = x; aLeaf[v * 2 + 1] = y;
      }
    }
    const idx = [];
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    for (const [k, a, sz] of [['aS', aS, 1], ['aD', aD, 1], ['aTh', aTh, 1], ['aMidU', aMidU, 1], ['aMidW', aMidW, 1], ['aLeaf', aLeaf, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, sz));
    g.setIndex(idx);
    this.mesh.geometry.dispose();
    this.mesh.geometry = g;
    this.line = line; this.e = e;
    this.collect(line, m, point);
  }

  // veins (order 1-3) and glands that the plane crosses, as positions along the strip
  collect(line, m, point) {
    const M = this.M, S = M.segIndex.segs;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const q of line) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); y0 = min(y0, q[1]); y1 = max(y1, q[1]); }
    const c = m.dot(point);
    const sd = (x, y) => { const p = world(x, y); return p[0] * m.x + p[1] * m.y + p[2] * m.z - c; };
    // position along the strip of a leaf point: the nearest point of the line
    const sAt = (x, y) => {
      let bi = 0, bd = Infinity;
      for (let i = 0; i < line.length; i++) { const d = (line[i][0] - x) ** 2 + (line[i][1] - y) ** 2; if (d < bd) { bd = d; bi = i; } }
      // refine on the neighbouring segment
      const j = bi + 1 < line.length ? bi + 1 : bi - 1;
      const ax = line[bi][0], ay = line[bi][1], vx = line[j][0] - ax, vy = line[j][1] - ay, l2 = vx * vx + vy * vy || 1e-12;
      const t = ((x - ax) * vx + (y - ay) * vy) / l2;
      const sb = this.sOf(bi), sj = this.sOf(j);
      return { s: sb + (sj - sb) * t, dir: [vx / sqrt(l2), vy / sqrt(l2)], dist: sqrt(bd) };
    };
    const veins = [];
    for (const k of M.segIndex.inBox(x0 - 0.3, y0 - 0.3, x1 + 0.3, y1 + 0.3)) {
      const o = k * 6;
      if (S[o + 5] === 0) continue;   // the midrib has its own drawing
      const da = sd(S[o], S[o + 1]), db = sd(S[o + 2], S[o + 3]);
      if ((da < 0) === (db < 0)) continue;
      const t = da / (da - db), x = S[o] + (S[o + 2] - S[o]) * t, y = S[o + 1] + (S[o + 3] - S[o + 1]) * t;
      const a = sAt(x, y);
      if (a.dist > 0.3) continue;
      const vx = S[o + 2] - S[o], vy = S[o + 3] - S[o + 1], vl = hypot(vx, vy) || 1;
      const sin = abs(a.dir[0] * vy / vl - a.dir[1] * vx / vl);
      veins.push([a.s, S[o + 4] * 1000, S[o + 5], 1 / max(0.18, sin)]);
    }
    // keep those nearest the point in focus when there are too many
    const sp = sAt(point.x + XC, -point.z).s;
    veins.sort((A, B) => abs(A[0] - sp) - abs(B[0] - sp));
    const uv = this.uniforms.uVeins.value;
    const nv = min(MAXV, veins.length);
    for (let i = 0; i < nv; i++) uv[i].set(...veins[i]);
    this.uniforms.uNV.value = nv;
    this.veins = veins.slice(0, nv);

    const glands = [];
    const th = [0, 0], nn = [0, 0, 0];
    for (const g of M.glandIndex.inBox(x0 - 0.2, y0 - 0.2, x1 + 0.2, y1 + 0.2)) {
      // the gland sits just under the epidermis of its face
      thickness(g.x, g.y, th); normal(g.x, g.y, nn);
      const T = (th[0] + th[1]) * 1000, rU = g.r * 1000;
      const dC = g.side > 0 ? 17 + rU : T - 14 - rU;           // depth of its centre, µm from the top
      const off = (th[0] * 1000 - dC) / 1000;                  // mm above the mid-surface
      const p = world(g.x, g.y);
      const cx = p[0] + nn[0] * off, cy = p[1] + nn[1] * off, cz = p[2] + nn[2] * off;
      const dpl = cx * m.x + cy * m.y + cz * m.z - c;
      if (abs(dpl) >= g.r) continue;
      const a = sAt(g.x, g.y);
      if (a.dist > g.r + 0.3) continue;
      glands.push([a.s, dC, sqrt(g.r * g.r - dpl * dpl) * 1000, g.side]);
    }
    glands.sort((A, B) => abs(A[0] - sp) - abs(B[0] - sp));
    const ug = this.uniforms.uGlands.value, ng = min(MAXG, glands.length);
    for (let i = 0; i < ng; i++) ug[i].set(...glands[i]);
    this.uniforms.uNG.value = ng;
    this.glands = glands.slice(0, ng);
    this.sFocus = sp;
  }

  setBlock(s0, s1, k) { this.uniforms.uBlock.value.set(s0, s1, k); }

  // what lies under a world point of the cut: { x, y, depth (µm from the top), th (µm), layer, vein, gland, midrib }
  classify(p) {
    const x = p.x + XC, y = -p.z;
    if (x < 0 || x > LB || abs(y) > halfWidth(x)) return null;
    const th = thickness(x, y), mid = world(x, y), nn = normal(x, y);
    const up = (p.x - mid[0]) * nn[0] + (p.y - mid[1]) * nn[1] + (p.z - mid[2]) * nn[2];
    const T = (th[0] + th[1]) * 1000, depth = (th[0] - up) * 1000;
    const out = { x, y, depth, th: T, midrib: abs(y) < midribHalf(x), inside: depth >= 0 && depth <= T };
    out.layer = out.inside ? layerAt(depth, T) : null;
    for (const g of this.M.glandIndex.inBox(x - 0.2, y - 0.2, x + 0.2, y + 0.2)) {
      const dC = g.side > 0 ? 17 + g.r * 1000 : T - 14 - g.r * 1000;
      if (hypot(g.x - x, g.y - y, (dC - depth) / 1000) < g.r) out.gland = true;
    }
    const near = this.M.segIndex.nearest(x, y, 0.3, 3);
    if (near && near.order > 0 && near.d < near.r * 1.2) out.vein = near.kind;
    return out;
  }
}
