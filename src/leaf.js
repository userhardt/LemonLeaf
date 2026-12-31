// Macro scale (units: millimetres): one leaf of Citrus limonia on a piece of twig.
// The blade, its veins and oil glands come from leafmodel.js; here they become meshes and the
// shader of the leaf surface (veins as relief and colour, translucent glands, close-up detail).
import { foliageBackdrop } from './backdrop.js';
import { STOMA_GLSL, UnderGas } from './under.js';
import { PORE, SICK } from './day.js';
import * as THREE from 'three';
import { SHAPE_A, SHAPE_B, LB, WH, XC, PETIOLE, halfWidth, height, normal, thickness, world, leafModel, partAt, midribHalf, VEIN_GLSL, MOTTLE_GLSL, RIB_U, EPI_CELL } from './leafmodel.js';
import { jitterTable, JIT_N } from './rng.js';

const V3 = THREE.Vector3;
const { abs, min, max, sin, cos, PI } = Math;

// ------------------------------------------------------------------ vein texture
// RGBA over the blade (u = x, v = y): R = veins up to the tertiaries, G = oil glands, B = kind of vein
// of the vein (midrib brightest), A = 1. Drawn once on a canvas with the "lighten" mode (per-channel
// maximum), so the veins and the glands do not erase each other.
const TX0 = -1, TX1 = LB + 1, TY0 = -WH - 1, TY1 = WH + 1;
function veinTexture(big) {
  const W = big ? 4096 : 2048, H = W / 2;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighten';
  const sx = W / (TX1 - TX0), sy = H / (TY1 - TY0);
  const px = (x) => (x - TX0) * sx, py = (y) => (y - TY0) * sy;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const M = leafModel();
  const KIND_B = { midrib: 255, secondary: 200, intramarginal: 165, intersecondary: 135, tertiary: 100 };
  for (const v of M.veins) {
    const n = v.pts.length;
    // draw in short runs so the width can taper along the vein
    const run = 6;
    for (let i = 0; i < n - 1; i += run) {
      const r = v.r0 + (v.r1 - v.r0) * (i / max(1, n - 1));
      // the visible vein is wider than its bundle (sheath and its extensions), the midrib much more
      const t = v.pts[i][0] / LB;
      const vis = v.midrib ? midribHalf(v.pts[i][0]) * (0.62 - 0.22 * t) : r * (v.order === 1 ? 2.2 : 1.8);
      const k0 = [1, 0.78, 0.42, 0.26][v.order] * (v.midrib ? 1 - 0.25 * t : 1);
      // nested strokes (lighten): a rounded profile, brightest on the crest of the vein
      const passes = v.midrib ? [[1, 0.55], [0.75, 0.72], [0.5, 0.87], [0.25, 1]] : v.order === 1 ? [[1, 0.7], [0.5, 1]] : [[1, 1]];
      for (const [wf, kf] of passes) {
        g.lineWidth = max(1.1, 2 * vis * sx * wf);
        const k = Math.round(k0 * kf * 255);
        g.strokeStyle = `rgb(${k},0,${KIND_B[v.kind]})`;
        g.beginPath();
        g.moveTo(px(v.pts[i][0]), py(v.pts[i][1]));
        for (let j = i + 1; j <= min(n - 1, i + run); j++) g.lineTo(px(v.pts[j][0]), py(v.pts[j][1]));
        g.stroke();
      }
    }
  }
  for (const gl of M.glands) {
    const rad = max(0.9, gl.r * sx);
    const grd = g.createRadialGradient(px(gl.x), py(gl.y), 0, px(gl.x), py(gl.y), rad * 1.25);
    const k = gl.side > 0 ? 255 : 150;   // abaxial glands show less from above
    grd.addColorStop(0, `rgb(0,${k},0)`); grd.addColorStop(0.75, `rgb(0,${k * 0.8 | 0},0)`); grd.addColorStop(1, 'rgb(0,0,0)');
    g.fillStyle = grd;
    g.beginPath(); g.arc(px(gl.x), py(gl.y), rad * 1.25, 0, 2 * PI); g.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.flipY = false;                                         // the first row is the lowest y, as in leafUV
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 16;      // three.js clamps to what the card offers; the blade is nearly always seen at an angle
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

export function jitterTexture() {
  const t = new THREE.DataTexture(jitterTable(), JIT_N, JIT_N, THREE.RGFormat, THREE.FloatType);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
}

// ------------------------------------------------------------------ blade geometry
// The blade is a closed solid: the adaxial face, the abaxial face (both offset from the
// mid-surface by the local thickness, with the midrib bulging beneath) and the strip of the margin.
const NX = 340, NS = 72;   // samples along the midrib, and per half across the blade
// the first samples follow the round profile of the midrib (RIB_U, the same as in the section), the others the lamina
function yAt(j, x, w) {
  const k = abs(j - NS), mh = min(midribHalf(x), w * 0.5), n = RIB_U.length - 1;
  return Math.sign(j - NS) * (k <= n ? mh * RIB_U[k] : mh + (w - mh) * Math.pow((k - n) / (NS - n), 1.35));
}
// tubes and lathes repeat their first line of vertices as the last one; each got half of the normal there, which
// shows as a crease. Every "stride" vertices, "count" of them have a twin "twin" places further on
function closeSeam(g, stride, count, twin) {
  const N = g.attributes.normal, n = new V3(), m = new V3();
  for (let i = 0; i + twin < N.count; i += stride) for (let k = 0; k < count; k++) {
    n.fromBufferAttribute(N, i + k).add(m.fromBufferAttribute(N, i + k + twin)).normalize();
    N.setXYZ(i + k, n.x, n.y, n.z); N.setXYZ(i + k + twin, n.x, n.y, n.z);
  }
}
function bladeGeometry() {
  const nRow = 2 * NS + 1, nV = (NX + 1) * nRow;
  const pos = new Float32Array(nV * 2 * 3 + (NX + 1) * 2 * 2 * 3), lxy = new Float32Array(pos.length / 3 * 2), side = new Float32Array(pos.length / 3);
  const idx = [];
  const n = [0, 0, 0], p = [0, 0, 0], th = [0, 0];
  let v = 0;
  const put = (x, y, sgn) => {
    world(x, y, p); normal(x, y, n); thickness(x, y, th);
    const o = sgn > 0 ? th[0] : -th[1];
    pos[v * 3] = p[0] + n[0] * o; pos[v * 3 + 1] = p[1] + n[1] * o; pos[v * 3 + 2] = p[2] + n[2] * o;
    lxy[v * 2] = x; lxy[v * 2 + 1] = y; side[v] = sgn;
    return v++;
  };
  const xs = [];
  for (let i = 0; i <= NX; i++) { const t = i / NX, s = LB * (1 - t + 0.04 * sin(PI * t) * t); xs.push(LB - (s < 6 ? s * s / 6 : s)); }   // denser at the apex, and the more so on its round tip
  const face = (sgn) => {
    const base = v;
    for (let i = 0; i <= NX; i++) {
      const w = halfWidth(xs[i]);
      for (let j = 0; j < nRow; j++) put(xs[i], yAt(j, xs[i], w), sgn);
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < nRow - 1; j++) {
      const a = base + i * nRow + j, b = a + nRow;
      if (sgn > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  };
  face(1); face(-1);
  // margin: a strip from the adaxial edge to the abaxial edge on each side, with the margin's own
  // vertices (slightly rounded: the lamina thins toward the edge)
  for (const sgn of [1, -1]) {
    const base = v;
    for (let i = 0; i <= NX; i++) {
      const w = halfWidth(xs[i]) * sgn;
      put(xs[i], w, 1); put(xs[i], w, -1);
    }
    for (let i = 0; i < NX; i++) {
      const a = base + i * 2, b = a + 2;
      if (sgn > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, v * 3), 3));
  g.setAttribute('leafxy', new THREE.BufferAttribute(lxy.subarray(0, v * 2), 2));
  g.setAttribute('side', new THREE.BufferAttribute(side.subarray(0, v), 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}
// coarse mid-surface used only for picking (a ray test against ~5k triangles instead of ~90k)
function pickGeometry() {
  const nx = 86, ns = 16, nRow = 2 * ns + 1, pos = [], idx = [], p = [0, 0, 0];
  for (let i = 0; i <= nx; i++) {
    const x = LB * i / nx, w = halfWidth(x);
    for (let j = 0; j < nRow; j++) { world(x, (j / ns - 1) * w, p); pos.push(...p); }
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nRow - 1; j++) { const a = i * nRow + j, b = a + nRow; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

// ------------------------------------------------------------------ petiole, twig
// The leaf of Citrus is unifoliolate compound: the blade is articulated on the petiole (a visible
// joint), and the petiole carries narrow wings. It sits on a green young twig, with a spine in the
// axil of the leaf (Rangpur lime trees are spiny) and an axillary bud.
function petioleCurve() {
  const b = world(0, 0);
  // it starts a little inside the base of the blade (under the midrib), so there is no gap at
  // the articulation, and ends inside the twig
  return new THREE.CatmullRomCurve3([
    new V3(b[0] + 0.6, b[1] - 0.02, 0),
    new V3(b[0] - 0.8, b[1] - 0.1, 0.02),
    new V3(b[0] - 4, b[1] - 0.6, 0.1),
    new V3(b[0] - 8.5, b[1] - 2.0, 0.25),
    new V3(b[0] - PETIOLE, b[1] - 4.2, 0.3),
  ]);
}
function wingGeometry(curve, s0 = 0) {
  // two thin wings along the petiole, obovate: widest (~1.5 mm) near the blade, narrow at the base
  const pos = [], idx = [], nrm = [];
  const N = 40;
  for (const sgn of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const u = i / N;                         // 0 at the blade, 1 at the twig
      const s = s0 + u * (0.92 - s0);
      const p = curve.getPointAt(s), tng = curve.getTangentAt(s);
      const lat = new V3(0, 0, -sgn);          // the blade's y axis is world -z
      const up = new V3().crossVectors(lat, tng).multiplyScalar(-sgn).normalize();
      let w = 0.55 + 1.45 * Math.pow(1 - u, 1.6) * (0.4 + 0.6 * sin(PI * min(1, (1 - u) * 1.6 + 0.2)));
      w = 0.45 + (w - 0.45) * Math.sqrt(min(1, u / 0.07));    // rounded off at the articulation
      const inner = p.clone().addScaledVector(lat, 0.45), outer = p.clone().addScaledVector(lat, w).addScaledVector(up, 0.15 * (1 - u));
      for (const q of [inner, outer]) { pos.push(q.x, q.y + 0.06, q.z); nrm.push(up.x, up.y, up.z); }
      for (const q of [inner, outer]) { pos.push(q.x, q.y - 0.06, q.z); nrm.push(-up.x, -up.y, -up.z); }
    }
    for (let i = 0; i < N; i++) {
      const a = base + i * 4, b = a + 4;
      idx.push(a, b, a + 1, a + 1, b, b + 1);                // top
      idx.push(a + 2, a + 3, b + 2, a + 3, b + 3, b + 2);    // bottom
      idx.push(a + 1, b + 1, a + 3, a + 3, b + 1, b + 3);    // edge
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ scene
export class LeafScene {
  constructor() {
    this.unit = 1e-3;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b07);          // until the foliage is drawn (setEnvironment)
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.01, 5000);
    this.scene.add(this.camera);
    this.hemi = new THREE.HemisphereLight(0xf6f8ee, 0x6a7458, 1.2);   // sky above, light bounced from below
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff6e2, 1.8);   // sunlight from above
    this.sun.position.set(0.55, 0.85, 0.4);   // a morning sun, not quite overhead: the fold and the arch read in light and shade
    this.scene.add(this.sun);
    const head = new THREE.DirectionalLight(0xffffff, 0.7);
    head.position.set(-0.4, 0.6, 1);
    this.camera.add(head);
    this.meshes = [];
    this.colorMode = 'natural';
    this.vis = { twig: true };
    this.clipPlane = new THREE.Plane(new V3(1, 0, 0), 1e6);
    this.clipOn = false;
    this.sectionPlane = null;
    this.hideAll = false;
    this.hovered = null; this.selected = null; this.selPart = null;
    this.onChange = null;
  }

  // builds everything; onProgress(0..1) between the steps, which give the page back to the browser
  async load(onProgress) {
    const breathe = async (f) => { onProgress?.(f); await new Promise(r => setTimeout(r, 0)); };
    await breathe(0.05);
    leafModel();
    await breathe(0.3);
    const big = !window.matchMedia('(max-width: 900px), (max-height: 560px)').matches;
    this.veinTex = veinTexture(big);
    this.jitTex = jitterTexture();
    await breathe(0.6);
    this.U = {
      uVein: { value: this.veinTex }, uJit: { value: this.jitTex }, uMode: { value: 0 },
      uSel: { value: new THREE.Vector4(0, 0, 0, 0) }, uHole: { value: new THREE.Vector4(0, 0, 0, 1) }, uPore: PORE, uSick: SICK, uPx: { value: 1 }, uTexel: { value: new THREE.Vector2(1 / this.veinTex.image.width, 1 / this.veinTex.image.height) },
    };
    const blade = new THREE.Mesh(bladeGeometry(), this.bladeMaterial());
    blade.name = 'blade'; blade.userData.part = 'blade';
    blade.raycast = () => {};   // picked through the coarse mid-surface below
    this.blade = blade;
    this.scene.add(blade);
    this.pickMesh = new THREE.Mesh(pickGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    this.pickMesh.visible = false;
    this.pickMesh.userData.part = 'blade';
    this.scene.add(this.pickMesh);
    this.gas = new UnderGas(this.scene);                     // at the stomata, seen from below
    await breathe(0.85);

    const curve = this.petiole = petioleCurve();
    const green = (c, rough = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, side: THREE.DoubleSide });
    const petLen = curve.getLength(), sArt = 1.25 / petLen;   // the joint, ~0.65 mm behind the blade's edge
    const petG = new THREE.TubeGeometry(curve, 160, 0.72, 36, false);
    {
      // radius along the petiole: thin where it runs under the midrib into the blade, the joint, then
      // the petiole proper, swelling into a pulvinus where it is inserted on the twig
      const P = petG.attributes.position, UV = petG.attributes.uv, c = new V3(), d = new V3();
      const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      for (let i = 0; i < P.count; i++) {
        const u = UV.getX(i), mm = u * petLen;
        curve.getPointAt(u, c);
        d.fromBufferAttribute(P, i).sub(c);
        let k = 0.45 + 0.55 * sm(0.2, 1.1, mm);                       // into the blade, under the midrib
        k *= 1 - 0.09 * Math.exp(-(((mm - 1.25) / 0.16) ** 2));       // groove of the articulation
        k *= 1 + 0.07 * Math.exp(-(((mm - 1.55) / 0.22) ** 2));       // collar just below it
        k *= 1 + 0.45 * sm(petLen - 2.6, petLen - 0.6, mm);           // pulvinus at the base
        d.multiplyScalar(k).add(c);
        P.setXYZ(i, d.x, d.y, d.z);
      }
      petG.computeVertexNormals(); closeSeam(petG, 37, 1, 36);
    }
    const petMat = green(0x55803a);
    petMat.vertexColors = true;
    {
      // the joint and the pulvinus are paler, yellowish green
      const P = petG.attributes.position, UV = petG.attributes.uv, col = [];
      const base = new THREE.Color(0x55803a), pale = new THREE.Color(0x9aac62);
      for (let i = 0; i < P.count; i++) {
        const mm = UV.getX(i) * petLen;
        const t = Math.max(Math.exp(-(((mm - 1.3) / 0.3) ** 2)), 0.6 * Math.min(1, Math.max(0, (mm - (petLen - 2.2)) / 1.2)));
        const cc = new THREE.Color(0xffffff).lerp(pale.clone().multiply(new THREE.Color(1 / base.r, 1 / base.g, 1 / base.b)), t);
        col.push(cc.r, cc.g, cc.b);
      }
      petG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    }
    const pet = new THREE.Mesh(petG, petMat);
    pet.userData.part = 'petiole';
    const wing = new THREE.Mesh(wingGeometry(curve, sArt + 0.02), green(0x4f7a32, 0.45));
    wing.userData.part = 'wing';
    // the articulation is the groove and collar of the petiole itself; this invisible ring keeps it
    // pickable as its own part
    const t0 = curve.getTangentAt(sArt);
    const art = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.6, 18), green(0x9aa860, 0.6));
    art.position.copy(curve.getPointAt(sArt));
    art.quaternion.setFromUnitVectors(new V3(0, 1, 0), t0);
    art.userData.part = 'articulation';
    art.userData.ghost = true;
    Object.assign(art.material, { transparent: true, opacity: 0, depthWrite: false });
    // twig: along -z, below the end of the petiole. A single node with half an internode on each side (the
    // next leaves would sit beyond the cuts), bending a little at the node, as citrus shoots do
    const end = curve.getPointAt(1);
    const twigC = new THREE.CatmullRomCurve3([new V3(end.x - 3.2, end.y - 1.1, 23), new V3(end.x - 1.5, end.y - 0.7, 10), new V3(end.x - 1.0, end.y - 0.4, 0), new V3(end.x - 2.0, end.y, -12), new V3(end.x - 4.4, end.y + 0.5, -27)]);
    const node = 0.46, twigLen = twigC.getLength(), perMm = 1 / twigLen;   // arc fraction where the petiole meets the twig (z ≈ 0); arc fraction of one millimetre
    // young citrus twig: green, finely ridged, with pale lenticels and an uneven tint
    const twigMat = green(0x5d7f3c, 0.6);
    twigMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTw;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvTw = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vTw;
float twH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float twN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(twH(i), twH(i + vec2(1, 0)), f.x), mix(twH(i + vec2(0, 1)), twH(i + vec2(1, 1)), f.x), f.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 q = vec2(vTw.x * ${twigLen.toFixed(1)}, vTw.y * 6.0);                       // along the twig, around it
  float ridge = 0.5 + 0.5 * sin(vTw.y * 6.2832 * 7.0 + twN(q * vec2(0.3, 1.0)) * 2.0);
  // older bark towards the base of the twig (v = 0 end) turns olive-brown, in streaks
  float age = smoothstep(0.55, 0.0, vTw.x) * smoothstep(0.35, 0.75, twN(q * vec2(0.25, 0.9)) + 0.25 * (1.0 - vTw.x));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.31, 0.17), age * 0.55);
  diffuseColor.rgb *= 0.80 + 0.22 * ridge + 0.22 * (twN(q * 0.6) - 0.5) + 0.08 * (twN(q * 3.1) - 0.5);
  // lenticels: small, irregularly placed, elongated along the stem, buff with a darker rim
  vec2 c = q * vec2(1.1, 1.8); vec2 id = floor(c);
  vec2 f = fract(c) - 0.5 - (vec2(twH(id + 7.3), twH(id + 3.1)) - 0.5) * 0.6;
  float rr = length(f * vec2(1.0, 2.6)), sz = 0.05 + 0.05 * twH(id + 1.7);
  float on = step(0.86, twH(id));
  float len = on * (1.0 - smoothstep(sz, sz + 0.05, rr));
  float rim = on * (1.0 - smoothstep(sz + 0.03, sz + 0.09, rr)) - len;
  diffuseColor.rgb *= 1.0 - 0.25 * rim;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.44, 0.30), len * 0.65);
}`);
    };
    const twigG = new THREE.TubeGeometry(twigC, 80, 1.7, 32, false);
    {
      // taper towards the young tip, and a faintly angular section (young citrus shoots are
      // ridged, three-angled, before they round off), with node swelling where the petiole joins
      const P = twigG.attributes.position, UV = twigG.attributes.uv, c = new V3(), d = new V3();
      for (let i = 0; i < P.count; i++) {
        const u = UV.getX(i), th = UV.getY(i) * 2 * PI;
        twigC.getPointAt(u, c);
        d.fromBufferAttribute(P, i).sub(c);
        const k = (1.08 - 0.22 * u) * (1 + 0.035 * Math.cos(3 * th + 0.4)) * (1 + 0.1 * Math.exp(-(((u - node) * twigLen / 2.2) ** 2)));
        d.multiplyScalar(k).add(c);
        P.setXYZ(i, d.x, d.y, d.z);
      }
      // normals stay radial: the changes are small, and recomputing them would mark the seam
    }
    const twig = new THREE.Mesh(twigG, twigMat);
    twig.userData.part = 'twig';
    // the cut ends of the piece of twig: green bark, cambium, pale wood with rays, pith
    for (const u of [0, 1]) {
      const R = 1.7 * (1.08 - 0.22 * u), cap = new THREE.CircleGeometry(1, 48, 0, 2 * PI);
      const P = cap.attributes.position, col = [];
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i), y = P.getY(i), r = Math.hypot(x, y), th = Math.atan2(y, x);
        const k = R * (1 + 0.035 * Math.cos(3 * th + 0.4));
        P.setXY(i, x * k, y * k);
        const c = r > 0.86 ? [0.27, 0.40, 0.16] : r > 0.8 ? [0.45, 0.55, 0.22] : r > 0.25 ? [0.80, 0.80, 0.62] : r > 0.2 ? [0.62, 0.66, 0.45] : [0.88, 0.88, 0.74];
        col.push(...c);
      }
      cap.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const capM = new THREE.Mesh(cap, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }));
      capM.position.copy(twigC.getPointAt(u));
      capM.quaternion.setFromUnitVectors(new V3(0, 0, 1), twigC.getTangentAt(u));
      twig.add(capM);
    }
    // a point on the twig's surface: arc fraction u, direction "out" (projected off the axis)
    const onTwig = (u, out, sink) => {
      const a = twigC.getPointAt(u), t = twigC.getTangentAt(u);
      const o = out.clone().addScaledVector(t, -out.dot(t)).normalize();
      return { p: a.addScaledVector(o, 1.7 * (1.08 - 0.22 * u) * 1.1 * sink), o, t };
    };
    // axillary spine: a modified shoot in the leaf axil, beside the bud. Slender, a little curved,
    // flaring into the bark at its base, green there and hardening to a straw-brown, sharp tip.
    const thornG = (() => {
      const L = 7, pts = [];
      for (let i = 0; i <= 90; i++) {
        const t = i / 90;
        const r = 0.40 * Math.pow(1 - t, 1.25) + 0.16 * Math.exp(-((t / 0.17) ** 2)) + 0.004;   // a broad foot that sinks into the bark: a flared skirt would stick out of it
        pts.push(new THREE.Vector2(r, -0.9 + t * (L + 0.9)));
      }
      const g = new THREE.LatheGeometry(pts, 40);
      const P = g.attributes.position, col = [];
      const cG = new THREE.Color(0x6f8f45), cS = new THREE.Color(0xb8a868), cB = new THREE.Color(0x6b4a2a);
      for (let i = 0; i < P.count; i++) {
        const y = P.getY(i), t = Math.max(0, y / L);
        P.setX(i, P.getX(i) + 0.9 * t * t);                    // curved slightly forwards
        const c = t < 0.55 ? cG.clone().lerp(cS, Math.max(0, (t - 0.25) / 0.3)) : cS.clone().lerp(cB, (t - 0.55) / 0.45);
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals(); closeSeam(g, Infinity, 91, 40 * 91);
      return g;
    })();
    const thornMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.35, side: THREE.DoubleSide });
    const thorn = new THREE.Mesh(thornG, thornMat);
    {
      const s = onTwig(node + 1.85 * perMm, new V3(0.75, 0.65, 0), 0.92);   // beside the bud, around the stem
      thorn.position.copy(s.p);
      // pointing out of the axil, leaning towards the shoot tip
      // standing out sideways, in the plane of the leaf (so it reads against the stem from above),
      // ~35° off the stem, leaning towards the shoot tip
      const side = new V3(1, 0.2, 0).addScaledVector(s.t, -s.t.x).normalize();
      const dir = side.addScaledVector(s.t, 1.3).normalize();
      thorn.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir);
    }
    thorn.userData.part = 'thorn';
    // axillary bud: small, pointed, wrapped in a few scales, sitting in the axil just above the
    // petiole, half sunk in the bark
    const budG = (() => {
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        pts.push(new THREE.Vector2(0.42 * Math.pow(Math.sin(PI * Math.min(1, t * 0.95 + 0.05)), 0.75) * (1 - 0.35 * t) + 0.002, -0.25 + t * 1.15));
      }
      const g = new THREE.LatheGeometry(pts, 36);
      const P = g.attributes.position, col = [];
      const c0 = new THREE.Color(0x7d9448), c1 = new THREE.Color(0x8a7a44);
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i), z = P.getZ(i), y = P.getY(i), th = Math.atan2(z, x);
        const seam = Math.pow(Math.abs(Math.cos(1.5 * th)), 8);   // edges of three overlapping scales
        const c = c0.clone().lerp(c1, Math.min(1, Math.max(0, y / 0.9)) * 0.7).multiplyScalar(1 - 0.35 * seam);
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals(); closeSeam(g, Infinity, 41, 36 * 41);
      return g;
    })();
    const bud = new THREE.Mesh(budG, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.6 }));
    {
      const s = onTwig(node + 1.4 * perMm, new V3(0.9, 0.3, 0), 0.84);   // just above the pulvinus
      bud.position.copy(s.p);
      bud.quaternion.setFromUnitVectors(new V3(0, 1, 0), s.o.clone().multiplyScalar(0.6).addScaledVector(s.t, 0.8).normalize());
    }
    bud.userData.part = 'bud';
    for (const m of [pet, wing, art, twig, thorn, bud]) { this.scene.add(m); m.name = m.userData.part; }
    this.meshes = [blade, pet, wing, art, twig, thorn, bud];
    this.box = new THREE.Box3().setFromObject(blade);
    this.applyMaterials();
    onProgress?.(1);
  }

  bladeMaterial() {
    const U = this.U;
    // the cuticle makes the upper face glossy: a clear coat over a matte green surface
    const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.62, metalness: 0, side: THREE.DoubleSide, clearcoat: 0.6, clearcoatRoughness: 0.36 });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 leafxy; attribute float side; varying vec2 vLeaf; varying float vSide; varying vec3 vW;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvLeaf = leafxy; vSide = side; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform sampler2D uVein; uniform int uMode; uniform vec4 uSel; uniform vec4 uHole; uniform vec2 uTexel; uniform float uSick;
varying vec2 vLeaf; varying float vSide; varying vec3 vW;
${VEIN_GLSL}
${STOMA_GLSL}
vec2 leafUV(vec2 p) { return vec2((p.x - ${TX0.toFixed(1)}) / ${(TX1 - TX0).toFixed(1)}, (p.y - ${TX0 === -1 ? TY0.toFixed(1) : TY0}) / ${(TY1 - TY0).toFixed(1)}); }
// Close up a texel covers many pixels, and between texels a straight blend shows the grid in the relief:
// there the four neighbours are blended with a smooth (B-spline) curve.
vec4 veinTex(vec2 uv, float px) {
  vec4 t = texture2D(uVein, uv);
  float k = 1.0 - smoothstep(0.008, 0.016, px);
  if (k <= 0.0) return t;
  vec2 q = uv / uTexel - 0.5, i = floor(q), f = q - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 g0 = w0 + w1, g1 = w2 + w3, a = (i - 0.5 + w1 / g0) * uTexel, b = (i + 1.5 + w3 / g1) * uTexel;
  vec4 s = (textureLod(uVein, a, 0.0) * g0.x + textureLod(uVein, vec2(b.x, a.y), 0.0) * g1.x) * g0.y
         + (textureLod(uVein, vec2(a.x, b.y), 0.0) * g0.x + textureLod(uVein, b, 0.0) * g1.x) * g1.y;
  return mix(t, s, k);
}
float vHeight(vec2 uv, float s, float px) { vec4 t = veinTex(uv, px); return s > 0.0 ? -0.6 * t.r + 0.35 * t.g : 1.0 * t.r + 0.25 * t.g; }
${MOTTLE_GLSL}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
vec2 uvL = leafUV(vLeaf);
float sd = vSide;                                            // +1 adaxial, -1 abaxial, 0 margin
float pxmm = length(fwidth(vW));                             // mm per pixel
if (uPx < 0.002) pxmm = uPx;                                 // close up the derivative is too noisy
vec4 vt = veinTex(uvL, pxmm);
float order = texture2D(uVein, uvL).b;
vec3 ad = vec3(0.016, 0.062, 0.009), ab = vec3(0.16, 0.27, 0.07);
float far = smoothstep(0.03, 0.10, pxmm);                    // from arm's length
// the strip of the margin is pale, but thinner than a pixel from afar: there it goes with the face that is seen, or it breaks into dots
if (far > 0.5 && fwidth(vSide) > 0.05) sd = cameraPosition.y > vW.y ? 1.0 : -1.0;
vec3 base = sd > 0.5 ? ad : sd < -0.5 ? ab : vec3(0.12, 0.22, 0.05);
if (sd > -0.5) base *= mix(vec3(1.0), vec3(1.28, 1.20, 0.75), far);      // the sky it reflects washes the green out
{
  float mot = lfNoise(vLeaf * 0.35) * 0.6 + lfNoise(vLeaf * 1.3) * 0.4;   // uneven chlorophyll, cm and mm scale
  base *= 0.86 + 0.28 * mot;
  float hw = max(0.5, ${halfWidthGLSL()});
  float edge = smoothstep(0.93, 1.0, abs(vLeaf.y) / hw);                 // slightly paler, thinner margin
  base = mix(base, base * vec3(1.2, 1.25, 1.05), edge * 0.35);
  base = mix(base, base * vec3(1.25, 1.2, 0.9), (1.0 - smoothstep(0.0, 12.0, vLeaf.x)) * 0.5);   // younger tissue at the base
}
float sickM = uSick > 0.0 ? uSick * mottle(vLeaf) : 0.0;
base = mix(base * (1.0 + 0.35 * uSick), (sd > 0.5 ? vec3(0.23, 0.235, 0.022) : vec3(0.40, 0.41, 0.10)) * (0.9 + 0.2 * lfNoise(vLeaf * 1.3)), sickM * 0.9);
vec3 veinC = sd > 0.5 ? mix(vec3(0.075, 0.16, 0.03), vec3(0.2, 0.27, 0.06), step(0.9, order)) : mix(vec3(0.50, 0.58, 0.22), vec3(0.66, 0.66, 0.36), step(0.9, order));
veinC = mix(veinC, sd > 0.5 ? vec3(0.34, 0.31, 0.05) : vec3(0.66, 0.62, 0.22), 0.6 * uSick);      // yellow veins
float vr = vt.r * (sd > 0.5 ? (order > 0.9 ? 0.8 : 0.62) : 0.85);
if (order > 0.9 && sd > 0.5) veinC *= 0.8 + 0.35 * vt.r * vt.r;          // the midrib is rounded: paler on its crest
vec3 col = mix(base, veinC, vr);
// oil glands: slightly darker, glassy dots above; small pale bumps beneath
vec3 pale = vec3(0.10, 0.11, 0.012);                         // the gland over yellowed tissue
col = mix(col, sd > 0.5 ? mix(vec3(0.03, 0.085, 0.012), pale, sickM * 0.8) : vec3(0.30, 0.42, 0.14), vt.g * 0.55);
// close up: the areoles (minor veins) and the epidermal cells
float near = 1.0 - smoothstep(0.012, 0.04, pxmm);
if (near > 0.0 && sd > 0.5) {                                // the oil cavity shows through the cuticle: a crisp glassy dot
  float gd = smoothstep(0.30, 0.55, vt.g), core = smoothstep(0.6, 0.95, vt.g);
  col = mix(col, mix(vec3(0.022, 0.07, 0.010), pale, sickM * 0.8), (gd - core) * near * 0.55);
  col = mix(col, mix(vec3(0.085, 0.17, 0.028), pale * 1.7, sickM * 0.8), core * near * 0.6 * (0.4 + 0.6 * smoothstep(0.0008, 0.003, pxmm)));
}
float mv = 0.0;
if (near > 0.0 && abs(vLeaf.y) > 0.6) {
  float d = minorVein(vLeaf);
  mv = 1.0 - smoothstep(0.012, 0.012 + max(pxmm, 0.004), d);
  col = mix(col, sd > 0.0 ? col * 1.6 + vec3(0.02, 0.03, 0.0) : vec3(0.48, 0.55, 0.22), mv * near * (sd > 0.0 ? (uMode == 1 ? 0.5 : 0.1) : 0.45));
}
float cellK = 1.0 - smoothstep(0.0045, 0.009, pxmm);
vec2 hG = vec2(0.0); float hAO = 1.0, hEm = 1.0;             // lower face: slope of the relief (leaf axes), shade in the pores, brightness
if (cellK > 0.0 && sd > 0.0) {
  // epidermal cells (~17 µm), polygonal outlines; no stomata on this face
  float cs = ${(EPI_CELL * 1e-3).toFixed(3)};
  vec2 q = vLeaf / cs; vec2 n = floor(q), f = fract(q);
  float m1 = 8.0, m2 = 8.0; vec2 cid = vec2(0.0), d1 = vec2(0.0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)); vec2 o = vec2(lfHash(n + g), lfHash(n + g + 17.3)) * 0.8 + 0.1;
    float dd = length(g + o - f);
    if (dd < m1) { m2 = m1; m1 = dd; cid = n + g; d1 = g + o - f; } else if (dd < m2) m2 = dd;
  }
  float wall = 1.0 - smoothstep(0.03, 0.03 + pxmm / cs * 1.5, m2 - m1);
  col = mix(col, col * 0.62, wall * cellK);
  // Each epidermal cell bulges, and the anticlinal wall between two of them sits in a groove. Take the
  // cell as a paraboloid: the slope at a point is then the vector to the cell's own centre, which the
  // loop above has already found (d1), so the relief costs no second sampling. The crease where two
  // domes meet falls exactly on the line the wall darkens. Milder than the relief of the lower face
  // (0.5 against 0.8 further down): up here a thicker cuticle rounds the outlines off.
  hG = d1 * 0.9 * cellK;
  col *= 1.0 + (lfHash(cid + 5.9) - 0.5) * 0.34 * cellK * (1.0 - 0.6 * smoothstep(0.0015, 0.004, pxmm));     // no two cells let the same light through
} else if (cellK > 0.0 && sd < -0.5) {
  // the lower face: long polygonal cells in rows, and the stomata among them
  vec2 s1, A[9]; ivec2 c1; stomataAround(vLeaf, s1, c1, A);
  vec2 r = (vLeaf - s1) * 1000.0;                              // µm from the nearest stoma
  float px = max(pxmm * 1000.0, 0.02);
  vec4 ts = textureLod(uVein, leafUV(s1), 0.0);
  bool st = minorVeins(s1).y > 0.021 && ts.r < 0.3 && ts.g < 0.3;    // none over the veins and the glands (the free endings lie deep in the mesophyll)
  vec2 wn = vec2(1.0, 0.0); vec3 pv = pavement(vLeaf, A, wn);
  float e = pv.x * 1000.0, tone = lfHash(mod(pv.yz, 97.0));
  // the mesophyll shows through: green cells and paler air spaces
  float un = lfNoise(vLeaf * 62.0) * 0.65 + lfNoise(vLeaf * 140.0) * 0.35;
  vec3 pc = col * mix(0.80, 1.22, un) * (0.93 + 0.14 * tone);
  pc *= 0.97 + 0.06 * lfNoise(vLeaf * 900.0);                  // wax
  float wl = 1.0 - smoothstep(0.35, 0.35 + max(px * 1.2, 0.5), e);
  pc = mix(pc, pc * 0.60 + vec3(0.02, 0.025, 0.008), wl);
  hG = -wn * 0.55 * exp(-e / 2.4);
  if (st) {
    float a = jitAt(c1).x * 12.6; mat2 Rm = mat2(cos(a), -sin(a), sin(a), cos(a)); r = Rm * r;
    float W = mix(0.10, 2.2, uPore);                           // half the width of the pore
    float dO = ellD(r, vec2(9.8, 6.9 + 0.8 * uPore)), dL = ellD(r, vec2(6.4, W + 1.5)), dP = ellD(r, vec2(5.2, W)), aa = max(px, 0.18);
    float in1 = 1.0 - smoothstep(-aa, aa, dO);
    vec3 gc = vec3(0.25, 0.40, 0.11) * (0.92 + 0.16 * lfNoise(r * 0.7 + 40.0));
    // chloroplasts of the guard cells, seen through the wall
    vec2 cq = r / 2.5, ci = floor(cq); float cd = 9.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = ci + vec2(float(i), float(j)); vec2 o = vec2(lfHash(g + 3.7), lfHash(g + 8.2)) * 0.6 + 0.2; cd = min(cd, length(g + o - cq)); }
    gc = mix(gc, vec3(0.05, 0.17, 0.02), (1.0 - smoothstep(0.26, 0.42, cd)) * 0.85 * smoothstep(0.3, 1.2, dL) * smoothstep(-0.5, -1.6, dO));
    gc *= 1.0 - 0.5 * (1.0 - smoothstep(0.0, 0.35 + aa, abs(r.y))) * smoothstep(6.6, 7.4, abs(r.x));   // where the two cells meet
    // the outer ledge of cutin around the pore, and the slope inside it
    gc = mix(gc, vec3(0.42, 0.50, 0.24), exp(-pow((dL - 0.1) / (0.55 + 0.4 * aa), 2.0)) * 0.8);
    gc = mix(gc, vec3(0.05, 0.085, 0.022), 1.0 - smoothstep(-0.7, 0.1, dL));
    gc = mix(gc, vec3(0.004, 0.007, 0.003), 1.0 - smoothstep(-aa, aa, dP));
    pc = mix(pc, gc, in1);
    pc *= 1.0 - 0.45 * exp(-pow(dO / (0.5 + aa), 2.0));         // the groove around the pair
    // slopes: the swollen body, the ledge and the walls of the pore
    vec2 ab = vec2(9.8, 7.4), q2 = r / (ab * ab); float rho = max(1e-3, length(r / ab)), t = clamp((rho - 0.70) / 0.36, -1.0, 1.0);
    vec2 aL = vec2(6.4, W + 1.5), nL = normalize(r / (aL * aL) + 1e-6); float tp = clamp((dL + 1.6) / 1.6, 0.0, 1.0);
    vec2 g = q2 / rho * (-24.0 * t * (1.0 - t * t)) + nL * (-2.6 * dL * exp(-pow(dL / 0.7, 2.0)) + 5.0 * tp * (1.0 - tp));
    hG = mix(hG, g * Rm, in1);
    hAO = 1.0 - in1 * (0.45 * (1.0 - smoothstep(-0.9, 0.2, dL)) + 0.52 * (1.0 - smoothstep(-aa, aa, dP)));
  }
  hG *= 1.0 - smoothstep(0.0004, 0.0016, pxmm); hAO = mix(1.0, hAO, cellK);
  hEm = mix(1.0, dot(pc, vec3(1.0)) / max(1e-4, dot(col, vec3(1.0))), cellK);
  col = mix(col, pc, cellK);
}
if (uMode == 2) {        // veins coloured by order
  vec3 oc = order > 0.9 ? vec3(0.9, 0.18, 0.1) : order > 0.7 ? vec3(0.95, 0.55, 0.1) : order > 0.5 ? vec3(0.85, 0.8, 0.15) : vec3(0.15, 0.7, 0.75);
  col = mix(base * 0.35 + 0.02, oc, vt.r);
  col = mix(col, vec3(0.2, 0.35, 0.95), mv * near);
  col = mix(col, vec3(1.0, 0.85, 0.3), vt.g * 0.8);
}
// selection: the midrib, a vein order or one gland glow
float selK = 0.0;
if (uSel.x == 1.0) selK = 1.0 - smoothstep(0.8, 1.0, abs(vLeaf.y) / max(0.2, ${midribHalfGLSL()}));
else if (uSel.x == 2.0) selK = 1.0 - smoothstep(uSel.w, uSel.w + 0.05, length(vLeaf - uSel.yz));
else if (uSel.x == 3.0) selK = vt.r * (1.0 - smoothstep(0.04, 0.08, abs(order - uSel.y)));
diffuseColor.rgb = mix(col, col + vec3(0.25, 0.2, 0.02), selK * 0.8);
// window onto the tissue block: a soft round opening, both faces
if (uHole.z > 0.0) {
  // the lower face is ~0.25 mm further away, so its opening looks smaller in perspective; seen
  // through the translucent cells of the block it made a pale disk with a hard rim. Open it wider
  // (it stays hidden under the opaque upper face beyond the window).
  float hr = sd < -0.5 ? uHole.z * 2.5 + 0.25 : uHole.z;
  float ha = smoothstep(hr - uHole.w, hr + uHole.w, length(vLeaf - uHole.xy));
  if (ha < 0.004) discard;
  diffuseColor.a *= ha;
}
`)
        // The two faces do not shine alike. The upper one is a smooth cuticle and mirrors the sky; the lower
        // one is broken by ~400 stomata per mm2 and by the veinlets standing out of it, and scatters instead.
        // No one has published a gloss measurement for a lemon leaf, so the amount here is a drawing choice,
        // and a small one; what is sourced is the anatomy it follows. The cultivar description that gives the
        // colours (PP36742, README) calls the upper surface 'Smooth' and describes the lower one by its netted
        // veins. Until this, one single material gave both faces the same shine.
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (sd < -0.5) roughnessFactor = min(1.0, roughnessFactor + 0.18);')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nif (sd < -0.5) material.clearcoat *= 0.35;\n#endif')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  float h0 = vHeight(uvL, sd, pxmm), hx = vHeight(uvL + vec2(uTexel.x, 0.0), sd, pxmm), hy = vHeight(uvL + vec2(0.0, uTexel.y), sd, pxmm);
  vec3 gw = vec3((hx - h0) / (uTexel.x * ${(TX1 - TX0).toFixed(1)}), 0.0, -(hy - h0) / (uTexel.y * ${(TY1 - TY0).toFixed(1)})) * 0.035;
  gw *= 1.0 - smoothstep(0.05, 0.6, pxmm);                   // far away the relief is below a pixel
  {
    float e = 0.15;
    float n0 = lfNoise(vLeaf * 2.4) + 0.5 * lfNoise(vLeaf * 6.0);
    float nx = lfNoise((vLeaf + vec2(e, 0.0)) * 2.4) + 0.5 * lfNoise((vLeaf + vec2(e, 0.0)) * 6.0);
    float ny = lfNoise((vLeaf + vec2(0.0, e)) * 2.4) + 0.5 * lfNoise((vLeaf + vec2(0.0, e)) * 6.0);
    gw += vec3(nx - n0, 0.0, -(ny - n0)) / e * 0.012 * (1.0 - smoothstep(0.02, 0.3, pxmm * 0.2));
  }
  vec3 gv = mat3(viewMatrix) * gw;
  normal = normalize(normal - (gv - dot(gv, normal) * normal) * (gl_FrontFacing ? 1.0 : -1.0));
  if (cellK > 0.0 && (sd < -0.5 || sd > 0.0)) {              // the cells of either face in relief
    vec3 G = (viewMatrix * vec4(hG.x, 0.0, -hG.y, 0.0)).xyz;   // the leaf is nearly level: leaf axes are world x and -z
    normal = normalize(normal - (G - dot(G, normal) * normal) * (sd < -0.5 ? 0.8 : 0.5));
  }
}
`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
// sunlight transmitted through the lamina: seen from below, a leaf glows against the sky
if (uMode == 0 && sd < -0.5) totalEmissiveRadiance += mix(vec3(0.05, 0.1, 0.014), vec3(0.13, 0.125, 0.016), sickM) * (1.0 - 0.5 * vt.r) * (1.0 - 0.6 * vt.g) * hEm;
if (uMode == 1) {        // backlit: light through the leaf; veins pale, glands bright pellucid dots
  vec3 tr = mix(vec3(0.20, 0.42, 0.04), vec3(0.72, 0.62, 0.07), sickM) * (1.0 - 0.35 * vt.r) + vec3(0.55, 0.55, 0.12) * vt.r * 0.6;
  tr += vec3(1.1, 1.05, 0.35) * vt.g * (sd > 0.0 ? 1.0 : 0.8);
  tr += vec3(0.3, 0.32, 0.08) * mv * near;
  totalEmissiveRadiance += tr * 1.4;
}
`)
        .replace('#include <opaque_fragment>', 'outgoingLight *= hAO;\n#include <opaque_fragment>');
    };
    mat.customProgramCacheKey = () => 'leaf-blade';
    return mat;
  }

  setMode(mode) {
    this.colorMode = mode;
    this.U.uMode.value = { natural: 0, backlit: 1, veins: 2 }[mode] ?? 0;
    // backlit: the light comes from behind the leaf (the sun dims, the background brightens)
    const bl = mode === 'backlit';
    this.scene.backgroundIntensity = bl ? 1.7 : 1;
    this.sun.intensity = (bl ? 0.35 : 1.8) * (this.dayK ?? 1);
    this.hemi.intensity = bl ? 0.5 : (this.baseHemi ?? 1.2);
    this.scene.environment = bl ? null : this.envMap || null;
    this.applyMaterials();
  }

  // the sun crosses the sky with the hour (day.js); where it stands at the opening hour is its usual place
  setDay({ h, bright }) {
    const tilt = Math.max(-1.35, Math.min(1.35, (12 - h) * Math.atan2(0.68, 0.85) / 2));
    const t = tilt * bright + 0.35 * (1 - bright);                       // by night, a high moon
    this.sun.position.set(0.809 * Math.sin(t), Math.cos(t), 0.588 * Math.sin(t));
    this.dayK = 0.55 + 0.45 * bright;
    this.sun.intensity = (this.colorMode === 'backlit' ? 0.35 : 1.8) * this.dayK;
    this.onChange?.();
  }

  applyMaterials() {
    const plane = this.activePlane();
    for (const m of this.meshes) {
      const mat = m.material;
      // a window for the tissue block (clipped only inside all four planes), or the cut
      mat.clippingPlanes = this.hole ? this.hole : plane ? [plane] : [];
      mat.clipIntersection = !!this.hole;
      if (m.children.length) m.traverse((ch) => { if (ch !== m && ch.material) { ch.material.clippingPlanes = mat.clippingPlanes; ch.material.clipIntersection = mat.clipIntersection; ch.material.needsUpdate = true; } });   // twig ends
      const isSel = this.selected === m && m !== this.blade, isHov = this.hovered === m && m !== this.blade;
      if (mat.emissive && m !== this.blade) mat.emissive.setRGB(isSel ? 0.2 : isHov ? 0.08 : 0, isSel ? 0.17 : isHov ? 0.07 : 0, isSel ? 0.03 : 0);
      if (m.userData.ghost) mat.opacity = isSel ? 0.45 : isHov ? 0.25 : 0;   // shown only when pointed at
      mat.needsUpdate = true;
      const part = m.userData.part, onTwig = part === 'twig' || part === 'thorn' || part === 'bud';
      // the twig is hidden with its control, and below the surface (it would cross the deep views)
      m.visible = !this.hideAll && (!onTwig || (this.vis.twig && !this.deep));
    }
    // blade sub-part selected (midrib, a gland, a vein order)
    const s = this.selPart, u = this.U.uSel.value;
    if (this.selected === this.blade && s) {
      if (s.part === 'midrib') u.set(1, 0, 0, 0);
      else if (s.part === 'gland') u.set(2, s.gland.x, s.gland.y, s.gland.r);
      else if (s.part === 'secondary') u.set(3, 200 / 255, 0, 0);
      else if (s.part === 'intramarginal') u.set(3, 165 / 255, 0, 0);
      else if (s.part === 'intersecondary') u.set(3, 135 / 255, 0, 0);
      else if (s.part === 'tertiary') u.set(3, 100 / 255, 0, 0);
      else u.set(0, 0, 0, 0);
    } else u.set(0, 0, 0, 0);
    this.onChange?.();
  }

  activePlane() { return this.sectionPlane || (this.clipOn ? this.clipPlane : null); }
  setSectionPlane(p) { if (p !== this.sectionPlane) { this.sectionPlane = p; this.applyMaterials(); } }
  // soft daylight to reflect on the glossy cuticle: sky above, a bright sun, green ground below
  setEnvironment(renderer) {
    const env = new THREE.Scene();
    const sun = this.sun.position.clone().normalize();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 64, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { uSun: { value: sun } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uSun; varying vec3 vD;
void main(){
  float h = vD.y;
  vec3 c = mix(vec3(0.9, 0.92, 0.88), vec3(0.42, 0.56, 0.78), smoothstep(0.0, 0.7, h));    // horizon -> zenith
  c = mix(c, vec3(0.16, 0.2, 0.11), smoothstep(0.0, -0.25, h));                            // ground, foliage
  float s = max(0.0, dot(normalize(vD), uSun));
  c += vec3(1.0, 0.95, 0.85) * (pow(s, 600.0) * 40.0 + pow(s, 12.0) * 0.6);                // sun and its glow
  // a few soft bright patches (clouds, gaps in a canopy) so the reflection is not uniform
  c += vec3(0.25) * smoothstep(0.6, 1.0, sin(vD.x * 7.0) * sin(vD.z * 5.0 + 1.3)) * smoothstep(0.05, 0.4, h);
  gl_FragColor = vec4(c, 1.0);
}`,
    }));
    env.add(sky);
    const pm = new THREE.PMREMGenerator(renderer);
    this.envMap = pm.fromScene(env, 0.02).texture;
    pm.dispose();
    this.scene.environment = this.envMap;
    this.scene.background = foliageBackdrop(renderer);
    // diffuse sky light is already in the hemisphere light: keep the environment for the specular sheen
    this.scene.traverse((o) => { if (o.material && 'envMapIntensity' in o.material) o.material.envMapIntensity = o === this.blade ? 0.35 : 0.25; });
    this.hemi.intensity = this.colorMode === 'backlit' ? 0.5 : 0.55;
    this.baseHemi = 0.55;
    this.onChange?.();
  }
  setHole(planes) { if (planes !== this.hole) { this.hole = planes; this.applyMaterials(); } }
  // soft round window in the blade (leaf mm): centre, radius, softness; r = 0 closes it
  setWindow(x, y, r, soft) {
    const u = this.U.uHole.value, open = r > 0;
    if (u.x === x && u.y === y && u.z === r && u.w === soft) return;
    u.set(x, y, r, soft);
    if (this.blade.material.transparent !== open) { this.blade.material.transparent = open; this.blade.material.needsUpdate = true; }
    this.onChange?.();
  }
  // the cuticle's gloss reads at arm's length; close up its highlight would only veil the surface
  setGloss(k) { const m = this.blade.material; const c = 0.02 + 0.58 * k; if (Math.abs(m.clearcoat - c) > 0.005) { m.clearcoat = c; m.specularIntensity = 0.3 + 0.7 * k; this.onChange?.(); } }
  setHideAll(h) { if (h !== this.hideAll) { this.hideAll = h; this.applyMaterials(); } }
  setDeep(d) { if (d !== this.deep) { this.deep = d; this.applyMaterials(); } }
  setHover(m) { if (m !== this.hovered) { this.hovered = m; this.applyMaterials(); } }
  setSelected(m, part = null) { this.selected = m; this.selPart = part; this.applyMaterials(); }

  // user cut: transverse (across the midrib) or longitudinal (along it), t in [-1, 1]
  setClip(axis, t) {
    if (axis === 'none') { this.clipOn = false; this.applyMaterials(); return; }
    if (axis === 'tra') { this.clipPlane.normal.set(-1, 0, 0); this.clipPlane.constant = t * (LB / 2) * 1.02; }
    else { this.clipPlane.normal.set(0, 0, -1); this.clipPlane.constant = t * WH * 1.05; }
    this.clipOn = true;
    this.applyMaterials();
  }

  pickables() { return this.meshes.filter(m => m.visible && m !== this.blade).concat(this.blade.visible ? [this.pickMesh] : []); }
  pick(raycaster) {
    const hits = raycaster.intersectObjects(this.pickables(), false);
    const plane = this.activePlane();
    for (const h of hits) {
      if (plane && plane.distanceToPoint(h.point) < 0) continue;
      if (h.object === this.pickMesh) {
        const x = h.point.x + XC, y = -h.point.z;
        if (abs(y) > halfWidth(x)) continue;
        return { ...h, object: this.blade, leaf: [x, y], part: partAt(x, y) };
      }
      return h;
    }
    return null;
  }

  // outward (adaxial) normal of the leaf near a world point
  surfaceNormal(obj, point) {
    if (obj === this.blade) { const n = normal(point.x + XC, -point.z); return new V3(n[0], n[1], n[2]); }
    return null;
  }

  // where to look at a part from, and how big it is
  focusOf(part, at = null) {
    if (at || part === 'blade' || part === 'midrib' || part === 'lamina' || !part) {
      const x = at ? at[0] : XC, y = at ? at[1] : 0;
      const p = world(x, y), n = normal(x, y);
      return { surface: new V3(...p), center: new V3(...p), radius: at ? 6 : 48, dir: new V3(n[0] + 0.2, n[1], n[2] + 0.35).normalize() };
    }
    const m = this.meshes.find(mm => mm.userData.part === part) || this.blade;
    m.geometry.computeBoundingSphere();
    const c = m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrixWorld);
    return { surface: c, center: c, radius: max(3, m.geometry.boundingSphere.radius), dir: new V3(-0.3, 0.75, 0.6).normalize() };
  }
}

function halfWidthGLSL() {
  // the smooth envelope of halfWidth(x) (leafmodel.js), without the crenulations
  const a = SHAPE_A, b = SHAPE_B, tm = a / (a + b);
  return `(${WH.toFixed(2)} * min(1.0, pow(clamp(vLeaf.x / ${LB.toFixed(1)}, 0.0, 1.0) / ${tm.toFixed(5)}, ${a}) * pow(max(0.0, 1.0 - vLeaf.x / ${LB.toFixed(1)}) / ${(1 - tm).toFixed(5)}, ${b})))`;
}
function midribHalfGLSL() {
  // midribHalf(x) = 0.64 (1 - t)^0.85 + 0.16 (leafmodel.js), in GLSL
  return `(0.64 * pow(max(0.0, 1.0 - vLeaf.x / ${LB.toFixed(1)}), 0.85) + 0.16)`;
}
export { thickness, height };
