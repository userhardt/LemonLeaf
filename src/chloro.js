// Nanometre scale: the chloroplast of the palisade cell in focus and, inside it, a patch of thylakoid
// membrane in molecular detail with an animated cycle of photosynthesis.
//
// Chloroplast frame (nm): the same axes as its instance in the tissue scene: x the long axis
// (5 µm), y the thin axis (1.5 µm, along the normal of the cell wall; the grana stack along y),
// z the width (3.5 µm); the shape is in plastid.js. The focal granum G0 sits at the centre and is seen from above (+y, the way
// the whole dive looks down on the leaf). The molecular patch is near the margin of its top
// thylakoid: a round window is opened in that thylakoid's upper membrane, so through it the lumen
// and the lower membrane, with PSII, its antennas and cytochrome b6f, are seen from above; PSI and
// the ATP synthase stand on the upper membrane around the window, facing the stroma.
import { trAll } from './i18n.js';
import * as THREE from 'three';
import { Rng } from './rng.js';
import { CHL_AX, plastidPoint, plastidBend, insidePlastid } from './plastid.js';
import { Cytosol } from './cytosol.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const UP = new V3(0, 1, 0);
const { abs, min, max, sin, cos, PI, sqrt, floor } = Math;

// Dimensions measured by cryo-electron tomography in spinach chloroplasts (Wietrzynski et al. 2025):
// membrane 5.1 nm, lumen 10.8 nm, stromal gap 3.2 nm; 4-27 thylakoids per granum, 10 on average.
const MEM = 5.1;                                 // thylakoid membrane thickness
const LUMEN = 10.8;                              // lumen width
const DISC = LUMEN + 2 * MEM;                    // 21 nm
const REPEAT = DISC + 3.2;                       // with the stromal partition gap: 24.2 nm
const G0 = { R: 260, n: 12 };
// the edge of a thylakoid of the focal granum is wavy, and differs a little from disc to disc (but
// not at +x, where the molecular patch and the lamella are)
const wavy = (a, k) => 1 + (1 - cos(a)) / 2 * (0.035 * sin(2 * a + k * 0.5) + 0.022 * sin(5 * a + k * 1.3) + 0.01 * sin(9 * a + k));
const YTOP = (G0.n - 1) * REPEAT / 2;            // middle of the top thylakoid of G0
const R0 = G0.R;
const LAM = 280;                                 // length of the stroma lamella to granum G1
const LAM_A = [-0.72, 0.35];                     // where it leaves the edge of the top thylakoid (angles)
const HOLE = { x: R0 - 78, z: -24, r: 50 };      // window in the upper membrane of the top thylakoid
export const PATCH = new V3(HOLE.x + 8, YTOP - 2, HOLE.z);   // where the dive ends (chloroplast frame)

export const STEPS = trAll([
  { t: 0.0, title: '1. Absorção da luz', text: 'Um fóton vermelho ou azul é absorvido por uma clorofila do complexo antena LHCII. A energia de excitação salta de pigmento em pigmento (transferência por ressonância, em picossegundos) até o centro de reação do fotossistema II, o par de clorofilas P680.' },
  { t: 1.0, title: '2. Separação de carga no PSII', text: 'P680 excitado cede um elétron à feofitina e daí às plastoquinonas QA e QB, no lado do estroma. P680⁺ é o oxidante biológico mais forte que se conhece (~+1,2 V): é ele que consegue tirar elétrons da água.' },
  { t: 1.8, title: '3. Fotólise da água', text: 'No complexo de evolução de oxigênio (aglomerado Mn₄CaO₅, no lado do lúmen), quatro fótons em sequência (ciclo dos estados S de Kok) oxidam duas moléculas de água: 2 H₂O → O₂ + 4 H⁺ + 4 e⁻. O O₂ é liberado — é a origem do oxigênio da atmosfera — e os H⁺ ficam no lúmen.' },
  { t: 3.1, title: '4. Plastoquinona', text: 'Depois de dois elétrons, QB recebe também dois H⁺ do estroma e vira plastoquinol (PQH₂). Solto do PSII, ele se difunde dentro da membrana até o complexo citocromo b₆f.' },
  { t: 4.7, title: '5. Citocromo b₆f', text: 'No sítio Qo, o PQH₂ é oxidado: libera seus 2 H⁺ no lúmen e manda um elétron, pela proteína de Rieske e pelo citocromo f, para a plastocianina. O ciclo Q devolve o outro elétron à plastoquinona e bombeia mais prótons: ~2 H⁺ por elétron que passa. Para cada O₂ liberado entram assim 12 H⁺ no lúmen: 4 da água e 8 daqui. É a etapa mais lenta da cadeia (~10 ms).' },
  { t: 6.0, title: '6. Plastocianina e fotossistema I', text: 'A plastocianina (uma proteína pequena com cobre) leva o elétron pelo lúmen até o PSI. Um segundo fóton, captado pela antena LHCI, excita o par P700, que lança o elétron por A₀, A₁ e os centros ferro-enxofre FX, FA e FB até a ferredoxina, no lado do estroma.' },
  { t: 7.7, title: '7. NADPH', text: 'A ferredoxina reduzida entrega os elétrons à ferredoxina-NADP⁺ redutase (FNR): NADP⁺ + 2 e⁻ + H⁺ → NADPH. O NADPH fica no estroma, pronto para o ciclo de Calvin.' },
  { t: 8.9, title: '8. ATP sintase', text: 'Os H⁺ acumulados deixam o lúmen ~100 vezes mais ácido que o estroma (pH ~6 contra ~8; na luz, o lúmen fica entre ~5,8 e 6,5). A força que empurra os prótons vem em parte dessa diferença de pH e em parte da diferença de carga elétrica entre os dois lados da membrana. Eles voltam ao estroma pela ATP sintase: cada H⁺ gira um passo do anel c₁₄ na membrana, o eixo γ gira junto dentro da cabeça α₃β₃, e cada volta completa (14 H⁺) produz 3 ATP a partir de ADP + Pi.' },
  { t: 10.7, title: '9. Ciclo de Calvin', text: 'No estroma, a RuBisCO — a proteína mais abundante da Terra — fixa o CO₂ que entrou pelos estômatos na ribulose-1,5-bisfosfato, formando duas moléculas de 3-fosfoglicerato. O ATP e o NADPH produzidos na membrana as reduzem a açúcar: 3 CO₂ + 9 ATP + 6 NADPH → 1 gliceraldeído-3-fosfato, que vira sacarose e amido.' },
]);
const CYCLE = 14;
const CYTOSOL = new THREE.Color(0x56703a), STROMA = new THREE.Color(0x24401f);

// ------------------------------------------------------------------ geometry helpers
// phones get slightly coarser proteins: the crowd is most of what they have to draw
const LITE = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches, FINE = LITE ? 11 : 14;
let SEG = FINE;                                    // detail of the proteins: lower for the crowd in the background
const ell = (rx, ry, rz, x, y, z, seg = SEG) => new THREE.SphereGeometry(1, seg, max(6, seg * 0.7 | 0)).scale(rx, ry, rz).translate(x, y, z);
const cyl = (r, h, x, y, z, seg = 14, r2 = r) => new THREE.CylinderGeometry(r2, r, h, seg).translate(x, y, z);
function mergeColored(parts) {
  const pos = [], nor = [], col = [], idx = [];
  let off = 0;
  for (const { geo, color } of parts) {
    const c = new THREE.Color(color), p = geo.attributes.position, n = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); }
    if (geo.index) for (const v of geo.index.array) idx.push(v + off); else for (let i = 0; i < p.count; i++) idx.push(i + off);
    off += p.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

