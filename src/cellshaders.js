// Materials of the tissue block. All are lit standard materials whose colour is painted per fragment
// from two attributes carried by every merged mesh: aU (surface coordinates in µm, or in the local
// frame of a cut organelle) and aS (seed, and a second number that depends on the material).
import * as THREE from 'three';
import { LINING, SHEATH, GLAND_CELL } from './leafmodel.js';
import { STARCH, PORE, SICK } from './day.js';
import { CHL_COVER, CHL_NET } from './plastid.js';

const COMMON = `
varying vec2 vU; flat varying vec2 vS; varying vec3 vP;
uniform float uCutY, uLit, uOpen, uStarch, uSick;
// greening: less chlorophyll, so what is green turns yellowish
vec3 sickTone(vec3 c){ float k = clamp((c.g - max(c.r, c.b)) / max(c.g, 0.01) * 1.8, 0.0, 1.0) * 0.5 * uSick; return mix(c, vec3(c.g * 1.12, c.g * 1.10, c.b), k); }
// light lost with the depth under the cut; given back as the view goes down into the cell
float deep(float low, float len){ return mix(mix(low, 1.0, exp(-max(0.0, uCutY - vP.y) / len)), 0.92, uLit); }
float h1(float x){ return fract(sin(x * 91.3458) * 47453.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
// cellular pattern: (distance to the border, distance to the seed, id); x wraps every n cells (n = 0: no wrap)
vec4 cells(vec2 p, float sd, float n, float jit){
  vec2 ip = floor(p), f = p - ip; float d1 = 9.0, d2 = 9.0; vec2 id = ip;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), c = ip + g;
    if (n > 0.5) c.x = mod(c.x, max(n, 1.0));
    vec2 r = g + (h22(c + sd * 17.3) - 0.5) * jit + 0.5 - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = c; } else if (d < d2) d2 = d;
  }
  return vec4(sqrt(d2) - sqrt(d1), sqrt(d1), id);
}
float aastep(float e, float x){ float w = fwidth(x) * 0.7 + 1e-6; return smoothstep(e - w, e + w, x); }
// thin dark line of half-width w around 0, fading out when it is under a pixel
float line(float x, float w){ float a = fwidth(x) + 1e-6; return (1.0 - smoothstep(w, w + a, abs(x))) * min(1.0, 2.0 * w / a + 0.15); }
`;

// chloroplast seen face-on through the envelope: grana as small dark spots (0.3-0.6 µm)
const GRANA = `
float granaSpots(vec2 um, float sd, float px){
  vec4 g = cells(um / 0.52, sd + 3.7, 0.0, 0.7);
  float r = 0.24 + 0.16 * h2(g.zw + sd);
  return (1.0 - smoothstep(r * 0.6, r, g.y)) * (1.0 - smoothstep(0.12, 0.4, px));
}`;

// the plastid layer of a cell seen as a surface (outside, through the wall; or inside, from the vacuole): one
// disc in each cell of the lattice, as large as the share of the wall that they cover (plastid.js)
const MOTTLE = `
const float DISC = ${Math.sqrt(CHL_COVER / Math.PI).toFixed(4)};
vec3 plastidLayer(vec2 u, float sd, float n, vec3 gap){
  vec4 w = cells(vec2(u.x, u.y / ${CHL_NET[1].toFixed(1)}), sd, n, 0.45);
  float a = max(0.03, fwidth(w.y) * 0.7), k = h2(w.zw + sd * 9.0);
  float pl = (1.0 - smoothstep(DISC - a, DISC + a, w.y)) * smoothstep(0.0, 0.06, w.x);
  pl = mix(pl, ${CHL_COVER.toFixed(2)}, smoothstep(0.2, 0.5, a));                    // far away only the share is left
  vec3 gr = mix(vec3(0.085, 0.225, 0.030), vec3(0.17, 0.36, 0.055), k);
  gr *= 1.10 - 0.40 * smoothstep(0.08, DISC, w.y);
  float px = fwidth(u.y);
  gr *= 1.0 - 0.35 * granaSpots(vec2(u.x * ${CHL_NET[0].toFixed(1)}, u.y), sd, px);
  return mix(gap, gr, pl);
}`;

