// What is behind the leaf: the foliage of the tree, far out of focus. Drawn once into a small cube map
// and used as the background of the leaf scene; the hour tints it together with the leaf (day.js).
import * as THREE from 'three';

export function foliageBackdrop(renderer, size = 512) {
  const scene = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD;
float h1(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
// gaps in the canopy seen through a wide lens: soft disks of light, a little brighter at the rim
float discs(vec3 d, float k, float r, float keep) {
  vec3 q = d * k, n = floor(q); float s = 0.0;
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) {
    vec3 id = n + vec3(float(a), float(b), float(c));
    if (h1(id + 41.7) > keep) continue;
    vec3 p = (id + vec3(h1(id + 3.1), h1(id + 7.7), h1(id + 13.3))) / k;
    if (abs(length(p) - 1.0) > 0.5 / k) continue;
    float rr = r * (0.6 + 0.6 * h1(id + 23.9)), e = distance(d, normalize(p)) / rr;
    s += (1.0 - smoothstep(0.7, 1.05, e)) * (0.65 + 0.35 * e * e) * (0.35 + 0.65 * h1(id + 5.3));
  }
  return s;
}
void main() {
  vec3 d = normalize(vD);
  float a = ns(d * 2.1 + 4.0), b = ns(d * 4.3 + 9.0), c = ns(d * 8.0 + 2.0);
  float m = a * 0.55 + b * 0.3 + c * 0.15;
  vec3 col = mix(vec3(0.0085, 0.017, 0.0085), vec3(0.030, 0.060, 0.019), smoothstep(0.28, 0.68, m));
  col = mix(col, vec3(0.05, 0.075, 0.022), smoothstep(0.6, 0.85, m) * 0.7);
  float open = smoothstep(0.30, 0.65, a);                       // the lights gather where the foliage is thin
  col += vec3(0.060, 0.082, 0.026) * discs(d, 4.5, 0.085, 0.5) * open;
  col += vec3(0.034, 0.052, 0.024) * discs(d, 8.0, 0.045, 0.45) * (0.4 + 0.6 * open);
  col *= 0.8 + 0.5 * smoothstep(-0.9, 0.6, d.y);                // lighter toward the sky
  gl_FragColor = vec4(col, 1.0);
}`,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), mat);
  scene.add(ball);
  const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter });
  new THREE.CubeCamera(0.1, 100, rt).update(renderer, scene);
  ball.geometry.dispose(); mat.dispose();
  return rt.texture;
}
