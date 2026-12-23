// Seeded random numbers: every procedural model uses fixed seeds, so the same leaf, the same
// cells and the same chloroplast come back on every visit (and through a view link).
import * as THREE from 'three';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rng {
  constructor(seed) { this.r = mulberry32(seed); }
  next() { return this.r(); }
  range(a, b) { return a + (b - a) * this.r(); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); }
  pick(list) { return list[Math.floor(this.r() * list.length)]; }
  gauss() { let u = 0, v = 0; while (!u) u = this.r(); while (!v) v = this.r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  unit(out = new THREE.Vector3()) {
    const z = this.range(-1, 1), t = this.range(0, Math.PI * 2), s = Math.sqrt(1 - z * z);
    return out.set(s * Math.cos(t), z, s * Math.sin(t));
  }
}

// Jitter table of the minor vein network (areoles): a 256 x 256 grid of random offsets in [0, 1),
// built once from a fixed seed. The section shader reads it as a texture (texelFetch) and the
// tissue block reads the same array in JS, so both see exactly the same veinlets.
export const JIT_N = 256;
let jit = null;
export function jitterTable() {
  if (jit) return jit;
  const r = mulberry32(20261217);
  jit = new Float32Array(JIT_N * JIT_N * 2);
  for (let i = 0; i < jit.length; i++) jit[i] = 0.12 + 0.76 * r();   // keeps the seeds apart
  return jit;
}