// the wall of an oil gland, d µm in from its outer edge: a sheath of tabular thick-walled cells, then flattened
// secretory cells with more vacuole (paler) towards the cavity, whose edge (ed) is uneven. The layers are those of
// leafmodel.js; aU = µm from the centre, aS = (seed, radius of the section)
const GLAND_WALL = `
vec3 glandWall(float d, out float ed){
  const float SH = ${SHEATH.toFixed(1)}, CW = ${GLAND_CELL.toFixed(1)};
  float a = atan(vU.y, vU.x) / 6.2831853 + 0.5, n = floor(6.2831853 * vS.y / 17.0);
  ed = ${LINING.toFixed(1)} + 0.9 * sin(a * 6.2831853 * n) + 0.8 * vn(vec2(a * 60.0, 3.0));
  if (d < SH) {                                               // sheath: thick walls, a few small chloroplasts
    float k = d / CW, lay = floor(k), m = floor(n * 1.15); vec4 w = cells(vec2(a * m + lay * 0.5, k), vS.x + 4.0, m, 0.5);
    vec3 cy = vec3(0.40, 0.50, 0.23) * (0.88 + 0.24 * h2(w.zw + 3.0));
    cy = mix(cy, vec3(0.13, 0.30, 0.07), (1.0 - smoothstep(0.11, 0.17, w.y)) * step(0.4, h2(w.zw + 6.0)));
    return mix(vec3(0.66, 0.70, 0.47), cy, smoothstep(0.07, 0.20, w.x));
  }
  float k = (d - SH) / CW, lay = floor(k); vec4 w = cells(vec2(a * n + lay * 0.5, k), vS.x, n, 0.55);
  vec3 cy = mix(vec3(0.52, 0.53, 0.25), vec3(0.74, 0.70, 0.38), clamp(lay / 2.0, 0.0, 1.0)) * (0.9 + 0.2 * h2(w.zw + 2.0));
  cy = mix(cy, vec3(0.40, 0.35, 0.40), (1.0 - smoothstep(0.10, 0.16, w.y)) * step(0.35, h2(w.zw + 9.0)));       // nucleus
  cy = mix(cy, vec3(0.90, 0.72, 0.22), step(0.80, vn(vU * 1.7)) * 0.7);                                         // oil bodies
  return mix(vec3(0.30, 0.34, 0.14), cy, smoothstep(0.015, 0.09, w.x));
}
`;