// ------------------------------------------------------------------ complexes (nm; local +y = stroma side, membrane centred on y = 0)
// Sizes from the structures: PSII C2S2 supercomplex ~30 x 12 nm (dimeric core ~20 x 11), b6f dimer
// ~9 x 7 nm reaching ~4.5 nm into the lumen, PSI-LHCI ~21 x 15 nm with the PsaC/D/E ridge on the
// stromal side, ATP synthase with a c14 ring of ~6.5 nm and the alpha3-beta3 head of ~10 nm about
// 4-5 nm above the membrane, LHCII trimers ~7 nm, RuBisCO L8S8 ~11 x 10 nm.
function psiiGeo() {
  const P = [];
  for (const s of [1, -1]) {
    P.push({ geo: ell(4.6, 2.6, 3.6, 4.6 * s, 0, 0), color: 0x2f8f3c });            // D1/D2 reaction centre
    P.push({ geo: ell(2.8, 2.5, 2.9, 8.4 * s, 0, 2.4 * s), color: 0x3fae4e });       // CP43 / CP47
    P.push({ geo: ell(2.6, 2.5, 2.8, 7.6 * s, 0, -2.6 * s), color: 0x3fae4e });
    P.push({ geo: ell(2.0, 1.5, 2.1, 4.4 * s, -3.9, 0.8), color: 0xbad46e });         // PsbO (lumen)
    P.push({ geo: ell(1.5, 1.2, 1.5, 7.2 * s, -3.4, -1.6), color: 0xd2de90 });        // PsbP / PsbQ
    P.push({ geo: ell(3.6, 0.9, 2.6, 4.4 * s, 2.5, 0), color: 0x2a7a34 });            // stromal face
    // the Mn4CaO5 cluster, just under the lumenal surface of D1
    for (let k = 0; k < 5; k++) P.push({ geo: ell(0.38, 0.38, 0.38, 4.4 * s + cos(k * 1.26) * 0.55, -2.35, sin(k * 1.26) * 0.55, 6), color: k === 4 ? 0x50d070 : 0x9a4ad8 });
  }
  return mergeColored(P);
}
function lhciiGeo() {
  const P = [];
  for (let k = 0; k < 3; k++) { const a = k * 2 * PI / 3; P.push({ geo: ell(2.35, 2.1, 2.35, cos(a) * 2.1, 0, sin(a) * 2.1), color: 0x5cc04e }); }
  return mergeColored(P);
}
function b6fGeo() {
  const P = [];
  for (const s of [1, -1]) {
    P.push({ geo: ell(4.2, 2.5, 3.4, 2.6 * s, 0, 0), color: 0xa85e22 });              // cyt b6 / subunit IV
    P.push({ geo: ell(1.5, 2.9, 1.5, 3.0 * s, -4.2, 1.5 * s), color: 0xc83c28 });     // cytochrome f (lumen)
    P.push({ geo: ell(1.3, 1.3, 1.3, 1.4 * s, -3.4, -1.6 * s), color: 0xe88b2a });    // Rieske Fe-S
    P.push({ geo: ell(2.2, 0.9, 2.0, 2.6 * s, 2.4, 0), color: 0x8c4c1c });
  }
  return mergeColored(P);
}
function psiGeo() {
  const P = [];
  P.push({ geo: ell(7.0, 2.5, 5.6, 0, 0, -0.8), color: 0x1f6e3a });                  // PsaA/PsaB core
  for (let k = 0; k < 4; k++) P.push({ geo: ell(2.2, 2.2, 2.5, -5.4 + k * 3.6, 0, 6.2), color: 0x6cc35c });   // LHCI belt (Lhca1-4)
  P.push({ geo: ell(3.2, 1.7, 2.4, 0, 3.3, -1.0), color: 0x8c5a2a });                // PsaC/D/E ridge (FA, FB)
  P.push({ geo: ell(2.0, 1.2, 2.0, 0.5, -3.1, 0), color: 0x4a9a5a });                // PsaF (plastocyanin docking)
  return mergeColored(P);
}
function atpGeo() {
  // static parts: subunit a, peripheral stalk b/b', delta; the rotor (c-ring, gamma, epsilon) and
  // the alpha3-beta3 head are separate meshes (the rotor turns)
  const P = [];
  P.push({ geo: ell(1.6, 2.6, 2.0, 4.6, 0, 0), color: 0x8a8ac8 });                    // subunit a
  P.push({ geo: cyl(0.55, 14, 4.4, 8.5, 0.4, 8), color: 0xa0a0d8 });                  // b / b'
  P.push({ geo: cyl(0.5, 14, 4.0, 8.5, -0.6, 8), color: 0xa0a0d8 });
  P.push({ geo: ell(1.7, 1.4, 1.7, 1.6, 17.0, 0), color: 0xb0b0e0 });                 // delta
  return mergeColored(P);
}
function cRingGeo() {
  const P = [];
  for (let k = 0; k < 14; k++) { const a = k * 2 * PI / 14; P.push({ geo: cyl(0.62, 5.0, cos(a) * 2.75, 0, sin(a) * 2.75, 8), color: k === 0 ? 0x9ab8e8 : 0x6f8fb8 }); }
  P.push({ geo: cyl(1.0, 8.5, 0, 6.6, 0, 10), color: 0xd84a3a });                     // gamma
  P.push({ geo: ell(1.3, 1.0, 1.3, 0.9, 3.4, 0.6), color: 0xe07a50 });                // epsilon
  return mergeColored(P);
}
function headGeo() {
  const P = [];
  for (let k = 0; k < 6; k++) { const a = k * PI / 3; P.push({ geo: ell(1.85, 3.5, 1.85, cos(a) * 2.9, 12.6, sin(a) * 2.9), color: k % 2 ? 0xf0c8a0 : 0xc8783c }); }
  return mergeColored(P);
}
function rubiscoGeo() {
  const P = [];
  for (const y of [2.1, -2.1]) for (let k = 0; k < 4; k++) { const a = k * PI / 2 + (y > 0 ? 0 : PI / 4); P.push({ geo: ell(2.4, 2.1, 2.4, cos(a) * 2.9, y, sin(a) * 2.9), color: 0x6fa898 }); }
  for (const y of [4.6, -4.6]) for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; P.push({ geo: ell(1.3, 0.9, 1.3, cos(a) * 2.6, y, sin(a) * 2.6), color: 0xb9d6c2 }); }
  return mergeColored(P);
}

