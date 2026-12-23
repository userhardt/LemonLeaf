// What surrounds the chloroplast of the dive, in its own frame (nm): the thin cytoplasm under it, the
// other chloroplasts of the same cell (where the tissue scene has them) and a few mitochondria beside it.
// Drawn only while the view is outside the envelope.
import * as THREE from 'three';
import { CHL_AX, plastidPoint } from './plastid.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const NOISE = `
float cyH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31 + p.y * 3.7); }
float cyN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(cyH(i), cyH(i + vec2(1, 0)), f.x), mix(cyH(i + vec2(0, 1)), cyH(i + vec2(1, 1)), f.x), f.y); }
// distance to the nearest point of a jittered grid (x), to the border between two cells (y), and a number of the cell (z)
vec3 cyV(vec2 q) { vec2 n = floor(q), f = fract(q); float a = 9.0, b = 9.0, id = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 o = vec2(cyH(n + g), cyH(n + g + 19.7)) * 0.7 + 0.15;
    float d = length(g + o - f); if (d < a) { b = a; a = d; id = cyH(n + g + 5.3); } else if (d < b) b = d; }
  return vec3(a, b - a, id); }`;

// a lit material that dissolves near the camera and with the whole surroundings
function around(uniforms, opts, colour, key, vary = 'position') {
  const m = new THREE.MeshStandardMaterial({ transparent: true, ...opts });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCy; varying vec3 vCw; varying float vCs;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vCy = ${vary}; vCs = 0.0; vec4 cw = vec4(position, 1.0);
#ifdef USE_INSTANCING
cw = instanceMatrix * cw; vCs = fract(instanceMatrix[3].x * 0.00137 + instanceMatrix[3].z * 0.00071);
#endif
vCw = (modelMatrix * cw).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vCy; varying vec3 vCw; varying float vCs; uniform vec4 uNear; uniform float uOut;\n${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${colour}\ndiffuseColor.a *= uOut * smoothstep(uNear.w * 0.4, uNear.w, distance(vCw, uNear.xyz));\nif (diffuseColor.a < 0.01) discard;`);
  };
  m.customProgramCacheKey = () => 'cytosol-' + key;
  return m;
}