const PAINT = {
  // a whole cell of the mesophyll from outside: the wall is colourless, the plastids pressed against it
  // show through; it darkens down into the air spaces
  outer: GRANA + MOTTLE + `
void paint(inout vec4 c){
  float dep = max(0.0, uCutY - vP.y);
  vec3 col = plastidLayer(vU, vS.x, vS.y, vec3(0.26, 0.36, 0.15));
  col = mix(col, vec3(0.50, 0.58, 0.36), 0.10);                       // sheen of the moist wall
  c.rgb = col * mix(0.26, 1.0, exp(-dep / 11.0));
}`,
  // inside of an opened cell, seen across the vacuole: plastid layer under the tonoplast
  bowl: GRANA + MOTTLE + `
void paint(inout vec4 c){
  vec3 col = plastidLayer(vU, vS.x + 0.37, vS.y, vec3(0.24, 0.33, 0.14));
  col = mix(col, vec3(0.34, 0.46, 0.34), 0.16);                       // the watery vacuole in between
  c.rgb = col * deep(0.36, 12.0);
}`,
  // wall and plasma membrane from inside, where the organelles are real meshes
  lining: `
void paint(inout vec4 c){
  float g = (vn(vP.xz * 2.4) + vn(vP.xy * 2.4 + 7.0) + vn(vP.zy * 2.4 + 3.0)) / 3.0 * 0.6 + vn(vP.xz * 8.0 + vP.y * 5.0) * 0.4;
  float er = line(vn(vP.xz * 1.5 + vP.y) - 0.5, 0.03);
  c.rgb = mix(mix(vec3(0.15, 0.23, 0.07), vec3(0.25, 0.34, 0.125), smoothstep(0.25, 0.75, g)), vec3(0.38, 0.38, 0.24), er * 0.4) * deep(0.25, 9.0);
  // contact occlusion, baked per vertex: the wall right around a plastid or the nucleus sees less of the
  // open cell than bare wall does. deep() above is the vertical fall of light down the cell; this is the
  // part it cannot know about, the body sitting against the wall. Without it every organelle looked
  // pasted on. uLit fades it out with the rest of the depth shading when the cell is lit from within.
  c.rgb *= mix(vAO, 1.0, 0.25 + 0.75 * uLit);
}`,
  // colourless cells (epidermis)
  clear: `
void paint(inout vec4 c){
  float dep = max(0.0, uCutY - vP.y);
  float g = vn(vU * 0.8 + vS.x * 31.0);
  c.rgb = mix(vec3(0.42, 0.50, 0.32), vec3(0.52, 0.60, 0.42), g);
  c.a = 0.42;
}`,
  // a crystal idioblast seen through the epidermis: a colourless cell, closed, so only a faint film
  idio: `
void paint(inout vec4 c){
  float g = vn(vU * 0.8 + vS.x * 31.0);
  c.rgb = mix(vec3(0.58, 0.64, 0.50), vec3(0.68, 0.73, 0.60), g);
  c.a = 0.15;
}`,
  // cut face of the wall: cellulose, with the middle lamella along its outer edge and groups of
  // plasmodesmata (pit fields) crossing it where two cells touch; aU = (arc µm, 0 outside .. 1 inside)
  wallcap: `
void paint(inout vec4 c){
  vec3 col = mix(vec3(0.46, 0.50, 0.34), vec3(0.58, 0.62, 0.45), vn(vec2(vU.x * 1.5, vU.y * 5.0) + vS.x * 13.0));
  col *= 1.0 - 0.10 * (0.5 + 0.5 * sin(vU.y * 34.0)) * (1.0 - smoothstep(0.02, 0.08, fwidth(vU.y)));   // layers
  col = mix(col, vec3(0.25, 0.27, 0.13), (1.0 - smoothstep(0.05, 0.16, vU.y)) * 0.75);                  // middle lamella
  float pit = step(0.72, h1(floor(vU.x / 1.7) + vS.x * 57.0)) * smoothstep(0.5, 0.3, abs(fract(vU.x / 1.7) - 0.5));
  col = mix(col, vec3(0.30, 0.36, 0.16), pit * line(fract(vU.x / 0.14) - 0.5, 0.16) * 0.6 * vS.y * (1.0 - smoothstep(0.015, 0.04, fwidth(vU.x))));
  c.rgb = col;
}`,
  // cut face of the cytoplasm: granular (ribosomes), with cisternae of the endoplasmic reticulum
  cyt: `
void paint(inout vec4 c){
  float g = vn(vP.xz * 2.2) * 0.55 + vn(vP.xz * 7.0) * 0.45;
  vec3 col = mix(vec3(0.22, 0.30, 0.105), vec3(0.31, 0.39, 0.16), g);
  float px = fwidth(vP.x);
  col *= 1.0 - 0.22 * smoothstep(0.5, 0.75, vn(vP.xz * 38.0)) * (1.0 - smoothstep(0.01, 0.04, px));      // ribosomes
  float er = vn(vP.xz * 1.3 + 9.0);
  col = mix(col, vec3(0.48, 0.43, 0.30), line(er - 0.5, 0.025) * 0.6 * (1.0 - smoothstep(0.03, 0.09, px)));
  c.rgb = col;
}`,
  // cut face of a chloroplast: envelope, grana in side view (stacked parallel to the long side), stroma
  // thylakoids between them, starch and plastoglobules; aU = µm along and across, aS = (seed, half length)
  chlcap: `
void paint(inout vec4 c){
  float sd = vS.x, px = fwidth(vU.x) + fwidth(vU.y);
  float e = vEdge;                                                     // 0 at the envelope, 1 in the middle
  vec3 stroma = mix(vec3(0.125, 0.27, 0.050), vec3(0.18, 0.35, 0.075), vn(vU * 3.0 + sd * 40.0)) * (0.9 + 0.25 * h1(sd * 7.7));
  vec3 col = stroma;
  float near = 1.0 - smoothstep(0.05, 0.16, px);
  // stroma thylakoids: long, slightly wavy lines
  float wav = vU.y + 0.05 * sin(vU.x * 2.6 + sd * 20.0) + 0.02 * sin(vU.x * 7.0);
  col = mix(col, vec3(0.055, 0.155, 0.022), line(fract(wav / 0.135) - 0.5, 0.13) * 0.55 * near * smoothstep(0.1, 0.3, e));
  // grana: stacks 0.35-0.6 µm wide, 0.15-0.45 µm high, scattered in the plate
  vec2 gp = vec2(vU.x / 0.62, wav / 0.40); gp.x += 0.5 * mod(floor(gp.y + 0.5), 2.0);
  vec2 gi = floor(gp + 0.5), gf = gp - gi; float gh = h2(gi + sd * 71.0);
  vec2 gs = vec2(0.27 + 0.15 * h2(gi + 3.1), 0.17 + 0.2 * gh);
  vec2 gd = abs(gf - (h22(gi + sd) - 0.5) * 0.25) - gs;
  float gran = (1.0 - smoothstep(-0.07, 0.05, max(gd.x, gd.y))) * step(0.2, gh) * smoothstep(0.08, 0.22, e);
  float lam = line(fract(wav / 0.0243) - 0.5, 0.17) * (1.0 - smoothstep(0.004, 0.014, px));              // the real 24 nm repeat
  col = mix(col, mix(vec3(0.035, 0.115, 0.014), vec3(0.11, 0.25, 0.045), lam), gran * 0.85);
  // starch: pale lens-shaped grains between the thylakoids
  if (h1(sd * 3.3) > 0.45 - uSick) {
    vec2 q = vU - vec2((h1(sd * 5.1) - 0.5) * vS.y * 1.0, 0.04); q.x /= (0.50 + 0.35 * h1(sd * 6.7)) * uStarch; q.y /= 0.21 * uStarch;
    float r = length(q);
    col = mix(col, vec3(0.80, 0.81, 0.69) * (1.0 - 0.15 * r), 1.0 - smoothstep(0.9, 1.0, r));
    col = mix(col, vec3(0.06, 0.15, 0.03), smoothstep(0.9, 0.98, r) * (1.0 - smoothstep(1.02, 1.12, r)) * 0.7);
  }
  // plastoglobules: lipid droplets, dark with osmium, amber here
  vec4 pg = cells(vU / 0.7, sd * 3.0 + 0.7, 0.0, 0.8);
  float pr = 0.06 + 0.10 * h2(pg.zw + 1.7);
  col = mix(col, vec3(0.62, 0.40, 0.07), (1.0 - smoothstep(pr * 0.8, pr, pg.y)) * step(0.62, h2(pg.zw + sd)) * smoothstep(0.1, 0.25, e));
  col = mix(vec3(0.34, 0.50, 0.16), col, smoothstep(0.02, 0.11, e));    // envelope
  c.rgb = mix(stroma * 0.9, col, 0.45 + 0.55 * near);
}`,
  // chloroplast as a body: envelope, grana showing through; aU = µm on the face, aS = (seed, 1 at the wall side)
  chl: GRANA + `
void paint(inout vec4 c){
  float k = h1(vS.x * 7.7), px = fwidth(vU.x) + fwidth(vU.y);
  vec3 col = mix(vec3(0.105, 0.265, 0.036), vec3(0.16, 0.345, 0.055), k);
  col *= 0.93 + 0.14 * vn(vU * 2.5 + vS.x * 30.0);
  col *= 1.0 - 0.42 * granaSpots(vU, vS.x, px * 0.5);
  if (h1(vS.x * 3.3) > 0.45 - uSick) {                                         // starch under the envelope
    vec2 q = (vU - vec2((h1(vS.x * 5.1) - 0.5) * 2.2, (h1(vS.x * 8.3) - 0.5) * 1.2)) / (vec2(0.62, 0.42) * uStarch);
    col = mix(col, vec3(0.46, 0.55, 0.30), (1.0 - smoothstep(0.6, 1.1, length(q))) * 0.45);
  }
  c.rgb = col * deep(0.36, 12.0);
}`,
  // cut faces of the other organelles; aU in units of the section's radius, aS = (seed, kind)
  orgcap: `
void paint(inout vec4 c){
  float r = length(vU), a = atan(vU.y, vU.x), sd = vS.x;
  vec3 col;
  if (vS.y < 0.5) {                                                    // nucleus
    float n = vn(vU * 4.0 + sd * 9.0) * 0.6 + vn(vU * 11.0) * 0.4;
    col = mix(vec3(0.40, 0.36, 0.44), vec3(0.54, 0.50, 0.56), n);
    float het = smoothstep(0.52, 0.68, vn(vU * 5.0 + 4.0)) * 0.5 + smoothstep(0.80, 0.95, r + 0.10 * vn(vec2(a * 5.0, 2.0))) * 0.55;
    col = mix(col, vec3(0.24, 0.19, 0.30), clamp(het, 0.0, 0.8));       // heterochromatin
    float nu = length((vU - vec2(0.18, -0.10)) / vec2(0.34, 0.40));
    col = mix(col, mix(vec3(0.20, 0.12, 0.24), vec3(0.31, 0.21, 0.33), vn(vU * 16.0)), 1.0 - smoothstep(0.9, 1.0, nu));   // nucleolus
    float pore = smoothstep(0.30, 0.46, abs(fract(a * 4.0) - 0.5));     // envelope, interrupted by the pores
    col = mix(col, vec3(0.70, 0.64, 0.60), smoothstep(0.945, 0.965, r) * (1.0 - 0.75 * pore));
  } else if (vS.y < 1.5) {                                             // mitochondrion
    col = mix(vec3(0.50, 0.27, 0.13), vec3(0.60, 0.35, 0.18), vn(vU * 5.0 + sd * 20.0));
    float cr = fract(vU.x * 3.6 + 0.35 * sin(vU.y * 4.0 + sd * 30.0)) - 0.5;
    float gate = step(0.25, h2(vec2(floor(vU.x * 3.6), step(0.0, vU.y)) + sd)) * step(0.12, abs(vU.y)) ;
    col = mix(col, vec3(0.80, 0.60, 0.38), line(cr, 0.14) * gate * (1.0 - smoothstep(0.80, 0.9, r)));   // cristae
    col = mix(col, vec3(0.28, 0.13, 0.06), smoothstep(0.84, 0.92, r));
  } else {                                                             // peroxisome with its catalase crystal
    col = mix(vec3(0.52, 0.48, 0.22), vec3(0.62, 0.57, 0.30), vn(vU * 6.0 + sd * 20.0));
    vec2 q = abs(mat2(0.8, -0.6, 0.6, 0.8) * vU);
    float sq = max(q.x, q.y);
    col = mix(col, vec3(0.34, 0.30, 0.14) + 0.10 * step(0.5, fract(vU.x * 9.0)), 1.0 - smoothstep(0.40, 0.44, sq));
    col = mix(col, vec3(0.30, 0.27, 0.10), smoothstep(0.88, 0.95, r));
  }
  c.rgb = col;
}`,
  // cells of the opened vein, coloured by vertex
  tint: `
void paint(inout vec4 c){
  float g = vn(vP.xz * 1.1) * 0.5 + vn(vP.xz * 4.3) * 0.5;
  c.rgb *= 0.84 + 0.32 * g;
}`,
  // guard cells: pale cytoplasm with a dozen small plastids, and the thick wall along the pore;
  // aU = (around the cell, 2.5 towards the pore; along it, 0-18)
  guard: `
void paint(inout vec4 c){
  vec3 col = mix(vec3(0.33, 0.43, 0.19), vec3(0.42, 0.52, 0.26), vn(vU * vec2(2.0, 1.2) + vS.x * 20.0));
  vec4 w = cells(vec2(vU.x * 1.15, vU.y / 2.4), vS.x, 0.0, 0.55);
  float pl = 1.0 - smoothstep(0.26, 0.33, w.y);
  vec3 gr = mix(vec3(0.085, 0.235, 0.032), vec3(0.15, 0.33, 0.055), h2(w.zw + vS.x));
  col = mix(col, gr * (0.85 + 0.3 * vn(vU * 9.0)), pl * smoothstep(0.3, 0.9, abs(vU.x - 2.5)));
  col = mix(col, vec3(0.62, 0.66, 0.46), exp(-pow(abs(vU.x - 2.45) / 0.42, 2.0)) * 0.9);
  c.rgb = col * mix(0.55, 1.0, exp(-max(0.0, uCutY - vP.y) / 14.0));
}`,
  // sheath cells: pale, few chloroplasts
  pale: GRANA + MOTTLE + `
void paint(inout vec4 c){
  float dep = max(0.0, uCutY - vP.y);
  vec3 col = mix(vec3(0.47, 0.54, 0.31), plastidLayer(vU, vS.x, vS.y, vec3(0.47, 0.54, 0.31)), step(0.55, h2(floor(vU) + vS.x)) * 0.5);
  c.rgb = col * mix(0.4, 1.0, exp(-dep / 30.0));
}`,
  // oil cavity cut open: its wall (above) around the oil
  gland: GLAND_WALL + `
void paint(inout vec4 c){
  float d = vS.y - length(vU), ed; vec3 ep = glandWall(d, ed);
  vec3 oil = mix(vec3(0.74, 0.60, 0.14), vec3(0.86, 0.75, 0.28), smoothstep(0.0, 1.0, length(vU / vS.y - vec2(-0.25, 0.2))));
  c.rgb = mix(ep, oil, smoothstep(ed - 0.7, ed + 0.7, d));
  c.rgb *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 1.0, abs(d - ed)));
}`,
  // the rim of an opened gland: the wall alone, the cavity is a bowl (gland.js)
  glandopen: GLAND_WALL + `
void paint(inout vec4 c){
  float d = vS.y - length(vU), ed; vec3 w = glandWall(d, ed);
  if (d > ed) discard;
  c.rgb = w * (1.0 - 0.4 * smoothstep(ed - 1.0, ed, d));
}`,
};

