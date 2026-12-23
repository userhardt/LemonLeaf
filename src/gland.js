// An oil gland opened by the cut (µm, frame of the tissue block): the cavity as a bowl lined by
// secretory cells that bulge into it, with the oil that stays in it. The rim (sheath and layers of
// epithelium) is painted on the cut plane (cellshaders.js, 'glandopen').
import * as THREE from 'three';
import { leafModel, minorVein, halfWidth, midribHalf, LB, MINOR_R } from './leafmodel.js';

const { hypot, abs, min, max, sin, cos, sqrt, acos, PI } = Math;
// 3 to 5 layers of epithelium and as many of sheath (Citrus; Turner and Lange 2015): four and four, µm
export const LINING = 17, SHEATH = 8.4;

// the gland to open: the nearest to x, y with no vein across it
export function glandSite(x, y) {
  const M = leafModel(); let best = null, bd = 1e9;
  for (const g of M.glands) {
    if (g.side < 0 || g.r < 0.066 || g.x < 4 || g.x > LB - 6 || abs(g.y) < midribHalf(g.x) + 0.5 || abs(g.y) > halfWidth(g.x) - 0.7) continue;
    const d = hypot(g.x - x, g.y - y);
    if (d >= bd || minorVein(g.x, g.y).d < g.r + MINOR_R + 0.004) continue;
    const v = M.segIndex.nearest(g.x, g.y, 0.3, 3);
    if (!v || v.d - v.r > g.r + 0.03) { bd = d; best = g; }
  }
  return best && { x: best.x, y: best.y, r: best.r };
}

export function buildGland(S, { c, r, yCut, rng }) {
  const R = r - LINING, h = yCut - c.y, rim = sqrt(max(1, R * R - h * h));
  // the secretory cells: seeds spread evenly over the sphere
  const N = Math.round(4 * PI * R * R / 150), seeds = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, a = i * 2.399963 + rng.range(-0.25, 0.25), q = sqrt(1 - y * y);
    if (y * R < h + 14) seeds.push([cos(a) * q, y, sin(a) * q, rng.next()]);
  }
  const th0 = acos(min(1, h / R)), geo = new THREE.SphereGeometry(R, 150, 84, 0, 2 * PI, th0, PI - th0), p = geo.attributes.position, C = new Float32Array(p.count * 3);
  const cellR = sqrt(150 / PI);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / R, y = p.getY(i) / R, z = p.getZ(i) / R;
    let d1 = 9, d2 = 9, s = seeds[0];
    for (const q of seeds) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2; if (d < d1) { d2 = d1; d1 = d; s = q; } else if (d < d2) d2 = d; }
    const edge = min(1, (sqrt(d2) - sqrt(d1)) * R / cellR), bulge = 1 - (1 - edge) ** 3, near = sqrt(d1) * R;   // 0 at the walls between cells
    const k = 1 - (3.6 * bulge - 0.8) / R;
    p.setXYZ(i, x * R * k, p.getY(i) * (y * R > h - 1 ? 1 : k), z * R * k);
    const nuc = s[3] < 0.75 ? 1 - min(1, max(0, (near - 1.7) / 0.5)) : 0, dark = 0.45 + 0.55 * bulge, v = 0.88 + 0.24 * s[3];
    C[i * 3] = (0.56 * (1 - nuc) + 0.40 * nuc) * dark * v; C[i * 3 + 1] = (0.55 * (1 - nuc) + 0.34 * nuc) * dark * v; C[i * 3 + 2] = (0.25 * (1 - nuc) + 0.38 * nuc) * dark * v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.computeVertexNormals();
  const bowl = S.add(geo, S.mat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, side: THREE.BackSide })), 'epithelium');
  bowl.position.copy(c);
  // the oil left in the bowl, and drops of it on the cells and floating
  const oy = -R * 0.42, oil = new THREE.MeshPhysicalMaterial({ color: 0xe0b020, roughness: 0.05, transparent: true, opacity: 0.5, clearcoat: 1, depthWrite: false });
  const pool = S.add(new THREE.CircleGeometry(sqrt(R * R - oy * oy) - 1.5, 72).rotateX(-PI / 2), S.mat(oil), 'oil');
  pool.position.set(c.x, c.y + oy, c.z); pool.renderOrder = 3;
  const drops = [];
  for (let i = 0; i < 90; i++) {
    const s = seeds[Math.floor(rng.next() * seeds.length)], a = rng.range(0.8, 3.2), afloat = i < 26;
    if (!afloat && (s[1] * R > h - 6 || s[1] * R < oy)) continue;
    const q = rng.range(0, 2 * PI), l = sqrt(rng.next()) * (sqrt(R * R - oy * oy) - 8);
    const v = afloat ? new THREE.Vector3(cos(q) * l, oy, sin(q) * l) : new THREE.Vector3(s[0], s[1], s[2]).multiplyScalar(R - 3.6 - a * 0.6);
    drops.push(new THREE.Matrix4().compose(v.add(c), new THREE.Quaternion(), new THREE.Vector3(a, a * (afloat ? 0.5 : 1), a)));
  }
  S.inst(new THREE.SphereGeometry(1, 18, 12), S.mat(new THREE.MeshPhysicalMaterial({ color: 0xf2cc3a, roughness: 0.06, transparent: true, opacity: 0.85, clearcoat: 1 })), drops, 'oil');
  const at = (a, rr, y = yCut) => new THREE.Vector3(c.x + cos(a) * rr, y, c.z + sin(a) * rr), lim = { minL: -4.5, maxL: -3.1 };
  S.labelsSpec = [
    { text: 'Óleo essencial', pos: at(0.6, R * 0.3, c.y + oy), ...lim },
    { text: 'Epitélio secretor', pos: at(-1.9, rim + 5), ...lim },
    { text: 'Bainha', pos: at(2.5, rim + LINING + 1), ...lim },
    { text: 'Parênquima lacunoso', pos: at(0.9, rim + 55), ...lim },
  ];
}