// ------------------------------------------------------------------ materials
function complexMat(extra = {}) {
  return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, emissive: 0x000000, ...extra });
}
// lipid bilayer: head groups bright and beaded at both surfaces, tails darker in the middle;
// translucent so the complexes inside show. Object-space y in [-2, 2] across the membrane.
function membraneMat(opacity = 0.5) {
  const m = new THREE.MeshStandardMaterial({ color: 0xe8d9a8, roughness: 0.5, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  m.userData.op = opacity;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNear = NEAR;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMO; varying vec3 vMW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMO = position;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMO; varying vec3 vMW; uniform vec4 uNear;')
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float yy = abs(vMO.y) / ${(MEM / 2).toFixed(2)};                       // 0 in the middle of the bilayer, 1 at its surfaces
  float head = smoothstep(0.55, 0.75, yy);
  // lipid head groups: a dense, irregular packing (jittered cells, no square grid)
  // (each membrane of the stack has its own packing: identical patterns stacked in depth would
  // line up in perspective into streaks radiating from the point straight below the camera)
  vec2 q = (abs(vMO.y) > ${(MEM / 2 - 0.1).toFixed(2)} ? vMO.xz : vec2(vMO.x + vMO.z, vMO.y)) / 0.82 + vec2(37.1, 91.7) * floor(vMW.y / 3.0 + 0.5);
  vec2 qi = floor(q), qf = fract(q);
  float dmin = 9.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j));
    vec2 o = fract(sin(vec2(dot(qi + g, vec2(127.1, 311.7)), dot(qi + g, vec2(269.5, 183.3)))) * 43758.5453) * 0.7 + 0.15;
    dmin = min(dmin, length(g + o - qf));
  }
  float bead = 1.0 - smoothstep(0.22, 0.46, dmin);
  float nmpx = length(fwidth(vMW));                   // nm per pixel
  float near = 1.0 - smoothstep(0.6, 2.5, nmpx);
  // head groups a muted cream with dark gaps between them (it read as a flat, glaring field)
  vec3 lip = mix(vec3(0.50, 0.50, 0.26), vec3(0.66, 0.66, 0.44) * (0.55 + 0.55 * bead * near), head);
  diffuseColor.rgb = mix(vec3(0.030, 0.135, 0.018), lip, near);   // from afar: green (chlorophyll-proteins)
  float fr = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition)));
  diffuseColor.a *= mix(0.55, 1.1, head) * (0.45 + 0.9 * fr) * mix(2.6, 1.0, near);
  float dc = distance(vMW, uNear.xyz);
  if (dc < uNear.w) diffuseColor.a *= smoothstep(uNear.w * 0.35, uNear.w, dc);
}`);
  };
  m.customProgramCacheKey = () => 'membrane';
  return m;
}
// large structures near the camera dissolve (screen-door), so they never block the view inside
const NEAR = { value: new THREE.Vector4(0, 0, 1e9, 0) };
function nearFade(m, key) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNear = NEAR;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#ifdef USE_INSTANCING\nvNW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\nvNW = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNW; uniform vec4 uNear;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
float nearK = smoothstep(uNear.w * 0.4, uNear.w, distance(vNW, uNear.xyz));
if (nearK < 0.02) discard;
if (nearK < 0.98) nearK = clamp(nearK + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.22, 0.0, 1.0);`)
      .replace('#include <opaque_fragment>', 'diffuseColor.a = nearK;\n#include <opaque_fragment>');
  };
  m.alphaToCoverage = true;                      // fades through the samples of the antialiasing, almost without grain
  m.customProgramCacheKey = () => 'near-' + key;
  return m;
}
function envelopeMat(color, opacity) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  m.userData.op = opacity;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNear = NEAR;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uNear;')
      .replace('#include <opaque_fragment>', `
float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
diffuseColor.a *= 0.35 + 1.6 * fr * fr;
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'envelope';
  return m;
}

// thylakoids from afar: dark green, granular with their protein complexes (~21 nm apart); the sheets of
// the stroma lamellae are pierced by fenestrations
function thylakoidMat(color, key, holes = false) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, side: holes ? THREE.DoubleSide : THREE.FrontSide });
  nearFade(m, key);
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => {
    base(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float nmpx = length(fwidth(vNW.xz));
  vec2 q = vNW.xz / 23.0; vec2 n = floor(q), f = fract(q); float dm = 9.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 o = fract(sin(vec2(dot(n + g, vec2(127.1, 311.7)), dot(n + g, vec2(269.5, 183.3))) + floor(vNW.y / 24.0)) * 43758.5453) * 0.7 + 0.15; dm = min(dm, length(g + o - f)); }
  float k = 1.0 - smoothstep(4.0, 14.0, nmpx);
  diffuseColor.rgb *= mix(1.0, 0.72 + 0.60 * (1.0 - smoothstep(0.18, 0.42, dm)), k);
  diffuseColor.rgb *= mix(0.30, 1.0, smoothstep(-620.0, 420.0, vNW.y));       // light fades down the stroma
  ${holes ? `vec2 h = vNW.xz / 88.0 + vNW.y / 300.0; vec2 hn = floor(h), hf = fract(h); float hm = 9.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 c = hn + g; vec2 o = fract(sin(vec2(dot(c, vec2(27.1, 61.7)), dot(c, vec2(69.5, 83.3)))) * 43758.5453); float r = 0.10 + 0.20 * fract(o.x * 7.7); if (fract(o.y * 13.3) > 0.45) hm = min(hm, length((g + o - hf) * vec2(1.0, 0.75)) - r); }
  if (hm < 0.0) discard;
  diffuseColor.rgb *= 0.75 + 0.25 * smoothstep(0.0, 0.10, hm);` : ''} }`);
  };
  return m;
}
// a thylakoid of unit radius and thickness with a rounded margin and a wavy edge
function discGeo(v) {
  const N = 48, prof = [[0, 0.5], [0.55, 0.5], [0.955, 0.5], [0.985, 0.36], [1, 0], [0.985, -0.36], [0.955, -0.5], [0.55, -0.5], [0, -0.5]];
  const pos = [], idx = [], col = [];
  for (const [r, y] of prof) for (let j = 0; j <= N; j++) {
    const c = y > 0.4 ? (r > 0.9 ? 0.72 : r > 0.5 ? 0.96 : 1.06) : 0.42; col.push(c, c, c);   // shaded margin, so that the stack reads
    const a = j / N * 2 * PI, w = 1 + 0.045 * sin(2 * a + v * 2.1) + 0.035 * sin(3 * a + v * 4.7) + 0.02 * sin(5 * a + v * 1.3) + 0.012 * sin(8 * a + v);
    pos.push(cos(a) * r * w, y, sin(a) * r * w);
  }
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + 1, c = a + N + 1; idx.push(a, b, c, b, c + 1, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ the scene
export class ChloroScene {
  constructor() {
    this.unit = 1e-9;
    this.scene = new THREE.Scene();
    // the stroma is a dense protein gel, not empty space: a green-grey haze that deepens with distance
    this.scene.background = new THREE.Color(0x24401f);
    this.scene.fog = new THREE.Fog(0x24401f, 1e3, 1e5);
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1e7);
    this.scene.add(this.camera);
    this.scene.add(new THREE.HemisphereLight(0xeef6e0, 0x1c2818, 1.2));
    const sun = new THREE.DirectionalLight(0xfff2d8, 1.5);
    sun.position.set(0.3, 1, 0.4);
    this.scene.add(sun);
    const head = new THREE.DirectionalLight(0xffffff, 1.2);
    head.position.set(0.3, 0.6, 1);
    this.camera.add(head);
    this.tau = -1; this.auto = true; this.lastFire = -10; this.time = 0;
    this.rotor = 0; this.lumenH = 10;
    const rng = this.rng = new Rng(77);
    const g = this.group = new THREE.Group();
    this.scene.add(g);
    this.cytosol = new Cytosol(this.scene, NEAR);
    this.buildChloroplast(g, rng);
    this.buildPatch(g, rng);
    this.buildParticles(g);
    this.labelsSpec = [
      // chloroplast level
      { text: 'Envelope: membranas externa e interna', pos: new V3(-1301, 232, -1577), minL: -5.9, maxL: -4.9 },
      { text: 'Mitocôndria', pos: this.cytosol.mitoPos, minL: -5.75, maxL: -4.95 },
      { text: 'Granum: pilha de tilacoides', pos: this.granaLabel, minL: -6.5, maxL: -5.2 },
      { text: 'Lamela do estroma', pos: new V3(R0 + LAM * 0.5, YTOP + 30, -40), minL: -6.6, maxL: -5.6 },
      { text: 'Grão de amido', pos: this.starchPos, minL: -6.2, maxL: -5.0 },
      { text: 'Plastoglóbulos (lipídios)', pos: this.globPos, minL: -6.3, maxL: -5.4 },
      { text: 'Estroma: RuBisCO, ribossomos, DNA do cloroplasto', pos: new V3(-900, 200, -700), minL: -6.3, maxL: -5.3 },
      // molecular level
      { text: 'Fotossistema II (PSII)', pos: this.cpx.A.label, minL: -7.6, maxL: -6.55 },
      { text: 'Antena LHCII', pos: this.cpx.L.label, minL: -7.6, maxL: -6.75 },
      { text: 'Citocromo b₆f', pos: this.cpx.B.label, minL: -7.6, maxL: -6.55 },
      { text: 'Fotossistema I (PSI) + LHCI', pos: this.cpx.C.label, minL: -7.6, maxL: -6.55 },
      { text: 'ATP sintase', pos: this.cpx.D.label, minL: -7.6, maxL: -6.55 },
      { text: 'RuBisCO', pos: this.cpx.R.label, minL: -7.6, maxL: -6.55 },
      { text: 'Lúmen (janela aberta na membrana de cima)', pos: new V3(HOLE.x - 32, YTOP, HOLE.z - 17), minL: -7.6, maxL: -6.6 },
      { text: 'Membrana do tilacoide (bicamada)', pos: new V3(HOLE.x - HOLE.r - 25, YTOP + MEM + LUMEN / 2 + 2, HOLE.z + 30), minL: -7.6, maxL: -6.8 },
    ];
    this.update(0, 0, 800);
  }

  // ---------------------------------------------------------------- chloroplast
  buildChloroplast(g, rng) {
    const [ax, ay, az] = CHL_AX;
    const shellGeo = (pad) => {
      const geo = new THREE.SphereGeometry(1, 96, 60), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, ...plastidPoint(p.getX(i), p.getY(i), p.getZ(i), pad));
      geo.computeVertexNormals();
      return geo;
    };
    const outer = new THREE.Mesh(shellGeo(0), envelopeMat(0x8cc46a, 0.24));
    const inner = new THREE.Mesh(shellGeo(18), envelopeMat(0x6fae54, 0.20));   // intermembrane space ~10-20 nm
    g.add(outer, inner);
    this.envelope = [outer, inner];
    const inside = (p, pad) => insidePlastid(p.x, p.y, p.z, pad);
    // starch grains and plastoglobuli
    this.starch = [];
    const starchMat = nearFade(new THREE.MeshStandardMaterial({ color: 0xeeeadc, roughness: 0.75 }), 'starch');
    for (const [x, y, z, rx, ry, rz] of [[-1330, 420, 560, 500, 165, 300], [1330, 400, -560, 430, 150, 280], [420, -330, 900, 380, 140, 250]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), starchMat);
      s.scale.set(rx, ry, rz); s.position.set(x, y, z); s.rotation.y = rng.range(0, PI);
      g.add(s); this.starch.push({ c: new V3(x, y, z), r: max(rx, ry, rz), mesh: s, size: s.scale.clone() });
    }
    this.starchPos = new V3(-1330, 600, 560);
    // nothing of the thylakoids goes through a grain, nor over the two that lie on top
    const byStarch = (x, y, z, r, h) => this.starch.some(s => Math.hypot((s.c.x - x) / (s.r + r), (s.c.z - z) / (s.r * 0.62 + r)) < 1 && y + h > s.c.y - 190 && (s.c.y > 0 || y - h < s.c.y + 170));
    // grana: irregular stacks of 4-27 thylakoids (10 on average), 300-600 nm wide, axes roughly along y
    const grana = [{ c: new V3(0, 0, 0), R: G0.R, n: G0.n, focal: true }, { c: new V3(R0 + LAM + 220, YTOP - (10 - 1) * REPEAT / 2, 0), R: 220, n: 10, G1: true }];
    const half = (q) => q.n * REPEAT / 2;
    let tries = 0;
    while (grana.length < 74 && tries++ < 14000) {
      const R = rng.range(150, 285), n = max(4, min(27, Math.round(4 + 6.5 * -Math.log(1 - 0.96 * rng.next()))));
      const x = rng.range(-1, 1) * ax * 0.93, z = rng.range(-1, 1) * az * 0.93, q = { R, n, c: new V3(x, plastidBend(x, z) + rng.range(-1, 1) * ay * 0.72, z) };
      const h = half(q);
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => [h, -h].some(s => !inside(new V3(x + a * R, q.c.y + s, z + b * R), 45)))) continue;
      // two stacks stay apart sideways, or one above the other
      if (grana.some(p => Math.hypot(p.c.x - x, p.c.z - z) < p.R + R + 55 && abs(p.c.y - q.c.y) < half(p) + h + 45)) continue;
      if (byStarch(x, q.c.y, z, R + 70, h)) continue;
      // keep the space above the patch clear (the camera comes from +y)
      if (q.c.y + h > YTOP && Math.hypot(x - R0, z) < 560 + R * 0.4) continue;
      grana.push(q);
    }
    this.grana = grana;
    const lg = grana.slice(2).sort((a, b) => Math.hypot(a.c.x + 700, a.c.z + 300, a.c.y - 300) - Math.hypot(b.c.x + 700, b.c.z + 300, b.c.y - 300))[0];
    this.granaLabel = lg.c.clone().add(new V3(0, half(lg) + 30, 0));
    // plastoglobules: lipid droplets that bud from the curved edges of the thylakoids
    const glob = [];
    for (let i = 2; i < grana.length; i++) for (let k = 0; k < 2; k++) if (rng.next() < 0.55) {
      const q = grana[i], a = rng.range(0, 2 * PI), r = rng.range(28, 62), p = q.c.clone().add(new V3(cos(a) * (q.R + r * 0.8), rng.range(-0.9, 1) * half(q), sin(a) * (q.R + r * 0.8)));
      if (inside(p, 80) && p.distanceTo(PATCH) > 600) glob.push(new THREE.Matrix4().compose(p, new Q4(), new V3(r, r, r)));
    }
    const gi = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), nearFade(new THREE.MeshStandardMaterial({ color: 0xc9962e, roughness: 0.35 }), 'glob'), glob.length);
    glob.forEach((m, i) => gi.setMatrixAt(i, m));
    g.add(gi);
    const gp = glob.map(m => new V3().setFromMatrixPosition(m));
    this.globPos = gp.sort((a, b) => Math.hypot(a.x - 500, a.z + 900) - a.y - Math.hypot(b.x - 500, b.z + 900) + b.y)[0];
    // instanced thylakoid discs (all grana but the focal one, which is built in detail)
    const discs = [[], [], [], []], tint = new THREE.Color();
    for (const q of grana) {
      if (q.focal) continue;
      const tilt = new Q4().setFromEuler(new THREE.Euler(rng.range(-0.12, 0.12), 0, rng.range(-0.12, 0.12)));
      q.tilt = tilt; q.v = rng.int(0, 3); q.rot = rng.range(0, 2 * PI); q.sh = rng.range(0.86, 1.1);
      let dx = 0, dz = 0;                        // the discs shift a little on each other, the edges drift
      for (let k = 0; k < q.n; k++) {
        dx += rng.range(-5, 5); dz += rng.range(-5, 5);
        const p = new V3(dx, (k - (q.n - 1) / 2) * REPEAT, dz).applyQuaternion(tilt).add(q.c);
        const rot = tilt.clone().multiply(new Q4().setFromAxisAngle(UP, q.rot + k * 0.05 + rng.range(-0.06, 0.06)));
        discs[q.v].push({ m: new THREE.Matrix4().compose(p, rot, new V3(q.R * rng.range(0.95, 1.03), DISC, q.R * q.sh * rng.range(0.95, 1.03))), s: rng.range(0.82, 1.12) * (k === q.n - 1 ? 1.12 : 1) });
      }
    }
    const dm = thylakoidMat(0x2b7a24, 'disc'); dm.vertexColors = true;
    discs.forEach((list, v) => {
      if (!list.length) return;
      const di = new THREE.InstancedMesh(discGeo(v), dm, list.length);
      list.forEach((d, i) => { di.setMatrixAt(i, d.m); di.setColorAt(i, tint.setScalar(d.s)); });
      g.add(di);
    });
    // stroma lamellae: thylakoids that wind around each granum as right-handed helices, joining its
    // discs, and run on as undulating sheets to the neighbouring grana
    const P = [], I = [], sect = [[0, 0.5], [0.9, 0.5], [1, 0], [0.9, -0.5], [0, -0.5]];
    for (const q of grana) {
      if (q.focal) continue;
      const pitch = 8 * REPEAT, H = q.n * REPEAT, starts = 4;
      for (let s = 0; s < starts; s++) {
        const turns = H / pitch, m = max(6, Math.ceil(turns * 30)), o = P.length / 3, f = rng.range(0, 6);
        for (let i = 0; i <= m; i++) {
          const t = i / m, a = -(s / starts + t * turns) * 2 * PI + q.rot, w = (62 + 34 * sin(a * 2 + f) + 18 * sin(a * 5 + f)) * min(1, 6 * min(t, 1 - t) + 0.15);
          for (const [u, v] of sect) {
            const r = q.R * 0.95 + (w + q.R * 0.05) * u, p = new V3(cos(a) * r, (t - 0.5) * (H - DISC) + v * DISC, sin(a) * r * q.sh).applyQuaternion(q.tilt).add(q.c);
            P.push(p.x, p.y, p.z);
          }
          if (i) for (let j = 0; j < 4; j++) { const b = o + (i - 1) * 5 + j; I.push(b, b + 1, b + 5, b + 1, b + 6, b + 5); }
        }
      }
    }
    const joined = new Set();
    for (let i = 1; i < grana.length; i++) {
      const a = grana[i], near = grana.filter(q => q !== a && !q.focal && abs(q.c.y - a.c.y) < half(q) + half(a)).sort((p, q) => p.c.distanceTo(a.c) - q.c.distanceTo(a.c)).slice(0, 4);
      for (const b of near) {
        const key = [i, grana.indexOf(b)].sort((x, y) => x - y).join();
        if (joined.has(key)) continue;
        joined.add(key);
        const dx = b.c.x - a.c.x, dz = b.c.z - a.c.z, D = Math.hypot(dx, dz);
        if (D - a.R - b.R > 520) continue;
        const ux = dx / D, uz = dz / D, sheets = max(1, Math.round(min(a.n, b.n) / 4.5));
        for (let s = 0; s < sheets; s++) {
          const lo = max(a.c.y - half(a), b.c.y - half(b)) + 15, hi = min(a.c.y + half(a), b.c.y + half(b)) - 15;
          if (hi < lo) break;
          const y0 = lo + (hi - lo) * (s + rng.range(0.2, 0.8)) / sheets, y1 = y0 + rng.range(-30, 30), w = rng.range(90, min(a.R, b.R) * 0.95), f = rng.range(0, 6), o = P.length / 3, m = 12, n = 8;
          if (y0 > YTOP - 60 && Math.hypot((a.c.x + b.c.x) / 2 - R0, (a.c.z + b.c.z) / 2) < 480) continue;
          if ([0.3, 0.5, 0.7].some(t => byStarch(a.c.x + dx * t, y0, a.c.z + dz * t, w * 0.8, 20))) continue;
          for (let i2 = 0; i2 <= m; i2++) for (let j = 0; j < 2 * n; j++) {
            const t = i2 / m, top = j < n, v = top ? j / (n - 1) * 2 - 1 : 1 - (j - n) / (n - 1) * 2, len = a.R * 0.8 + t * (D - (a.R + b.R) * 0.8);
            const ww = w * (0.78 + 0.22 * (2 * t - 1) ** 2 + 0.10 * sin(t * 7 + f * v)), e = abs(v) === 1 ? 0.18 : 0.5;
            P.push(a.c.x + ux * len - uz * v * ww, y0 + (y1 - y0) * t + 11 * sin(t * 6 + f) + 9 * sin(v * 2.5 + f) + (top ? e : -e) * DISC, a.c.z + uz * len + ux * v * ww);
            if (i2) { const q0 = o + (i2 - 1) * 2 * n, jn = (j + 1) % (2 * n); I.push(q0 + j, q0 + jn, q0 + j + 2 * n, q0 + jn, q0 + jn + 2 * n, q0 + j + 2 * n); }
          }
        }
      }
    }
    const lg2 = new THREE.BufferGeometry();
    lg2.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lg2.setIndex(I); lg2.computeVertexNormals();
    g.add(new THREE.Mesh(lg2, thylakoidMat(0x3f8530, 'lam', true)));
    // ribosomes (70S, ~20 nm) and the chloroplast DNA (nucleoids) in the stroma
    const rib = [];
    for (let i = 0; i < 1400; i++) {
      const p = new V3(rng.range(-1, 1) * ax, rng.range(-1, 1) * ay, rng.range(-1, 1) * az);
      p.y += plastidBend(p.x, p.z);
      if (!inside(p, 40) || grana.some(q => abs(p.y - q.c.y) < q.n * REPEAT / 2 + 12 && Math.hypot(p.x - q.c.x, p.z - q.c.z) < q.R + 12)) continue;
      rib.push(new THREE.Matrix4().compose(p, new Q4(), new V3(10, 10, 10)));
    }
    const ri = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), nearFade(new THREE.MeshStandardMaterial({ color: 0xc89a6a, roughness: 0.6 }), 'rib'), rib.length);
    rib.forEach((m, i) => ri.setMatrixAt(i, m));
    g.add(ri);
    // RuBisCO and the other soluble proteins: the stroma is packed with them
    {
      const N = 9000, pos = new Float32Array(N * 3);
      for (let i = 0; i < N;) {
        const p = new V3(rng.range(-1, 1) * ax, rng.range(-1, 1) * ay, rng.range(-1, 1) * az); p.y += plastidBend(p.x, p.z);
        if (!inside(p, 30) || p.distanceTo(PATCH) < 190) continue;
        pos.set([p.x, p.y, p.z], i++ * 3);
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pm = this.dust = new THREE.PointsMaterial({ color: 0x86b48c, size: 24, transparent: true, opacity: 0.5, depthWrite: false });
      pm.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (length(gl_PointCoord - 0.5) > 0.5) discard;'); };
      g.add(new THREE.Points(geo, pm));
    }
    for (const c of [new V3(-700, 60, -640), new V3(820, -120, 700)]) {
      const pts = [];
      for (let k = 0; k < 60; k++) pts.push(c.clone().add(new V3(rng.range(-90, 90), rng.range(-60, 60), rng.range(-90, 90))));
      const dna = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 1.2, 5), nearFade(new THREE.MeshStandardMaterial({ color: 0x8ab0ff, roughness: 0.5 }), 'dna'));
      g.add(dna);
    }
    this.inside = inside;
  }

  // ---------------------------------------------------------------- focal granum and molecular patch
  buildPatch(g, rng) {
    const mats = this.mats = { mem: membraneMat(0.5), memLam: membraneMat(0.5) };
    const P = this.patch = new THREE.Group();
    g.add(P);
    // a membrane slab: a full disc of bilayer, centred at y; the upper membrane of the top
    // thylakoid has the round window through which the lumen is seen
    const slab = (R, y, k, hole = null) => {
      const sh = new THREE.Shape();
      for (let j = 0; j < 128; j++) { const a = j / 128 * 2 * PI, r = R * wavy(a, k); if (j) sh.lineTo(cos(a) * r, -sin(a) * r); else sh.moveTo(cos(a) * r, -sin(a) * r); }
      sh.closePath();
      if (hole) { const h = new THREE.Path(); h.absarc(hole.x, -hole.z, hole.r, 0, 2 * PI, true); sh.holes.push(h); }
      const geo = new THREE.ExtrudeGeometry(sh, { depth: MEM, bevelEnabled: false, curveSegments: 96 });
      geo.rotateX(-PI / 2); geo.translate(0, -MEM / 2, 0);   // shape (x, y) -> (x, -z)
      const m = new THREE.Mesh(geo, mats.mem);
      m.position.y = y;
      P.add(m);
    };
    // G0: its thylakoids; for each, two membranes and the margin that joins them
    for (let k = 0; k < G0.n; k++) {
      const yc = YTOP - k * REPEAT;
      slab(R0, yc + (LUMEN + MEM) / 2, k, k === 0 ? HOLE : null);
      slab(R0, yc - (LUMEN + MEM) / 2, k);
      // margin: a torus joining the two membranes, open where the lamella leaves the top thylakoid
      const open = k === 0, a0 = open ? LAM_A[1] : 0, a1 = 2 * PI + (open ? LAM_A[0] : 0), line = [];
      for (let j = 0; j <= 128; j++) { const a = a0 + j / 128 * (a1 - a0), r = R0 * wavy(a, k); line.push(new V3(cos(a) * r, 0, sin(a) * r)); }
      const tor = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(open ? line : line.slice(0, -1), !open), 160, (LUMEN + MEM) / 2, 8, !open), mats.mem);
      tor.position.y = yc;
      P.add(tor);
    }
    // the stroma lamella from the top thylakoid (+x) to granum G1
    // (its margins leave the edge of the disc in smooth curves, with no corner anywhere)
    const V2 = THREE.Vector2, onDisc = (f, r = R0) => new V2(cos(f) * r, sin(f) * r), xE = R0 + LAM + 22;
    const sideA = new THREE.CubicBezierCurve(onDisc(LAM_A[0]), new V2(224, -138), new V2(300, -122), new V2(xE, -152));
    const sideB = new THREE.CubicBezierCurve(onDisc(LAM_A[1]), new V2(254, 58), new V2(302, -8), new V2(xE, 2));
    const pts = [];
    for (let j = 0; j <= 20; j++) pts.push(onDisc(LAM_A[1] + (LAM_A[0] - LAM_A[1]) * j / 20, R0 - 2));
    pts.push(...sideA.getPoints(30).slice(1));
    for (let j = 1; j < 24; j++) { const f = -PI / 2 + PI * j / 24; pts.push(new V2(xE + cos(f) * 77, -75 + sin(f) * 77)); }
    pts.push(...sideB.getPoints(30).reverse());
    const lgeo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new V2(q.x, -q.y))), { depth: MEM, bevelEnabled: false });
    lgeo.rotateX(-PI / 2); lgeo.translate(0, -MEM / 2, 0);
    for (const s of [1, -1]) {
      const m = new THREE.Mesh(lgeo, mats.memLam);
      m.position.y = YTOP + s * (LUMEN + MEM) / 2;
      P.add(m);
    }
    for (const c of [sideA, sideB]) {
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.getPoints(24).map(q => new V3(q.x, 0, q.y))), 60, (LUMEN + MEM) / 2, 8), mats.mem);
      m.position.y = YTOP;
      P.add(m);
    }
    // complexes
    const flipDown = new Q4().setFromAxisAngle(new V3(1, 0, 0), PI);   // stroma side down (lower membrane)
    const upY = YTOP + (LUMEN + MEM) / 2, loY = YTOP - (LUMEN + MEM) / 2;
    const add = (geo, pos, q = new Q4(), mat = complexMat()) => { const m = new THREE.Mesh(geo, mat); m.position.copy(pos); m.quaternion.copy(q); P.add(m); return m; };
    const cpx = this.cpx = {};
    // PSII (A) and its LHCII in the lower membrane of the top thylakoid (appressed region)
    const psii = psiiGeo(), lhc = lhciiGeo(), b6f = b6fGeo(), psi = psiGeo(), atp = atpGeo(), ring = cRingGeo(), head = headGeo(), rub = rubiscoGeo();
    const A = add(psii, new V3(R0 - 88, loY, -24), flipDown.clone().multiply(new Q4().setFromAxisAngle(UP, 0.3)), complexMat());
    cpx.A = { mesh: A, label: new V3(R0 - 88, loY - 9, -14) };
    // P680 and QB in world (patch) coordinates: local (4.4, -0.8, 0) and (3.4, 1.4, 0), flipped
    const toW = (m, v) => v.clone().applyQuaternion(m.quaternion).add(m.position);
    cpx.A.p680 = toW(A, new V3(4.4, -0.8, 0)); cpx.A.qb = toW(A, new V3(3.4, 1.6, 0)); cpx.A.oec = toW(A, new V3(4.4, -2.6, 0));
    const L1 = add(lhc, new V3(R0 - 104, loY, -14), flipDown, complexMat());
    const L2 = add(lhc, new V3(R0 - 72, loY, -12), flipDown, complexMat());
    add(lhc, new V3(R0 - 120, loY, -30), flipDown);
    add(lhc, new V3(R0 - 60, loY, -40), flipDown);
    cpx.L = { mesh: L1, label: new V3(R0 - 106, loY - 6, -8), meshes: [L1, L2] };
    // more PSII in the appressed membranes of the stack below (simplified copies)
    // Density and neighbour distance of the tomograms: ~1400 PSII/µm² (nearest one ~21 nm away, no
    // crystal), ~450 b6f/µm², both only in appressed membranes; free LHCII fills the gaps.
    const crowd = [{ psii: [], lhc: [], b6f: [] }, { psii: [], lhc: [], b6f: [], psi: [] }];   // seen through the window; behind
    const turn = (up) => { const q = new Q4().setFromAxisAngle(UP, rng.range(0, 2 * PI)); return up ? q : flipDown.clone().multiply(q); };
    const scatter = (y, up, list, n, gap, taken, zone) => {
      for (let i = 0, t = 0; i < n && t < n * 60; t++) {
        const a = rng.range(0, 2 * PI), r = zone * sqrt(rng.next()), x = HOLE.x + cos(a) * r, z = HOLE.z + sin(a) * r;
        if (Math.hypot(x, z) > R0 - 14 || taken.some(p => Math.hypot(p[0] - x, p[1] - z) < (p[2] + gap))) continue;
        taken.push([x, z, gap]); i++;
        list.push(new THREE.Matrix4().compose(new V3(x, y, z), turn(up), new V3(1, 1, 1)));
      }
    };
    const aX = R0 - 88, bX = R0 - 42;            // the named PSII and b6f, and the way between them kept free for plastoquinone
    const named = [[aX, -24, 12], [bX, -30, 7], [R0 - 104, -14, 5], [R0 - 72, -12, 5], [R0 - 120, -30, 5], [R0 - 60, -40, 5], [R0 - 74, -26, 5], [R0 - 60, -27, 5]];
    for (let k = 0; k < 4; k++) for (const s of k ? [1, -1] : [-1]) {
      const y = YTOP - k * REPEAT + s * (LUMEN + MEM) / 2, taken = k ? [] : named.slice(), zone = k < 2 ? 112 : 70, A0 = PI * zone * zone * 1e-6;
      scatter(y, s > 0, crowd[k ? 1 : 0].psii, Math.round(1415 * A0), 10.5, taken, zone);
      scatter(y, s > 0, crowd[k ? 1 : 0].b6f, Math.round(446 * A0), 5, taken, zone);
      scatter(y, s > 0, crowd[k ? 1 : 0].lhc, Math.round(2200 * A0), 3.6, taken, zone);
    }
    SEG = LITE ? 7 : 9;
    const lite = { psii: psiiGeo(), lhc: lhciiGeo(), b6f: b6fGeo(), rub: rubiscoGeo() };
    SEG = FINE;
    // PSI in the end membrane, around the window
    scatter(upY, true, crowd[1].psi, 22, 11, [[HOLE.x, HOLE.z, HOLE.r], [R0 - 12, -30, 13], [R0 - 150, -45, 12], [R0 - 130, -70, 8]], 125);
    const full = { psii, lhc, b6f };
    for (const [set, geo] of [[crowd[0], full], [crowd[1], { ...lite, psi }]]) for (const k in set) {
      const im = new THREE.InstancedMesh(geo[k], complexMat(), set[k].length);
      set[k].forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false;
      P.add(im);
    }
    // cytochrome b6f (B), also in the lower membrane, near the margin
    const B = add(b6f, new V3(R0 - 42, loY, -30), flipDown.clone().multiply(new Q4().setFromAxisAngle(UP, 0.9)), complexMat());
    cpx.B = { mesh: B, label: new V3(R0 - 42, loY - 10, -22) };
    cpx.B.qo = toW(B, new V3(1.4, -1.5, -1.6)); cpx.B.cytf = toW(B, new V3(3.0, -5.6, 1.5));
    // PSI (C) in the stroma-exposed end membrane (upper membrane of the top thylakoid), and FNR
    const C = add(psi, new V3(R0 - 12, upY, -30), new Q4().setFromAxisAngle(UP, -0.4), complexMat());
    cpx.C = { mesh: C, label: new V3(R0 - 12, upY + 8, -22) };
    cpx.C.p700 = toW(C, new V3(0, -1.0, 0)); cpx.C.pc = toW(C, new V3(0.5, -4.4, 0)); cpx.C.fd = toW(C, new V3(0, 5.6, -1));
    const fnr = add(new THREE.SphereGeometry(1, 18, 12).scale(2.6, 2.2, 2.6), new V3(R0 - 2, upY + 7.5, -34), new Q4(), new THREE.MeshStandardMaterial({ color: 0xe8c440, roughness: 0.5 }));
    cpx.F = { mesh: fnr, pos: fnr.position.clone() };
    // more PSI and ATP synthase on the lamella and the end membrane
    for (const [x, y, z, r] of [[R0 + 70, upY, -40, 0.4], [R0 + 160, upY, -70, 2.0], [R0 + 120, loY, -50, 1.0], [R0 - 150, upY, -45, 1.3]]) add(psi, new V3(x, y, z), y < YTOP ? flipDown.clone().multiply(new Q4().setFromAxisAngle(UP, r)) : new Q4().setFromAxisAngle(UP, r));
    add(b6f, new V3(R0 + 105, upY, -28), new Q4().setFromAxisAngle(UP, 0.2));
    // ATP synthase (D) at the margin, on the stroma-exposed side; its rotor turns
    const Dpos = new V3(R0 + 16, upY, -24);
    const D = add(atp, Dpos, new Q4());
    const rotor = add(ring, Dpos, new Q4());
    const hd = add(head, Dpos, new Q4());
    cpx.D = { mesh: D, rotor, head: hd, label: Dpos.clone().add(new V3(0, 21, 0)), ring: Dpos.clone(), headPos: Dpos.clone().add(new V3(0, 12.6, 0)) };
    for (const [x, z] of [[R0 + 140, -30], [R0 + 210, -90], [R0 - 130, -70]]) {
      const p = new V3(x, upY, z);
      add(atp, p); const r2 = add(ring, p); add(head, p);
      (this.extraRotors ||= []).push(r2);
    }
    // RuBisCO in the stroma above (~50% of the soluble protein of the chloroplast)
    const rubMat = complexMat();
    const R = add(rub, new V3(R0 + 8, YTOP + 30, -62), new Q4().setFromEuler(new THREE.Euler(0.3, 0.5, 0.1)), rubMat);
    cpx.R = { mesh: R, label: new V3(R0 + 8, YTOP + 38, -56), pos: R.position.clone() };
    const rubList = [];
    for (let i = 0; i < 130; i++) {
      const p = new V3(R0 + rng.range(-200, 160), YTOP + rng.range(18, 120), rng.range(-110, -8));
      if (p.distanceTo(R.position) < 16 || p.distanceTo(cpx.D.headPos) < 16) continue;
      if (Math.hypot(p.x - HOLE.x, p.z - HOLE.z) < HOLE.r + 12 && p.y < YTOP + 140) continue;   // keep the view into the window clear
      rubList.push(new THREE.Matrix4().compose(p, new Q4().setFromEuler(new THREE.Euler(rng.range(0, 6), rng.range(0, 6), 0)), new V3(1, 1, 1)));
    }
    const ri = new THREE.InstancedMesh(lite.rub, complexMat(), rubList.length);
    rubList.forEach((m, i) => ri.setMatrixAt(i, m));
    P.add(ri);
    // the complexes that light up during the cycle
    this.glow = { A: A.material, B: B.material, C: C.material, L1: L1.material, L2: L2.material, R: rubMat };
    // the PQ pool in the membrane and a few plastocyanins in the lumen (at rest)
    const pq = [];
    for (let i = 0; i < 14; i++) pq.push(new THREE.Matrix4().compose(new V3(R0 - rng.range(0, 160), loY + rng.range(-0.8, 0.8), -rng.range(5, 60)), new Q4().setFromEuler(new THREE.Euler(0, rng.range(0, 6), 0)), new V3(0.9, 0.4, 0.4)));
    const pqi = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), new THREE.MeshStandardMaterial({ color: 0xf0e070, roughness: 0.4 }), pq.length);
    pq.forEach((m, i) => pqi.setMatrixAt(i, m));
    P.add(pqi);
  }

  // ---------------------------------------------------------------- animated particles
  buildParticles(g) {
    const P = this.patch;
    const sph = (r, color, emissive = 0x000000, n = 1) => {
      const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshStandardMaterial({ color, emissive, roughness: 0.4 }), n);
      m.count = 0; m.frustumCulled = false; P.add(m); return m;
    };
    this.parts = {
      photon: sph(0.6, 0xfff2a0, 0xfff2a0, 4),
      exc: sph(0.9, 0xc8ff80, 0xa8ff60, 4),          // excitation energy
      e: sph(0.45, 0x80f0ff, 0x60e8ff, 12),           // electrons
      h: sph(0.42, 0xff5a4a, 0x601010, 64),           // protons
      h2o: sph(0.55, 0x6ab0ff, 0x000000, 4),
      o2: sph(0.6, 0xd8f0ff, 0x203040, 4),
      pq: sph(0.75, 0xf6a040, 0x301800, 2),           // PQH2 on its way
      pc: sph(1.6, 0x3a6ee8, 0x000000, 4),            // plastocyanin carrying the electron
      fd: sph(1.2, 0xa0452a, 0x000000, 1),            // ferredoxin
      nadph: sph(0.9, 0xe060d0, 0x401030, 3),
      atp: sph(0.85, 0xffc040, 0x403000, 4),
      adp: sph(0.75, 0xc0a060, 0x000000, 3),
      co2: sph(0.6, 0x505050, 0x000000, 2),
      pga: sph(0.75, 0xb8e050, 0x203000, 2),
    };
    this.parts.photon.scale.set(1, 1, 1);
    this._m = new THREE.Matrix4();
    this._s = new V3();
  }

  // ---------------------------------------------------------------- animation
  fire() { this.tau = 0; }
  // by night no cycle starts; the starch grains follow the hour (k: 1 at the opening hour)
  setDay(d, k) {
    this.night = d.night;
    const f = k > 1 ? 0.92 + (k - 1) * 0.5 : 0.92 - (1 - k) * 0.75;
    // fuller than a healthy evening (k > 1.4: greening), a grain only has room to grow upwards, or it would go
    // through the thylakoids; the one under them hardly grows at all
    const more = max(0, min(1, (k - 1.4) / 0.2)), w = min(f, 1.107) + 0.04 * more;
    for (const s of this.starch) { const top = s.c.y > 0; s.mesh.scale.copy(s.size).multiplyScalar(top ? w : min(f, 0.95)); if (top) s.mesh.scale.y *= 1 + 0.25 * more; }
  }
  step() {
    if (this.tau < 0) return -1;
    let k = 0;
    STEPS.forEach((s, i) => { if (this.tau >= s.t) k = i; });
    return k;
  }

  // view-dependent: large structures near the camera dissolve
  setCamera(posLocal, dist) {
    NEAR.value.set(posLocal.x, posLocal.y, posLocal.z, dist * 0.9);
    this.scene.fog.near = dist * 2.2; this.scene.fog.far = dist * 12;
  }

  setDetail(L) {
    // the envelope fades as the view goes inside the chloroplast
    const a = THREE.MathUtils.smoothstep(-L, 5.25, 5.9);
    // outside the envelope is the cytoplasm; inside, the stroma
    this.scene.background.copy(CYTOSOL).lerp(STROMA, a);
    this.scene.fog.color.copy(this.scene.background);
    this.cytosol.setOut(1 - a);
    this.dust.opacity = 0.5 * (1 - THREE.MathUtils.smoothstep(-L, 5.7, 6.1));   // close up the proteins are drawn one by one
    for (const e of this.envelope) e.material.opacity = e.material.userData.op * (1 - 0.85 * a);
  }

  update(dt, time, pxScale) {
    this.time = time;
    // automatic cycle every ~16 s while the patch is on screen
    if (this.tau < 0 && this.auto && !this.night && time - this.lastFire > 16) this.fire();
    if (this.tau >= 0) {
      if (this.tau === 0) this.lastFire = time;
      this.tau += dt;
      if (this.tau > CYCLE) { this.tau = -1; this.lastFire = time; }
    }
    const t = this.tau;
    const c = this.cpx, P = this.parts, m = this._m;
    const on = (a, b) => t >= a && t < b;
    const u = (a, b) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
    const ease = (x) => x * x * (3 - 2 * x);
    const put = (mesh, list) => {
      mesh.count = list.length;
      list.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
      mesh.instanceMatrix.needsUpdate = true;
    };
    const path = (pts, x) => {
      const n = pts.length - 1, s = min(n - 1e-6, x * n), i = floor(s), f = ease(s - i);
      return pts[i].clone().lerp(pts[i + 1], f);
    };
    const glowSet = (mat, k, col = [0.6, 1.0, 0.3]) => mat.emissive.setRGB(col[0] * k, col[1] * k, col[2] * k);

    // 1. photons and excitation
    const ph = [], exc = [];
    const upY = YTOP + (LUMEN + MEM) / 2, loY = YTOP - (LUMEN + MEM) / 2;
    const lhcP = c.L.mesh.position;
    // one O2 takes four photons at each photosystem: all are drawn, the first one slower
    const el = [];
    for (const s of [0, 0.7, 1.15, 1.6]) {
      const a = s + (s ? 0.4 : 0.55), b = a + (s ? 0.3 : 0.55);          // reaches the antenna, reaches P680
      if (on(s, a)) ph.push(lhcP.clone().add(new V3(-30, 60, 25)).lerp(lhcP, ease(u(s, a))));
      if (on(a - 0.05, b)) exc.push(lhcP.clone().lerp(c.A.p680, ease(u(a - 0.05, b))));
      if (on(b - 0.1, b + 0.5)) el.push(c.A.p680.clone().lerp(c.A.qb, ease(u(b - 0.1, b + 0.5))));    // to QB...
      if (on(b + 0.1, b + 0.8)) el.push(c.A.oec.clone().lerp(c.A.p680, ease(u(b + 0.1, b + 0.8))));   // ...and one from the water in its place
    }
    const ps1 = c.C.mesh.position.clone().add(new V3(-4, 0, 6.2)), FOUR = [0, 0.2, 0.4, 0.6];
    for (const s of FOUR) {
      if (on(6.2 + s, 6.7 + s)) ph.push(ps1.clone().add(new V3(20, 60, 30)).lerp(ps1, ease(u(6.2 + s, 6.7 + s))));
      if (on(6.65 + s, 7.0 + s)) exc.push(ps1.clone().lerp(c.C.p700, u(6.65 + s, 7.0 + s)));
    }
    put(P.photon, ph); put(P.exc, exc);
    glowSet(this.glow.L1, on(0.4, 1.0) ? 0.5 * sin(PI * u(0.4, 1.0)) : 0);
    glowSet(this.glow.A, on(0.9, 2.6) ? 0.35 * sin(PI * u(0.9, 2.6)) : 0, [1, 0.4, 0.2]);
    glowSet(this.glow.C, on(6.6, 7.6) ? 0.4 * sin(PI * u(6.6, 7.6)) : 0, [1, 0.5, 0.2]);
    glowSet(this.glow.B, on(4.6, 5.8) ? 0.35 * sin(PI * u(4.6, 5.8)) : 0, [1, 0.6, 0.2]);
    glowSet(this.glow.R, on(10.7, 13.2) ? 0.35 * sin(PI * u(10.7, 13.2)) : 0, [0.4, 1, 0.6]);

    // the same four electrons along the chain
    for (const s of FOUR) {
      if (on(4.7 + s, 5.5 + s)) el.push(path([c.B.qo, c.B.cytf], u(4.7 + s, 5.5 + s)));
      if (on(6.9 + s, 7.7 + s)) el.push(path([c.C.p700, c.C.mesh.position.clone().add(new V3(0, 2.4, -1)), c.C.fd], u(6.9 + s, 7.7 + s)));
    }
    put(P.e, el);

    // water splitting: two H2O at the OEC, O2 leaving, 4 H+ into the lumen
    const w = [], o2 = [];
    if (on(1.8, 2.9)) { w.push(c.A.oec.clone().add(new V3(1.5, 1.5, 1.2)), c.A.oec.clone().add(new V3(-1.2, 1.7, -1))); }
    if (on(2.9, 4.8)) { const p = c.A.oec.clone().add(new V3(0, 2, 0)).lerp(c.A.oec.clone().add(new V3(12, 2.5, 22)), ease(u(2.9, 4.8))); o2.push(p, p.clone().add(new V3(0.9, 0.2, 0))); }
    put(P.h2o, w); put(P.o2, o2);

    // protons: a population in the lumen that grows with each cycle and drains through the ATP synthase
    // (12 H+ for each O2: 4 of the water and 8 at the cytochrome b6f, two per electron; the same 12 go out)
    const pump = (t >= 3.5 ? 4 : 0) + (t >= 5.9 ? 8 : 0);
    const drain = t >= 9.0 ? min(12, floor(u(9.0, 10.6) * 12)) : 0;
    const nL = THREE.MathUtils.clamp(this.lumenH + pump - drain, 4, 40);
    const hs = [];
    const lr = this.rng;
    for (let i = 0; i < nL; i++) {
      const a = i * 2.399, sp = 0.4;
      const x = R0 - 150 + ((i * 37.7) % 230) + 6 * sin(time * sp * 1.3 + a);
      const z = -6 - ((i * 23.3) % 70) + 5 * cos(time * sp + a * 1.7);
      const y = YTOP + 2.6 * sin(time * 0.9 + a * 3.1);
      hs.push(new V3(x, y, z));
    }
    // the protons of the water and of the Qo site arriving, those of QB taken from the stroma
    if (on(2.9, 3.5)) for (let k = 0; k < 4; k++) hs.push(c.A.oec.clone().lerp(c.A.oec.clone().add(new V3(-8 + k * 5, 2.4, 6 - k * 3)), u(2.9, 3.5)));
    if (on(2.9, 3.4)) for (let k = 0; k < 4; k++) hs.push(c.A.qb.clone().add(new V3(k * 2 - 3, -6, 2)).lerp(c.A.qb, u(2.9, 3.4)));
    if (on(4.8, 5.9)) for (let k = 0; k < 8; k++) hs.push(c.B.qo.clone().lerp(c.B.qo.clone().add(new V3(-7 + k * 2, 3, 5 - (k % 2) * 3)), u(4.8, 5.9)));
    for (const s of [0, 0.4]) if (on(7.8 + s, 8.4 + s)) hs.push(c.F.pos.clone().add(new V3(5, 6, 4)).lerp(c.F.pos, u(7.8 + s, 8.4 + s)));
    // through the ATP synthase: from the lumen into the c-ring, out to the stroma
    if (on(8.9, 10.6)) {
      for (let k = 0; k < 4; k++) {
        const f = (u(8.9, 10.6) * 3 + k / 4) % 1;                      // four at a time, three times: the 12
        const a = c.D.ring.clone().add(new V3(3.4, -(LUMEN + MEM) / 2 + 1, 0)), b = c.D.ring.clone().add(new V3(3.4, 0, 0)), e2 = c.D.ring.clone().add(new V3(6, 4, 2));
        hs.push(path([a, b, e2], f));
      }
    }
    put(P.h, hs.slice(0, 64));
    if (t < 0 || t >= CYCLE - dt) this.lumenH = THREE.MathUtils.clamp(this.lumenH, 6, 26);

    // PQH2, two electrons each: from QB through the membrane to the Qo site of b6f
    put(P.pq, [0, 0.4].filter((s) => on(3.1 + s, 4.7 + s)).map((s) => path([c.A.qb, c.A.qb.clone().lerp(c.B.qo, 0.5).add(new V3(0, 0.8, -6)), c.B.qo], u(3.3 + s, 4.7 + s))));
    // plastocyanin, one electron each: from cyt f through the lumen to PsaF of PSI
    const pcRest = c.B.cytf.clone().add(new V3(-2, 2.2, 0)), pcWay = [pcRest, pcRest.clone().lerp(c.C.pc, 0.5).add(new V3(0, 0, 4)), c.C.pc];
    put(P.pc, [t >= 5.4 && t < 6.9 ? path(pcWay, u(5.6, 6.6)) : t >= 6.9 && t < 9 ? c.C.pc : pcRest, ...FOUR.slice(1).filter((s) => on(5.6 + s, 6.6 + s)).map((s) => path(pcWay, u(5.6 + s, 6.6 + s)))]);
    // ferredoxin (one is drawn for the four electrons): docks under PSI's ridge, then carries the electrons to FNR
    const fdRest = c.C.fd.clone().add(new V3(-6, 3, 4));
    put(P.fd, [t >= 6.8 && t < 7.4 ? fdRest.clone().lerp(c.C.fd, u(6.8, 7.2)) : t >= 7.4 && t < 8.2 ? c.C.fd.clone().lerp(c.F.pos.clone().add(new V3(-2.5, 0.5, 2)), u(7.4, 8.0)) : t >= 8.2 && t < 9 ? c.F.pos.clone().add(new V3(-2.5, 0.5, 2)).lerp(fdRest, u(8.2, 9)) : fdRest]);
    // NADP+ -> NADPH at FNR, drifting toward RuBisCO
    const nadph = [];
    for (const s of [0, 0.4]) {                                      // two for each O2
      if (on(7.7 + s, 8.4 + s)) nadph.push(c.F.pos.clone().add(new V3(4, 5, 2)).lerp(c.F.pos.clone().add(new V3(1.5, 2.6, 0)), u(7.7 + s, 8.2 + s)));
      if (on(8.4 + s, 12.2)) nadph.push(c.F.pos.clone().add(new V3(1.5, 2.6, 0)).lerp(c.R.pos.clone().add(new V3(5 - 6 * s, -3, 3 + 5 * s)), ease(u(8.4 + s, 11.6))));
    }
    put(P.nadph, nadph);
    // ATP synthase: the rotor turns (faster while protons flow), ATP leaves the beta subunits
    const flow = on(8.9, 10.6) ? 1 : this.night ? 0 : 0.06;
    this.rotor += dt * flow * (2 * PI * 12 / 14 / 1.7) * (t >= 0 ? 1 : 0.3);   // a step of the c14 ring per H+: 12 of the 14
    c.D.rotor.rotation.y = this.rotor;
    for (const r of this.extraRotors || []) r.rotation.y = this.rotor * 0.7 + 1;
    const atp = [], adp = [];
    for (let k = 0; k < 3; k++) {
      const t0 = 9.1 + k * 0.5, a = k * 2 * PI / 3 + 0.5, site = c.D.headPos.clone().add(new V3(cos(a) * 4.2, -1, sin(a) * 4.2));
      if (on(t0 - 0.5, t0)) adp.push(site.clone().add(new V3(cos(a) * 6, -2, sin(a) * 6)).lerp(site, u(t0 - 0.5, t0)));
      if (on(t0, t0 + 3)) atp.push(site.clone().lerp(k === 0 ? c.R.pos.clone().add(new V3(-5, -2, 3)) : site.clone().add(new V3(cos(a) * 16, 10, sin(a) * 16)), ease(u(t0, t0 + 2.6))));
    }
    put(P.atp, atp); put(P.adp, adp);
    // Calvin cycle: CO2 reaches RuBisCO, two 3-PGA leave
    const co2 = [], pga = [];
    if (on(10.7, 11.6)) co2.push(c.R.pos.clone().add(new V3(-14, 12, 10)).lerp(c.R.pos.clone().add(new V3(-3, 3, 2)), ease(u(10.7, 11.6))));
    if (on(12.2, 14)) for (const s of [1, -1]) pga.push(c.R.pos.clone().add(new V3(3 * s, 4, 2)).lerp(c.R.pos.clone().add(new V3(16 * s, 14, 10)), ease(u(12.2, 14))));
    put(P.co2, co2); put(P.pga, pga);
  }
}