export const DEPTH_LIGHT = { value: 0 };
// 0: still under the epidermis of the leaf, as dark green as the leaf around the window; 1: laid open
export const OPENED = { value: 1 };
const VEIL = '#include <opaque_fragment>\ngl_FragColor.rgb *= mix(vec3(0.17, 0.27, 0.13), vec3(1.0), uOpen);';
// uCut: { value } shared by the materials of one terrace
export function cellMaterial(kind, uCut, extra = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0, ...extra });
  const edge = kind === 'chlcap', guard = kind === 'guard';              // guard cells bow apart (aO: how far each vertex goes)
  const ao = kind === 'lining';                                          // aA: contact occlusion baked at build time
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCutY = uCut; sh.uniforms.uLit = DEPTH_LIGHT; sh.uniforms.uOpen = OPENED; sh.uniforms.uStarch = STARCH; sh.uniforms.uPore = PORE; sh.uniforms.uSick = SICK;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec2 aU; attribute vec2 aS; varying vec2 vU; flat varying vec2 vS; varying vec3 vP;${edge ? 'attribute float aE; varying float vEdge;' : ''}${ao ? 'attribute float aA; varying float vAO;' : ''}${guard ? 'attribute vec3 aO; uniform float uPore;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvU = aU; vS = aS; vP = position;${edge ? 'vEdge = aE;' : ''}${ao ? 'vAO = aA;' : ''}${guard ? 'transformed += aO * uPore;' : ''}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + (edge ? 'varying float vEdge;' : '') + (ao ? 'varying float vAO;' : '') + COMMON + PAINT[kind])
      .replace('#include <color_fragment>', '#include <color_fragment>\npaint(diffuseColor); diffuseColor.rgb = sickTone(diffuseColor.rgb);')
      .replace('#include <opaque_fragment>', VEIL);
  };
  m.customProgramCacheKey = () => 'cell-' + kind;
  return m;
}