export class Cytosol {
  constructor(parent, near) {
    this.U = { uNear: near, uOut: { value: 1 } };
    const g = this.group = new THREE.Group();
    parent.add(g);
    // the floor of the cell: cytoplasm over the plasma membrane and the wall
    const floor = new THREE.Mesh(new THREE.CircleGeometry(15000, 64).rotateX(-Math.PI / 2), around(this.U, { roughness: 1 }, `
{ vec2 p = vCy.xz; float px = length(fwidth(p));
  vec3 c = vec3(0.088, 0.145, 0.040) * (0.72 + 0.34 * cyN(p / 900.0) + 0.26 * cyN(p / 260.0 + 7.0));
  c *= 1.0 + (cyN(p / 70.0) - 0.5) * 0.22 * (1.0 - smoothstep(20.0, 60.0, px));        // crowded with proteins
  // endoplasmic reticulum: a net of pale tubules, ~60 nm wide, studded with ribosomes
  vec2 w = p + 170.0 * (vec2(cyN(p / 420.0), cyN(p / 420.0 + 31.0)) - 0.5);
  vec3 e = cyV(w / 1250.0); float d = e.y * 1250.0 * 0.5, er = 1.0 - smoothstep(26.0, 34.0 + px * 1.4, d);
  er *= smoothstep(0.25, 0.42, cyN(p / 800.0 + 3.0));
  c *= 1.0 - 0.30 * (1.0 - smoothstep(30.0, 110.0, d)) * (1.0 - er);                    // shade beside the tubules
  c = mix(c, vec3(0.255, 0.260, 0.130) * (1.06 - 0.45 * smoothstep(0.0, 30.0, d)), er * 0.5);
  // ribosomes (~25 nm), alone and in short strings along the reticulum
  float rk = 1.0 - smoothstep(7.0, 20.0, px);
  if (rk > 0.0) { vec3 r = cyV(p / 62.0); float on = step(mix(0.62, 0.25, 1.0 - smoothstep(30.0, 90.0, d)), r.z);
    c = mix(c, vec3(0.045, 0.060, 0.030), on * rk * 0.6 * (1.0 - smoothstep(12.0, 14.0 + px, r.x * 62.0))); }
  // the shadow that the chloroplast throws on it
  c *= 1.0 - 0.42 * (1.0 - smoothstep(0.86, 1.22, length(p / vec2(${CHL_AX[0].toFixed(1)}, ${CHL_AX[2].toFixed(1)}))));
  diffuseColor.rgb = c; }`, 'floor'));
    floor.position.y = -CHL_AX[1] - 160; floor.renderOrder = -3;
    g.add(floor);
    // mitochondria beside the chloroplast, where they take up the glycine of photorespiration and give back CO2
    const M = [[-1950, -330, 1790, 0.75, 620], [1330, -380, -2080, 2.75, 700], [3050, -420, 480, 1.35, 560]];
    const mito = new THREE.InstancedMesh(new THREE.CapsuleGeometry(1, 1.7, 12, 28).rotateZ(Math.PI / 2), around(this.U, { roughness: 0.5 }, `
{ float s = vCy.x * 7.0 + 1.3 * cyN(vCy.xz * 2.3 + vCs * 40.0), px = fwidth(s);
  float cr = smoothstep(0.30, 0.48, abs(fract(s) - 0.5)) * smoothstep(1.0, 0.72, abs(vCy.z) + 0.3 * cyN(vec2(floor(s), vCs * 9.0)));   // cristae, through the two membranes
  diffuseColor.rgb = mix(vec3(0.235, 0.095, 0.042), vec3(0.50, 0.26, 0.125), cr * 0.55 * (1.0 - smoothstep(0.3, 0.8, px))) * (0.9 + 0.2 * cyN(vCy.xz * 6.0)); }`, 'mito'), M.length);
    M.forEach(([x, y, z, a, L], i) => mito.setMatrixAt(i, new THREE.Matrix4().compose(new V3(x, y, z), new Q4().setFromAxisAngle(new V3(0, 1, 0), a), new V3(L * 0.56, 270, 280))));
    mito.renderOrder = -1; mito.frustumCulled = false;
    g.add(mito);
    this.mitoPos = new V3(M[0][0], 0, M[0][2]);
    // the other chloroplasts: the same plate, with the grana showing as dark dots
    const geo = new THREE.SphereGeometry(1, 48, 30), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...plastidPoint(p.getX(i), p.getY(i), p.getZ(i)));
    geo.computeVertexNormals();
    this.geo = geo;
    this.mat = around(this.U, { roughness: 0.45 }, `
{ vec2 q = vCy.xz + vCs * 9000.0; float px = length(fwidth(vCy.xz));
  vec3 v = cyV(q / 560.0); float r = v.x * 560.0, R = 150.0 + 70.0 * v.z, aa = 14.0 + px * 1.5;
  vec3 c = vec3(0.075, 0.190, 0.030) * (0.85 + 0.30 * cyN(q / 300.0));
  c = mix(c, vec3(0.022, 0.085, 0.012) * (0.85 + 0.4 * v.z), 0.85 * (1.0 - smoothstep(R - aa, R + aa, r)));
  diffuseColor.rgb = c; }`, 'plastid');
  }

  // the chloroplasts of the cell in focus ({ pos, quat, ax } in µm of the block) seen from the one of the dive
  setNeighbours(focal, i) {
    if (!focal || (this.focal === focal && this.at === i)) return;
    this.focal = focal; this.at = i;
    if (this.mesh) { this.group.remove(this.mesh); this.mesh.dispose(); }
    const me = focal.chl[i], inv = me.quat.clone().invert(), L = [];
    for (const c of focal.chl) {
      if (c === me) continue;
      const pos = c.pos.clone().sub(me.pos).applyQuaternion(inv).multiplyScalar(1e3);
      if (pos.y > 9000 || pos.length() > 14000) continue;
      L.push(new THREE.Matrix4().compose(pos, inv.clone().multiply(c.quat), new V3(c.ax[0] * 1e3 / CHL_AX[0], c.ax[1] * 1e3 / CHL_AX[1], c.ax[2] * 1e3 / CHL_AX[2])));
    }
    const m = this.mesh = new THREE.InstancedMesh(this.geo, this.mat, Math.max(1, L.length));
    m.count = L.length; L.forEach((x, k) => m.setMatrixAt(k, x));
    m.frustumCulled = false; m.renderOrder = -2;
    this.group.add(m);
  }

  setOut(k) { this.U.uOut.value = k; this.group.visible = k > 0.01; }
}