// any other lit material under the same veil
export function veiled(m) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uOpen = OPENED;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uOpen;').replace('#include <opaque_fragment>', VEIL);
  };
  m.customProgramCacheKey = () => 'veiled';
  return m;
}

// membranes seen against the light: nearly clear face-on, brighter at grazing angles
export function membraneMaterial(color, base, edge, key = '') {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBase = { value: base }; sh.uniforms.uEdge = { value: edge };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBase, uEdge;')
      .replace('#include <opaque_fragment>', `
float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
diffuseColor.a = uBase + uEdge * fr * fr;
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'cellmem' + key;
  return m;
}
// xylem: tubes with helical bands of lignin
export function xylemMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xe6dcb0, roughness: 0.4, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXUv;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvXUv = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXUv;')
      .replace('#include <color_fragment>', `#include <color_fragment>
float band = smoothstep(0.35, 0.5, abs(fract(vXUv.x + vXUv.y * 6.0) - 0.5) * 2.0);
diffuseColor.rgb *= 0.42 + 0.6 * band;`);
  };
  m.customProgramCacheKey = () => 'xylem';
  return m;
}
// nucleus from outside: the envelope studded with pores
export function nucleusMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0x8d8296, roughness: 0.5 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 q = vec2(atan(vOb.z, vOb.x) * 9.0, vOb.y * 14.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q) - 0.5;
  diffuseColor.rgb *= 1.0 - 0.45 * (1.0 - smoothstep(0.12, 0.22, length(f))) * (1.0 - smoothstep(0.1, 0.5, fwidth(q.y))); }`);
  };
  m.customProgramCacheKey = () => 'nucleus';
  return m;
}
