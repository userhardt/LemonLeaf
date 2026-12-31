import * as THREE from 'three';
import { LeafScene } from './leaf.js';
import { Section, LAYERS } from './section.js';
import { TissueScene, CELL_TYPES, BLOCK_W, BLOCK_D } from './tissue.js';
import { ChloroScene, STEPS, PATCH } from './chloro.js';
import { CHL_COVER } from './plastid.js';
import { openCalvin } from './calvin.js';
import { openPhotoresp } from './photoresp.js';
import { underSite, lowerPoint, lowerLeaf } from './under.js';
import { glandSite } from './gland.js';
import { LB, XC, halfWidth, midribHalf, normal as leafNormal, world as leafWorld, thickness as leafThickness, partAt, leafModel, VEIN_KINDS } from './leafmodel.js';
import { PARTS, SPECIES, LAYER_TEXT } from './info.js';
import { veinSite } from './vein.js';
import { tr, trAll, decimal, LANG } from './i18n.js';
import { dayAt, starchSize, sickStarch, tint, clock as hhmm, STARCH, SICK, PHASES, HOUR0, DAY_SECONDS } from './day.js';

// One camera for every scale. The view is defined in leaf space (millimetres, float64 in JS); the
// tissue block (µm) and the chloroplast (nm) are coordinate frames placed at their real position in
// this leaf, and each scene's camera is derived from the same view. Nothing is swapped: zooming in
// keeps the view straight down on the lamina; a square window of the leaf becomes a block of tissue
// whose layers are peeled from the top (as in a paradermal section) down to a palisade cell, one of
// its chloroplasts and, inside it, the thylakoid membrane where the light reactions happen.

const V3 = THREE.Vector3;
const Y = new V3(0, 1, 0);
const { clamp, smoothstep } = THREE.MathUtils;

// ------------------------------------------------------------------ setup
const canvas = document.getElementById('view');
const NO_WEBGL = tr('Este navegador ou computador não oferece WebGL 2, necessário para a visualização 3D. ')
  + tr('Tente um Chrome, Edge, Firefox ou Safari atualizado e verifique se a aceleração por hardware está ligada.');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2) throw new Error('WebGL 2');
} catch (err) {
  window.showLoadError?.(NO_WEBGL);
  throw err;
}
const TOUCH = window.matchMedia('(pointer: coarse)').matches;   // phones and tablets: small pixels, small graphics chips
renderer.setPixelRatio(Math.min(window.devicePixelRatio, TOUCH ? 1.75 : 2));
renderer.localClippingEnabled = true;
renderer.autoClear = false;

const leaf = new LeafScene();
const tissue = new TissueScene();
let chl = null;            // built after the leaf (its membranes take a moment)
let section = null;
const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)');
const applyReduce = () => { if (chl) chl.auto = !REDUCE.matches; const c = document.getElementById('autoFire'); if (c && chl) c.checked = chl.auto; };
REDUCE.addEventListener('change', applyReduce);

// Zoom is a single continuous value: L = log10(height of the field of view in metres).
const L_MAX = -0.6, L_MIN = -7.45;
const FOV = 45, TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const LOCAL_IN = -1.55, LOCAL_OUT = -1.45;    // orbit around the leaf surface instead of the leaf
const FREEZE_IN = -2.75, FREEZE_OUT = -2.67;  // tissue block placed under the centre of the view
const MICRO_BAND = [-2.72, -2.95];            // the cells in 3D fade in, in a window of the leaf
const PEEL = [-2.95, -3.25];                  // the layers above the palisade are peeled away
const PITCH_TOP = 1.5;                        // zooming in straightens the view to look down
const LEAF_HIDE = -4.3;                       // below this the leaf around the window is not drawn
const DIVE_AT = -4.5;                         // below this the view locks onto a chloroplast
const BC = [-4.95, -5.35];                    // chloroplast of the cell -> chloroplast model (nm)
const CUT_MIN = -4.3;                         // the closest view of the face of a cut (a field of 50 µm)
const DIVE2 = -6.05;                          // below this the view goes to the thylakoid patch
const band = (l, a, b) => smoothstep(a - l, 0, a - b);   // 0 at a, 1 at b (b < a)

// On an upright screen the leaf stands along it, and the levels leave a little more room at the sides.
const portrait = () => window.innerWidth < window.innerHeight * 0.8;
// the part of the window that the panels at the sides leave free, in pixels
function freeArea() {
  const W = window.innerWidth, a = { x0: 0, x1: W }, box = (id) => document.getElementById(id).getBoundingClientRect(), p = box('panel'), l = box('levels');
  if (p.width > 0 && p.width < W * 0.45 && p.left > W / 2) a.x1 = p.left;
  if (l.width > 0 && l.width < W * 0.35 && l.right < W * 0.4) a.x0 = l.right;
  return a;
}
// the point to look at for the whole leaf to come out in the middle of that part, seen from `yaw` at the scale L
function homeT(yaw, L) {
  if (portrait()) return new V3(5, 0, 0);
  const { x0, x1 } = freeArea(), dx = (x0 + x1 - window.innerWidth) / 2 * Math.pow(10, L) * 1e3 / window.innerHeight;
  return new V3(-4 - Math.cos(yaw) * dx, 0, Math.sin(yaw) * dx);
}
const HOME = { get T() { return homeT(HOME.yaw, HOME.L); }, get yaw() { return portrait() ? 1.95 : 0.55; }, get pitch() { return portrait() ? 1.12 : 0.95; }, get L() { return portrait() ? -0.8 : -0.95; } };
const view = { T: HOME.T.clone(), yaw: HOME.yaw, pitch: HOME.pitch, L: HOME.L, frame: null };
// Three values, and keeping them apart is the whole point:
//   Lwant - the depth the USER ASKED FOR. Never clipped against anything that can move; only against the
//           absolute ends of the scale, with WANT_PAD of slack so that a request a little past the end
//           survives a change of frame instead of being eaten by it.
//   Lgoal - what is ALLOWED right now: clamp(Lwant, minL(), L_MAX), DERIVED every frame, never stored.
//   view.L - where the animation has actually got to; it trails Lgoal.
// They used to be two: Lgoal carried the request AND the permission at once. That could not work, because
// the permission moves while the scene streams in - the floor is -2,85 until the tissue block is built
// and -7,45 afterwards - so clipping the request against it DESTROYED the request, and nothing ever
// brought it back. An ordinary wheel hid this, because more notches kept arriving to push the goal back
// down; a hurried wheel spends every notch in one frame and has nothing left to push with. That is why
// the view used to stop at -6,00, and why it got stuck at -2,85 in the cut. Now the request simply sits
// there, intact, and the view resumes on its own the moment the floor drops.
const WANT_PAD = 2;
let Lwant = view.L, Lgoal = view.L, prevL = view.L;
const setWant = (v) => { Lwant = clamp(v, L_MIN - WANT_PAD, L_MAX + WANT_PAD); };
// what is allowed right now, from what was asked
const allowed = () => clamp(Lwant, minL(), L_MAX);
// The asked-for depth, for decisions of the form "are we deep inside?". Reading view.L alone made those a
// race the animation had to win: a burst of notches lands in one frame, so view.L has not moved yet, the
// cut mode dropped, the floor jumped to -2,85 and the view stuck there for good - the sticking reported
// in the cross-sections. This fails safe: it keeps the cut mode on, it never turns it on by surprise.
const askedL = () => Math.min(view.L, Lwant);
const upCur = new V3(0, 1, 0);
const cam = { P: new V3(), q: new THREE.Quaternion(), d: 1 };
let anchor = null, hold = null, flying = null, tourToken = 0;   // hold: the anchor and where the cursor is (holdAnchor)
let frozen = null;          // { O, n, m, q, key, where }: frame of the tissue block (µm)
let selectedCell = null, panelKey = '';
let cursor = null, aimed = null;   // where the last zoom in was asked for, and the cell of the block it goes to (aimCell)
let onCut = false;          // the zoom goes into the face of the user's cut, not through the surface
let secReq = null, secInfo = null, secInfoAt = 0;
let lastW = 0;
let debugL = null, pendingDir = null, pendingBlock = null;
const sectionPlane = new THREE.Plane();
const viewH = (l = view.L) => Math.pow(10, l) * 1e3;   // field of view height in mm

function dirYawPitch(yaw, pitch) { const c = Math.cos(pitch); return new V3(c * Math.sin(yaw), Math.sin(pitch), c * Math.cos(yaw)); }
function offsetDir() { const o = dirYawPitch(view.yaw, view.pitch); return view.frame ? o.applyQuaternion(view.frame.q) : o; }
function setOffsetDir(w) {
  const l = w.clone().normalize();
  if (view.frame) l.applyQuaternion(view.frame.q.clone().invert());
  view.yaw = Math.atan2(l.x, l.z);
  view.pitch = clamp(Math.asin(clamp(l.y, -1, 1)), -1.5, 1.5);
}
const cameraPos = () => view.T.clone().addScaledVector(offsetDir(), viewH() / (2 * TAN));

const _look = new THREE.Matrix4();
function computeCamera(dt) {
  cam.d = viewH() / (2 * TAN);
  const o = offsetDir();
  cam.P.copy(view.T).addScaledVector(o, cam.d);
  let want = Y.clone();
  if (view.frame) {
    const y = view.yaw, p = view.pitch;
    want = new V3(-Math.sin(p) * Math.sin(y), Math.cos(p), -Math.sin(p) * Math.cos(y)).applyQuaternion(view.frame.q);
  }
  if (dt <= 0) upCur.copy(want); else upCur.lerp(want, 1 - Math.exp(-dt * 5)).normalize();
  if (Math.abs(o.dot(upCur)) < 0.999) { _look.lookAt(cam.P, view.T, upCur); cam.q.setFromRotationMatrix(_look); }
}
// Place a scene's camera from the shared view. Scene coordinates: p_leaf = O + R * (p * scale).
function pose(s, O, R, scale, extent) {
  const c = s.camera;
  c.position.copy(cam.P);
  if (O) c.position.sub(O);
  c.position.divideScalar(scale);
  c.quaternion.copy(cam.q);
  if (R) { const inv = R.clone().invert(); c.position.applyQuaternion(inv); c.quaternion.premultiply(inv); }
  const d = cam.d / scale;
  c.near = d * 0.02; c.far = d * 60 + extent;
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
}
const m2b = (p) => p.clone().multiplyScalar(1e-3).applyQuaternion(frozen.q).add(frozen.O);
const b2m = (p) => p.clone().sub(frozen.O).applyQuaternion(frozen.q.clone().invert()).multiplyScalar(1e3);
// chloroplast frame (nm) <-> leaf (mm), through the block
function chlFrame() {
  const c = tissue.focal.chl[tissue.diveIndex];
  return { O: m2b(tissue.chlWorld(tissue.diveIndex)), q: frozen.q.clone().multiply(c.quat) };
}
const c2b = (p) => { const f = chlFrame(); return p.clone().multiplyScalar(1e-6).applyQuaternion(f.q).add(f.O); };

// cross-fade compositor (between the tissue and the nanometre chloroplast model)
const rtOpts = { samples: TOUCH ? 2 : 4, type: THREE.HalfFloatType };
const rtA = new THREE.WebGLRenderTarget(1, 1, rtOpts), rtB = new THREE.WebGLRenderTarget(1, 1, rtOpts);
const compMat = new THREE.ShaderMaterial({
  uniforms: { a: { value: rtA.texture }, b: { value: rtB.texture }, t: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D a; uniform sampler2D b; uniform float t; varying vec2 vUv; void main(){ gl_FragColor = mix(texture2D(a, vUv), texture2D(b, vUv), t); \n#include <colorspace_fragment>\n }',
  depthTest: false, depthWrite: false,
});
const compScene = new THREE.Scene();
compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compMat));
const compCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ------------------------------------------------------------------ redraw only on change
// The leaf and the section have no animation of their own: once the camera stops, the last frame
// stays on the canvas and the GPU rests. The chloroplast (photosynthesis) is animated: always drawn.
let dirty = 2;
const invalidate = () => { dirty = 2; };
const lastDrawn = { P: new V3(1e9, 1e9, 1e9), q: new THREE.Quaternion(), L: 1e9, sec: false };
const drawStats = { drawn: 0, skipped: 0 };
leaf.onChange = invalidate;
function needsDraw(animated) {
  if (animated || dirty > 0) return true;
  if (!!section?.mesh.visible !== lastDrawn.sec || Math.abs(view.L - lastDrawn.L) > 1e-6) return true;
  return cam.P.distanceTo(lastDrawn.P) > viewH() / window.innerHeight * 0.01 || cam.q.angleTo(lastDrawn.q) > 1e-5;
}
function markDrawn() {
  dirty = Math.max(0, dirty - 1);
  lastDrawn.P.copy(cam.P); lastDrawn.q.copy(cam.q); lastDrawn.L = view.L; lastDrawn.sec = !!section?.mesh.visible;
  drawStats.drawn++;
}
document.addEventListener('visibilitychange', invalidate);
renderer.domElement.addEventListener('webglcontextrestored', invalidate);

function resize() {
  invalidate();
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  const pr = renderer.getPixelRatio();
  rtA.setSize(w * pr, h * pr); rtB.setSize(w * pr, h * pr);
  for (const s of [leaf, tissue, chl]) if (s) { s.camera.aspect = w / h; s.camera.updateProjectionMatrix(); }
}
window.addEventListener('resize', resize);
resize();

// ------------------------------------------------------------------ DOM helpers
const $ = (id) => document.getElementById(id);
const panelBox = $('panel'), panel = $('panelBody'), tooltip = $('tooltip'), labelsEl = $('labels');
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (v, d = 0) => decimal(v.toFixed(d));

function fmtLen(m) {
  const [k, unit] = m >= 0.01 ? [100, ' cm'] : m >= 1e-3 ? [1e3, ' mm'] : m >= 1e-6 ? [1e6, ' µm'] : [1e9, ' nm'];
  return decimal(String(+(m * k).toPrecision(3))) + unit;
}

const LEVELS = trAll([
  { name: 'Folha inteira', scale: '10 cm', L: -0.95, max: 0, min: -1.45 },
  { name: 'Lâmina — nervuras e glândulas', scale: '0,6–3 cm', L: -1.75, max: -1.45, min: -2.2 },
  { name: 'Superfície — epiderme', scale: '1–6 mm', L: -2.45, max: -2.2, min: -2.95 },
  { name: 'Mesofilo — tecidos', scale: '0,1–1 mm', L: -3.3, max: -2.95, min: -3.75 },
  { name: 'Célula do paliçádico', scale: '20–180 µm', L: -4.47, max: -3.75, min: -4.75 },
  { name: 'Cloroplasto', scale: '1–20 µm', L: -5.4, max: -4.75, min: -6.05 },
  { name: 'Tilacoide — fotossíntese', scale: '35 nm–1 µm', L: -7.0, max: -6.05, min: -9 },
]);
const levelL = (i) => LEVELS[i].L + (portrait() ? 0.15 : 0);
function levelIndex(l) { return LEVELS.findIndex(v => l <= v.max && l > v.min); }

const levelsEl = $('levels');
LEVELS.forEach((lv, i) => {
  const b = document.createElement('button');
  b.className = 'lvl';
  b.innerHTML = `<span class="dot"></span><span class="ln">${lv.name}</span><span class="ls">${lv.scale}</span>`;
  b.onclick = () => {
    if (COMPACT.matches && !levelsEl.classList.contains('open')) { closePopups('levels'); setOpen('levels', true); return; }
    setOpen('levels', false);
    goLevel(i);
  };
  levelsEl.appendChild(b);
});

// ------------------------------------------------------------------ small screens
const COMPACT = window.matchMedia('(max-width: 900px), (max-height: 560px)');
const popups = { levels: levelsEl, more: $('more'), ctl: $('leafCtl'), day: $('dayCtl') };
const popupBtns = { more: $('moreBtn'), ctl: $('ctlBtn'), day: $('dayBtn') };
function setOpen(name, open) { popups[name].classList.toggle('open', open); popupBtns[name]?.setAttribute('aria-expanded', open); }
function closePopups(except) { for (const k in popups) if (k !== except) setOpen(k, false); }
const anyPopupOpen = () => Object.values(popups).some(p => p.classList.contains('open'));
for (const k of ['more', 'ctl', 'day']) popupBtns[k].onclick = () => { const o = !popups[k].classList.contains('open'); closePopups(k); setOpen(k, o); };
$('more').addEventListener('click', (e) => { if (e.target.closest('#more button')) setOpen('more', false); });
document.addEventListener('pointerdown', (e) => {
  if (!anyPopupOpen()) return;
  const inside = Object.entries(popups).some(([k, p]) => p.contains(e.target) || popupBtns[k]?.contains(e.target));
  if (!inside) closePopups();
}, true);
COMPACT.addEventListener('change', () => closePopups());
const panelToggle = $('panelToggle');
function setPanelMin(min) {
  panelBox.classList.toggle('min', min);
  panelToggle.textContent = min ? '▴' : '▾';
  panelToggle.setAttribute('aria-expanded', !min);
  panelToggle.setAttribute('aria-label', min ? tr('Mostrar as informações') : tr('Recolher as informações'));
}
panelToggle.onclick = () => setPanelMin(!panelBox.classList.contains('min'));
panel.addEventListener('click', (e) => { if (panelBox.classList.contains('min') && e.target.closest('h2, .sub')) setPanelMin(false); });
setPanelMin(window.matchMedia('(max-width: 600px), (max-height: 560px)').matches);

// ------------------------------------------------------------------ screen readers
// A hidden live region reads a short summary once the view settles (not the whole panel).
const announcer = $('announce');
let annTimer = 0, annPending = {};
const annLast = {};
function announce(part, text) {
  annPending[part] = text;
  clearTimeout(annTimer);
  annTimer = setTimeout(() => {
    const out = [];
    for (const k of ['level', 'panel', 'msg']) {
      const t = annPending[k];
      if (t && t !== annLast[k]) out.push(t);
      if (t !== undefined) annLast[k] = k === 'msg' ? null : t;
    }
    annPending = {};
    if (!out.length) return;
    announcer.textContent = '';
    setTimeout(() => { announcer.textContent = out.join('. '); }, 60);
  }, 700);
}

// ------------------------------------------------------------------ info panel
function showPanel(html, key) {
  panelKey = key; panel.innerHTML = html; panelBox.scrollTop = 0;
  const txt = (sel) => panel.querySelector(sel)?.textContent.trim().replace(/\s+/g, ' ');
  announce('panel', [txt('h2'), txt('.sub'), txt('.card h3')].filter(Boolean).join(' — '));
}

const atLamina = () => view.L <= LEVELS[1].max;
const leafKey = () => (atLamina() ? 'leaf~lamina:' + leaf.colorMode : 'leaf');       // with nothing selected
function leafPanel() {
  const m = leaf.selected;
  if (!m && atLamina()) {
    const back = leaf.colorMode === 'backlit';
    showPanel(tr`<h2>Nervuras e glândulas</h2>
      <p class="sub">Lâmina foliar · face de cima</p>
      <p>As <b>nervuras</b> são ao mesmo tempo encanamento e armação. Da central saem ~11 pares de secundárias, que se curvam e se unem em alças antes da borda; entre elas, as terciárias formam uma rede, e nervuras cada vez mais finas fecham malhas de ~0,25 mm — cerca de 16 por mm², como medido em folhas de limoeiro. Assim quase nenhuma célula fica a mais de 0,2 mm de uma nervura.</p>
      <p>Os pontinhos são <b>glândulas de óleo</b>, ~2 por mm², logo abaixo da epiderme. É o óleo delas que se sente ao amassar a folha.</p>
      <p>O brilho vem da <b>cutícula</b>, uma película de cutina e ceras que segura a água.</p>
      <div class="row"><button class="btn" id="lightBtn">${back ? tr('Voltar à luz natural') : tr('Ver contra a luz')}</button><button class="btn" id="veinBtn">Abrir uma nervura</button><button class="btn" id="glandBtn">Abrir uma glândula de óleo</button></div>
      <p class="muted">${TOUCH ? tr('Toque') : tr('Clique')} numa nervura ou numa glândula para saber mais. Continue o zoom para ver a epiderme.</p>
      ${sickBox('leaf')}`, leafKey());
    $('lightBtn').onclick = () => { setColor(back ? 'natural' : 'backlit'); leafPanel(); $('lightBtn').focus(); };
    $('veinBtn').onclick = () => goVein();
    $('glandBtn').onclick = () => goGland();
    return;
  }
  if (!m) {
    const html = tr`<h2>${SPECIES.name} <i class="sci">${esc(SPECIES.sci)}</i></h2>
      <p class="sub">Família ${SPECIES.family} · folha de um ramo jovem</p>
      <p>${esc(SPECIES.text)}</p>
      <p>Uma folha de ~8,9 × 4,3 cm tem ~0,25 mm de espessura, cerca de 2 m de nervuras visíveis (uns 25 m contando as mais finas), ~5.000 glândulas de óleo, cerca de 600 mil estômatos na face inferior e alguns bilhões de cloroplastos.</p>
      <ul class="tips"><li>${TOUCH ? tr('<b>Pinça com dois dedos</b>: zoom') : tr('<b>Roda do mouse</b>: zoom em direção ao cursor')}. Ao aproximar, a vista se endireita para olhar a lâmina de cima; continue para descer pelas camadas da folha até uma célula do paliçádico, um cloroplasto e a fotossíntese.</li>
      <li><b>Arrastar</b>${TOUCH ? tr(' com um dedo: girar · com dois: mover') : tr(': girar · <b>Botão direito / Shift</b>: mover')}</li>
      <li><b>${TOUCH ? tr('Toque') : tr('Clique')}</b> numa parte para ver detalhes · <b>${TOUCH ? tr('Toque duplo') : tr('Duplo clique')}</b>: aproximar · <b>Contraluz</b> (controles): mostra as glândulas.</li>
      <li><b>Hora do dia</b>: mude a hora para ver os estômatos abrirem e fecharem e o amido crescer de dia e ser gasto à noite.</li></ul>`;
    // the card goes right under the title when the leaf is sick, the button at the end when it is not
    showPanel(SICK.value ? html.replace('</p>', () => '</p>' + sickBox('leaf')) : html + sickBox('leaf'), 'leaf');
    return;
  }
  const sp = leaf.selPart, key = m === leaf.blade ? (sp?.part || 'blade') : m.userData.part;
  const i = PARTS[key] || PARTS.blade;
  showPanel(`<h2>${esc(i.title)}</h2>
    <p class="sub">${esc(i.sub)}</p>
    <p>${esc(i.desc)}</p>
    ${m === leaf.blade ? tr('<div class="row"><button class="btn" id="diveBtn">Mergulhar neste ponto ↓</button>') + (VEIN_KINDS.includes(key) ? tr('<button class="btn" id="veinBtn">Abrir uma nervura: xilema e floema</button>') : '') + (key === 'gland' ? tr('<button class="btn" id="glandBtn">Abrir a glândula</button>') : '') + '</div>' : ''}`, 'leaf:' + key);
  if ($('veinBtn')) $('veinBtn').onclick = () => goVein();
  if ($('glandBtn')) $('glandBtn').onclick = () => goGland();
  if ($('diveBtn')) $('diveBtn').onclick = () => diveHere();
}

function sectionPanel() {
  const now = performance.now();
  if (now - secInfoAt > 300 || !panelKey.startsWith('section')) { secInfoAt = now; secInfo = section ? section.classify(view.T) : null; }
  const info = secInfo;
  let kind = 'out', body;
  if (info) kind = info.midrib ? 'midrib' : info.gland ? 'gland' : info.vein ? 'vein' : info.inside ? 'lamina' : 'near';
  const lay = info?.layer?.key || '';
  const lon = $('clipAxis').value === 'lon' && (kind === 'midrib' || kind === 'vein');
  const key = 'section:' + kind + ':' + (info?.vein || '') + ':' + lay + (lon ? ':lon' : '');
  if (key === panelKey) return;
  const intro = tr`<p>O plano de corte atravessa esta folha no ponto que você está olhando. Corte fresco, sem coloração, ao microscópio de campo claro: os cloroplastos dão o verde, as paredes são quase incolores e o óleo das glândulas é amarelado.</p>`;
  const layers = `<ul class="layers">${LAYERS.map(l => `<li class="${l.key === lay ? 'on' : ''}"><b>${esc(l.name)}</b><br>${esc(LAYER_TEXT[l.key])}</li>`).join('')}</ul>`;
  const lengthwise = lon ? tr`<p>Cortado ao comprido, o feixe mostra as células deitadas: os vasos, abertos uns para os outros, com anéis e hélices de lignina ou pontuações na parede; os tubos crivados, interrompidos por placas com poros; e, na nervura central, as fibras, muito longas e finas.</p>` : '';
  if (kind === 'midrib') body = tr`<p class="sub">Nervura central</p>${intro}<p>${esc(PARTS.midrib.desc)}</p>${lengthwise}`;
  else if (kind === 'gland') body = tr`<p class="sub">Glândula de óleo</p>${intro}<p>${esc(PARTS.gland.desc)}</p>${layers}`;
  else if (kind === 'vein') body = tr`<p class="sub">${esc(PARTS[info.vein].title)}</p>${intro}<p>No corte, a nervura é um feixe vascular: xilema em cima, floema embaixo, cercados por uma bainha de células grandes. Nas maiores, o desenho leva extensões da bainha até as duas epidermes (estimativa: não foi achada descrição em <i>Citrus</i>).</p>${lengthwise}${layers}`;
  else if (kind === 'lamina') body = tr`<p class="sub">Lâmina · espessura ~${Math.round(info.th)} µm</p>${intro}${layers}<p class="muted">Continue o zoom para ver as células de perto (até ~50 µm de campo), e arraste com o botão direito para andar ao longo do corte. Para chegar às organelas, abra uma célula deste mesmo ponto.</p><div class="row"><button class="btn" id="in3d">${lay === 'spongy' ? tr('Abrir uma célula do lacunoso') : lay === 'epiAb' || lay === 'cuticleAb' ? tr('Abrir as células-guarda') : tr('Abrir uma célula do paliçádico')}</button></div>`;
  else body = tr`<p>O centro da vista está fora da folha. Arraste com o botão direito (ou Shift) para trazer o corte da lâmina ao centro.</p>`;
  if (info) body = SICK.value ? sickBox('section') + body : body + sickBox('section');
  showPanel(tr`<h2>Corte da folha</h2>${body}`, key);
  if ($('in3d')) $('in3d').onclick = () => openHere(lay === 'spongy' ? 'spongy' : lay === 'epiAb' || lay === 'cuticleAb' ? 'guard' : 'palisade', cutLeaf(view.T));
}

const CELL_L = -3.75;       // below this the panel is about the cell and its organelles
const CELL_PARTS = ['wall', 'cytoplasm', 'vacuole', 'chloroplast', 'nucleus', 'mitochondrion', 'peroxisome', 'golgi', 'er'];
const rgb = (t) => `rgb(${CELL_TYPES[t].color.map(v => v * 255 | 0)})`;
const atStoma = () => !!(frozen?.key && view.L < CELL_L && (aimedKind() === 'stoma' || (tissue.stoma && view.L > -4.5 && b2m(view.T).distanceTo(tissue.stoma) < 26)));
const inGuard = () => atStoma() && tissue.focal?.kind === 'stoma' && view.L < -4.3;          // the guard cells, opened
const inSpongy = () => !!(frozen?.key && view.L < CELL_L && aimedKind() === 'spongy');
const inVein = () => !!(frozen?.key && tissue.vein), inGland = () => !!(frozen?.key && tissue.gland), inSpot = () => inVein() || inGland();
const tissueKey = () => (inVein() ? 'vein:' : inGland() ? 'gland:' : inGuard() ? 'guard:' : atStoma() ? 'stoma:' : inSpongy() ? 'spongy:' : view.L < CELL_L ? 'cell:' : 'tissue:');
// what the hour of the day means for what is on screen
const dayCard = () => { const p = PHASES[day.phase]; return tr`<div class="card day"><h3>${p.icon} Agora é ${p.name}</h3><p>${esc(p.text)}</p></div>`; };
// greening (HLB): what the disease does to what is on screen, and the way in and out of it
const SICK_TEXT = {
  leaf: () => tr('Manchas amarelas irregulares, que atravessam as nervuras e não se repetem dos dois lados da nervura central: é o mosqueado do greening. A falta de zinco também amarela a folha, mas por igual nos dois lados.'),
  vein: () => tr('A calose (azulada) estreita os poros das placas crivadas, as bactérias (magenta) ocupam os tubos, a maioria das células companheiras morreu e o açúcar quase não anda. As cores, as quantidades e a velocidade são ilustrativas.'),
  section: () => tr('No corte, o verde amarela sobretudo onde a folha tem manchas, os cloroplastos guardam grãos de amido grandes (pontos claros), que também enchem o parênquima e o floema, e o floema está colapsado, com paredes grossas e calose (azulada). As cores e as quantidades são ilustrativas.'),
  chl: () => tr('O açúcar que não sai pelo floema vira amido: em folhas de laranjeira com sintomas, ~3 vezes o de folhas sadias. A quebra do amido também falha, e por isso aqui ele quase não diminui à noite.'),
  cell: () => SICK_TEXT.chl() + ' ' + tr('Com menos clorofila, o verde fica amarelado.'),
};
const SICK_COMMON = () => tr('É uma doença muito comum: no levantamento de 2026 do Fundecitrus, 48,08% das laranjeiras do cinturão citrícola de São Paulo e do Triângulo/Sudoeste Mineiro tinham greening. Os limoeiros também adoecem: em limão-siciliano doente, em São Paulo, os sintomas passaram de 11% para 64% da copa em cinco anos. O limão-cravo é suscetível.');
const sickBox = (k) => (SICK.value ? tr`<div class="card sick"><h3>Folha com greening (HLB)</h3><p>${SICK_TEXT[k]()}</p>${k === 'leaf' ? '<p>' + SICK_COMMON() + '</p>' : ''}<p class="muted">O desenho se baseia em outros Citrus, sobretudo na laranjeira; para folhas de limão-cravo não foram encontradas essas medidas.</p><button class="btn small" data-sick="0">Voltar à folha sadia</button></div>`
  : tr`<div class="row"><button class="btn" data-sick="1">Ver com greening (HLB)</button></div>`);
panelBox.addEventListener('click', (e) => { const b = e.target.closest('[data-sick]'); if (b) { setSick(b.dataset.sick === '1'); panelBox.querySelector('[data-sick]')?.focus({ preventScroll: true }); } });
function tissuePanel() {
  if (!frozen?.key) return;
  if (inVein()) { veinPanel(); return; }
  if (inGland()) { glandPanel(); return; }
  if (inGuard()) { guardPanel(); return; }
  if (atStoma()) { stomaPanel(); return; }
  if (view.L < CELL_L) { cellPanel(); return; }
  const I = tissue.info || {};
  const legend = ['epidermis', 'crystal', 'palisade', 'spongy', 'epidermisAb', 'guard', 'sheath', 'xylem', 'phloem', 'gland']
    .map(t => `<li><span class="sw" style="background:${rgb(t)}"></span>${esc(CELL_TYPES[t].pt)}</li>`).join('');
  const t = selectedCell && CELL_TYPES[selectedCell.type];
  const cell = t ? `<div class="card"><h3>${esc(t.pt)}</h3><p>${esc(t.desc)}</p></div>` : '';
  showPanel(tr`<h2>Tecidos da folha, vistos de cima</h2>
    <p class="sub">Corte em degraus · lâmina de ~${Math.round(tissue.TOP - tissue.BOT)} µm</p>
    <p>A lâmina foi cortada paralelamente à superfície (corte paradérmico), cada vez mais fundo, em quatro degraus: a <b>epiderme adaxial</b>, o <b>parênquima paliçádico</b>, o <b>parênquima lacunoso</b> com seus espaços de ar e, no fundo, a <b>epiderme abaxial</b> vista por dentro, com os estômatos.</p>
    ${cell}
    <p>Repare na diferença: o paliçádico é denso, quase sem ar, e recebe a luz primeiro; o lacunoso é aberto, e por ele o CO₂ que entra pelos estômatos se espalha.</p>
    <p>Neste bloco de ${num(BLOCK_W / 1000, 2)} × ${num(BLOCK_D / 1000, 2)} mm: ~${I.palisade} células do paliçádico, ~${I.spongy} do lacunoso, ${I.stomata} estômatos e ~${Math.round(I.chl / 1000)} mil cloroplastos${I.tubes ? tr`, com ${I.tubes} trecho(s) de nervura` : ''}${I.glands ? tr` e ${I.glands} glândula(s) de óleo` : ''}.</p>
    <p class="muted">Clique numa célula para saber o que é. Continue o zoom sobre uma célula para entrar nela: do paliçádico, do lacunoso ou as de um estômato. A barra de escala vale para o plano do centro da vista: as partes mais altas do bloco aparecem um pouco maiores, e as mais fundas, um pouco menores.</p>
    <div class="row"><button class="btn" id="veinBtn">Abrir uma nervura</button><button class="btn" id="spoBtn">Abrir uma célula do lacunoso</button><button class="btn" id="stomaBtn">Ver um estômato</button><button class="btn" id="glandBtn">Abrir uma glândula de óleo</button></div>
    ${dayCard()}
    <h3>Tipos de célula</h3><ul class="legend">${legend}</ul>`, 'tissue:' + (selectedCell?.type || ''));
  $('veinBtn').onclick = () => goVein();
  $('spoBtn').onclick = () => goSpongy();
  $('stomaBtn').onclick = () => goStoma();
  $('glandBtn').onclick = () => goGland();
}
const cellCard = () => { const t = selectedCell && CELL_TYPES[selectedCell.type]; return t ? `<div class="card"><h3>${esc(t.pt)}</h3><p>${esc(t.desc)}</p></div>` : ''; };
function veinPanel() {
  const part = (k) => `<li class="${k === selectedCell?.type ? 'on' : ''}" style="border-left-color:${rgb(k)}"><b>${esc(CELL_TYPES[k].pt)}</b><br>${esc(CELL_TYPES[k].desc)}</li>`;
  showPanel(tr`<h2>Nervura aberta: xilema e floema</h2>
    <p class="sub">Nervura secundária · feixe de ~${Math.round(tissue.where.vein.r * 2000)} µm, cortado ao comprido</p>
    <p>A nervura foi aberta de cima, em duas profundidades lado a lado. Na metade de cima da tela aparece o <b>xilema</b>; na de baixo, cortada mais fundo, o <b>floema</b>. À esquerda a folha continua fechada por cima dela.</p>
    <p><span class="sw in" style="background:#2c86ff"></span><b>Água</b>: vem da raiz pelos vasos, sai para o mesofilo e evapora pelos estômatos, que a puxam para cima.<br><span class="sw in" style="background:#ff9f1c"></span><b>Sacarose</b>: sai do mesofilo, entra nos tubos crivados e corre no sentido oposto, para raízes, brotos e frutos.</p>
    <p><b>Greening (HLB)</b>: a doença mais grave dos citros ataca justamente aqui. A bactéria <i>Candidatus</i> Liberibacter asiaticus vive nos tubos crivados. A planta reage tapando os poros das placas crivadas com calose: na laranjeira doente, a abertura média cai de ~265 nm para ~105–130 nm. O açúcar fica preso, o amido se acumula nas células da folha, e as células do floema morrem, as companheiras antes dos tubos. O limoeiro 'Bearss' tolera melhor a doença, em parte porque refaz o floema: o tecido novo chega a ~2/3 da largura do floema, contra ~15% na laranjeira 'Valência'.</p>
    ${sickBox('vein')}
    ${cellCard()}${dayCard()}
    <p>Mude a hora do dia: à noite a água quase para, porque os estômatos se fecham, mas o açúcar continua saindo, agora feito do amido guardado.</p>
    <h3>O que há dentro</h3><ul class="layers parts">${['xylem', 'sieve', ...(SICK.value ? ['callose', 'bacterium'] : []), 'companion', 'parenchyma', 'sheath'].map(part).join('')}</ul>
    <p class="muted">Clique numa célula para saber o que é. Os pontos são muito maiores que as moléculas e a velocidade não está em escala: em folha de laranjeira, um corante foi da lâmina ao pecíolo pelo floema a ~4 µm/s (~1,4 cm por hora), contando o tempo de entrar nele. Os vasos (8–14 µm) são mais finos que os medidos no pecíolo do limão-cravo (~22 µm), porque afinam em direção à ponta; a largura exata aqui e a dos tubos crivados são estimativas.</p>
    <div class="row"><button class="btn" id="toCell">Ir para a célula do paliçádico</button></div>`, 'vein:' + (selectedCell?.type || ''));
  $('toCell').onclick = () => goLevel(4);
}
function glandPanel() {
  const part = (k) => `<li class="${k === selectedCell?.type ? 'on' : ''}" style="border-left-color:${rgb(k)}"><b>${esc(CELL_TYPES[k].pt)}</b><br>${esc(CELL_TYPES[k].desc)}</li>`;
  showPanel(tr`<h2>Glândula de óleo, aberta</h2>
    <p class="sub">Cavidade secretora · ~${Math.round(tissue.where.gland.r * 2000)} µm de largura, logo abaixo da epiderme</p>
    <p>O corte tirou a tampa da cavidade: você olha para dentro dela. No fundo ficou parte do <b>óleo essencial</b>; na folha inteira ele enche a cavidade toda. É o que se vê como um ponto claro contra a luz, e o que perfuma os dedos quando se amassa a folha.</p>
    <p>A cavidade nasce de um grupo de células que se afastam no meio (esquizogenia); se células de dentro também se rompem (lisigenia) é discutido há décadas, e estudos com fixação melhor acharam o epitélio inteiro.</p>
    ${cellCard()}
    <h3>O que há dentro</h3><ul class="layers parts">${['oil', 'epithelium', 'spongy', 'palisade'].map(part).join('')}</ul>
    <p class="muted">Clique numa célula para saber o que é. São três camadas de epitélio e três de bainha, dentro do descrito para <i>Citrus</i> (3 a 5 de cada). As cores são ilustrativas.</p>
    <div class="row"><button class="btn" id="toCell">Ir para a célula do paliçádico</button></div>`, 'gland:' + (selectedCell?.type || ''));
  $('toCell').onclick = () => goLevel(4);
}
function stomaPanel() {
  showPanel(tr`<h2>Estômato, visto de dentro da folha</h2>
    <p class="sub">Face inferior · par de células-guarda de ~20 µm</p>
    ${selectedCell?.type === 'guard' ? '' : cellCard()}
    <p>${esc(CELL_TYPES.guard.desc)}</p>
    <p><span class="sw in" style="background:#ffdc8c"></span><b>CO₂</b> entra pelo poro e se espalha pelos espaços de ar. <span class="sw in" style="background:#73b8ff"></span><b>Vapor de água</b> sai. A folha perde centenas de moléculas de água para cada CO₂ que ganha: por isso o poro se ajusta o tempo todo.</p>
    ${dayCard()}
    <p class="muted">Passe as horas no controle do dia para ver o poro abrir e fechar. O tamanho do poro é aproximado.</p>
    <div class="row"><button class="btn" id="guardBtn">Abrir as células-guarda</button><button class="btn" id="toCell">Ir para a célula do paliçádico</button><button class="btn" id="veinBtn">Abrir uma nervura</button><button class="btn" id="outBtn">Ver por fora, de baixo</button></div>`, 'stoma:' + (selectedCell?.type || ''));
  $('toCell').onclick = () => goLevel(4);
  $('veinBtn').onclick = () => goVein();
  $('outBtn').onclick = () => goUnderStoma();
  $('guardBtn').onclick = () => { if (tissue.focal?.kind === 'stoma' && !focusJob) { tourToken++; fly({ target: m2b(tissue.focal.top), L: -4.55, dir: topDir(), duration: 1.6 }); } else goGuard(); };
}
const GUARD_PARTS = ['guard', 'wall', 'guardPlastid', 'nucleus', 'mitochondrion'];
function guardPanel() {
  const sel = selectedCell?.type, t = sel && !GUARD_PARTS.includes(sel) ? cellCard() : '';
  const part = (k) => `<li class="${k === sel ? 'on' : ''}" style="border-left-color:${rgb(k)}"><b>${esc(CELL_TYPES[k].pt)}</b><br>${esc(CELL_TYPES[k].desc)}</li>`;
  showPanel(tr`<h2>Células-guarda, abertas</h2>
    <p class="sub">Par de células de ~20 µm · ~${tissue.info?.perCell} cloroplastos em cada uma · cortadas a meia altura</p>
    <p>O corte passou pelo meio das duas células, e você olha para dentro delas; entre elas está o <b>poro</b>. Ao ganhar água, cada célula se alonga e se curva, porque as fibras de celulose, dispostas em volta dela, não a deixam engordar: o poro se abre. No desenho a parede é mais grossa do lado do poro, como é comum nos estômatos em forma de rim.</p>
    <p>Os cloroplastos daqui são poucos, pequenos e com menos grana do que os do mesofilo. Uma revisão fala em 10 a 15 por célula-guarda, contra 30 a 70 numa célula do paliçádico; em limoeiro, a única contagem achada deu bem menos, uns 4 por estômato, mas é incerta. O desenho usa 6 por célula, uma estimativa.</p>
    ${t}${dayCard()}
    <h3>O que há dentro</h3><ul class="layers parts">${GUARD_PARTS.slice().sort((a, b) => (b === sel) - (a === sel)).map(part).join('')}</ul>
    <p class="muted">Passe as horas no controle do dia para ver o poro abrir e fechar. O zoom termina aqui: o modelo do cloroplasto é o de uma célula do mesofilo. Para chegar a ele, entre numa célula do paliçádico ou do lacunoso.</p>
    <div class="row"><button class="btn" id="toCell">Ir para a célula do paliçádico</button><button class="btn" id="spoBtn">Abrir uma célula do lacunoso</button></div>`, 'guard:' + (sel || ''));
  $('toCell').onclick = () => goLevel(4);
  $('spoBtn').onclick = () => goSpongy();
}
function cellPanel() {
  const I = tissue.info || {}, sel = selectedCell?.type, spongy = inSpongy(), size = (tissue.focal?.kind === aimedKind() && tissue.focal?.size) || (spongy ? [35, 19] : [11, 35]);
  const t = sel && !CELL_PARTS.includes(sel) && CELL_TYPES[sel];
  const cell = t ? `<div class="card"><h3>${esc(t.pt)}</h3><p>${esc(t.desc)}</p></div>` : '';
  const part = (k) => `<li class="${k === sel ? 'on' : ''}" style="border-left-color:${rgb(k)}"><b>${esc(CELL_TYPES[k].pt)}</b><br>${esc(CELL_TYPES[k].desc)}</li>`;
  const parts = CELL_PARTS.slice().sort((a, b) => (b === sel) - (a === sel)).map(part).join('');
  const depth = Math.round(tissue.TOP - tissue.cutY[spongy ? 2 : 1]);
  const head = spongy ? tr`<h2>Célula do lacunoso, aberta</h2>
    <p class="sub">~${size[0]} × ${size[1]} µm · ~${I.perCell} cloroplastos · cortada a ~${depth} µm da superfície</p>
    <p>A célula é larga e achatada, e o corte tirou a metade de cima: você olha para dentro dela como para uma tigela. O grande <b>vacúolo</b> ocupa o meio e aperta contra a <b>parede</b> uma camada fina de citoplasma, onde ficam todas as organelas. Os <b>cloroplastos</b> são placas encostadas na parede.</p>
    <p>À volta dela há muito ar: é por esses espaços que o CO₂ vindo dos estômatos se espalha. A luz chega aqui já filtrada pelo paliçádico.</p>` : tr`<h2>Célula do paliçádico, aberta</h2>
    <p class="sub">~11 × 35 µm · ~${I.perCell} cloroplastos · cortada a ~30 µm da superfície</p>
    <p>A célula é uma coluna em pé, e o corte tirou a tampa: você olha para dentro dela. O grande <b>vacúolo</b> ocupa o meio e aperta contra a <b>parede</b> uma camada fina de citoplasma, onde ficam todas as organelas. Os <b>cloroplastos</b> são placas curvas coladas à parede, o caminho mais curto para o CO₂.</p>`;
  showPanel(tr`${head}
    ${cell}${dayCard()}${sickBox('cell')}
    <h3>O caminho do carbono</h3>
    <p>CO₂ do espaço de ar → parede úmida → citoplasma → <b>cloroplasto</b>, onde a RuBisCO o fixa com a energia da luz. O açúcar sai como triose-fosfato e vira <b>sacarose</b> no citoplasma, levada pelo floema, ou fica no cloroplasto como grãos de <b>amido</b>, gastos à noite. O O₂ faz o caminho de volta. <button class="btn small" id="veinBtn">Seguir o açúcar até o floema</button></p>
    <p>Em <i>Citrus</i> esse trajeto pesa: as folhas são grossas e compactas, e a condutância do mesofilo ao CO₂ é baixa, a ponto de limitar a fotossíntese mesmo com os estômatos abertos. O gargalo não está nos espaços de ar, e sim na passagem pela parede molhada e pelo citoplasma até o cloroplasto. Numa tangerina medida junto com outras catorze espécies, a parede do mesofilo era das mais grossas (~0,5 µm) e os cloroplastos cobriam só cerca de um terço da superfície das células voltada para o ar: a menor cobertura das quinze, e também a menor condutância.</p>
    <p>Quando a RuBisCO pega O₂ em vez de CO₂, cloroplasto, <b>peroxissomo</b> e <b>mitocôndria</b> reciclam o produto juntos (fotorrespiração); por isso ficam encostados. <button class="btn small" id="respBtn">Ver a fotorrespiração</button></p>
    <h3>O que há dentro</h3><ul class="layers parts">${parts}</ul>
    <p class="muted">Clique num componente para destacá-lo na lista. Não foi achada contagem publicada de cloroplastos por célula em <i>Citrus</i>, e o número é uma estimativa: no desenho eles cobrem ~${Math.round(CHL_COVER * 100)}% da parede, a parte medida em tangerina. Continue o zoom: ele desce pelo vacúolo até um cloroplasto deitado no fundo da célula.</p>${spongy ? tr`<div class="row"><button class="btn" id="toCell">Ir para a célula do paliçádico</button></div>` : ''}`, (spongy ? 'spongy:' : 'cell:') + (sel || ''));
  if (spongy) $('toCell').onclick = () => goLevel(4);
  $('veinBtn').onclick = () => goVein();
  $('respBtn').onclick = showPhotoresp;
}

let lastStep = -2, followCycle = false;
const schemeOpts = () => ({ night: () => day.night, wake: () => setHour(HOUR0), reduce: REDUCE.matches });
const showCalvin = () => openCalvin(schemeOpts()), showPhotoresp = () => openPhotoresp(schemeOpts());
function chlPanel(force) {
  const k = chl.step();
  const deep = view.L < DIVE2 + 0.25;
  const pk = 'chl:' + (deep ? 'd' : 's');
  if (!force && k === lastStep && panelKey === pk) return;
  // the list follows the cycle while the reader has it on screen; who is reading the text above is left there
  const same = panelKey === pk, at = same ? panelBox.scrollTop : 0, box = panelBox.getBoundingClientRect();
  const list = same && panel.querySelector('.steps'), r0 = list && list.getBoundingClientRect();
  // only while a good piece of the list is on screen: a sliver of it at the bottom edge means the
  // reader is still up in the text, and pulling them down from there would be rude
  const seen = r0 ? Math.min(r0.bottom, box.bottom) - Math.max(r0.top, box.top) : 0;
  const follow = followCycle || seen > 80;
  followCycle = false;
  lastStep = k;
  const steps = STEPS.map((s, i) => `<li class="${i === k ? 'on' : ''}"><b>${esc(s.title)}</b><br>${esc(s.text)}</li>`).join('');
  const top = deep
    ? tr`<h2>Fotossíntese na membrana do tilacoide</h2>
      <p class="sub">Margem de um granum, vista de cima · estroma por cima, lúmen embaixo</p>
      <p>As reações dependentes de luz acontecem nesta membrana e o ciclo de Calvin no estroma em volta. Na realidade a cadeia inteira leva de picossegundos (absorção) a milissegundos (citocromo b₆f); a animação está muito desacelerada. O PSII e o citocromo b₆f ficam nas membranas empilhadas; o PSI e a ATP sintase, só nas que tocam o estroma, porque não cabem no vão de ~3 nm entre dois tilacoides. Balanço do fluxo linear: 2 H₂O + 2 NADP⁺ + ~2,6 ADP + ~2,6 Pi + luz → O₂ + 2 NADPH + ~2,6 ATP (12 H⁺ por O₂; 14 H⁺ para cada 3 ATP).</p>
      <p>O ciclo de Calvin gasta 3 ATP para cada 2 NADPH, um pouco mais de ATP do que o fluxo linear dá. O que falta vem sobretudo do fluxo cíclico em volta do PSI: a ferredoxina devolve elétrons à plastoquinona, e o citocromo b₆f bombeia prótons sem que se forme NADPH.</p>`
    : tr`<h2>Cloroplasto</h2>
      <p class="sub">~5 × 3,5 × 1,5 µm · um dos ~${tissue.info?.perCell ?? 35} cloroplastos desta célula</p>
      <p>Descende de uma cianobactéria que foi englobada há mais de 1,5 bilhão de anos: tem DNA e ribossomos próprios e duas membranas no envelope. Dentro, os tilacoides captam a luz: formam pilhas irregulares (os <b>grana</b>, com 4 a 27 tilacoides, 10 em média), e em volta delas sobem em hélice as <b>lamelas do estroma</b>, que ligam tudo num só sistema. O estroma, cheio de RuBisCO, fixa o CO₂; o excesso vira grãos de amido. As gotas âmbar são plastoglóbulos, reservas de lipídios presas às bordas dos tilacoides. Continue o zoom até a membrana de um tilacoide.</p>`;
  showPanel(tr`${top}${day.night || !deep ? dayCard() : ''}${deep ? '' : sickBox('chl')}
    <div class="row"><button class="btn" id="fireBtn">${tr(day.night ? '☀ Amanhecer e iluminar' : '☀ Iluminar (iniciar o ciclo)')}</button>
    <label class="chk"><input type="checkbox" id="autoFire" ${chl.auto ? 'checked' : ''}> automático</label></div>
    <div class="row"><button class="btn" id="calvinBtn">Ver o ciclo de Calvin, carbono por carbono</button><button class="btn" id="respBtn">E quando entra O₂: fotorrespiração</button></div>
    <ol class="steps">${steps}</ol>
    <ul class="legend"><li><span class="sw" style="background:#fff2a0"></span>Fóton</li><li><span class="sw" style="background:#a8ff60"></span>Energia de excitação</li><li><span class="sw" style="background:#60e8ff"></span>Elétron</li><li><span class="sw" style="background:#ff5a4a"></span>H⁺ (próton)</li><li><span class="sw" style="background:#6ab0ff"></span>H₂O · <span style="color:#d8f0ff">O₂</span></li>
    <li><span class="sw" style="background:#2f8f3c"></span>Fotossistema II (PSII) · <span style="color:#9a4ad8">Mn₄CaO₅</span></li><li><span class="sw" style="background:#5cc04e"></span>Antena LHCII · LHCI</li><li><span class="sw" style="background:#f6a040"></span>Plastoquinona (PQ / PQH₂)</li><li><span class="sw" style="background:#a85e22"></span>Citocromo b₆f</li><li><span class="sw" style="background:#3a6ee8"></span>Plastocianina (Cu)</li><li><span class="sw" style="background:#1f6e3a"></span>Fotossistema I (PSI)</li><li><span class="sw" style="background:#a0452a"></span>Ferredoxina · <span style="color:#e8c440">FNR</span></li><li><span class="sw" style="background:#e060d0"></span>NADPH</li><li><span class="sw" style="background:#c8783c"></span>ATP sintase (α₃β₃, anel c₁₄, eixo γ)</li><li><span class="sw" style="background:#ffc040"></span>ATP · <span style="color:#c0a060">ADP</span></li><li><span class="sw" style="background:#6fa898"></span>RuBisCO · <span style="color:#909090">CO₂</span> · <span style="color:#b8e050">3-fosfoglicerato</span></li><li><span class="sw" style="background:#e8d9a8"></span>Bicamada lipídica</li></ul>`, pk);
  const on = panel.querySelector('.steps li.on');
  panelBox.scrollTop = at;
  // bring the step in focus into view, up or down, and only when it is not already there; the numbers
  // below are a DISTANCE to scroll, which has to be added to where the list already is
  if (on && follow) {
    const b = panelBox.getBoundingClientRect(), r = on.getBoundingClientRect(), m = 40;   // margin, so the next step peeks out
    const d = r.bottom > b.bottom - m ? r.bottom - b.bottom + m : r.top < b.top + m ? r.top - b.top - m : 0;
    if (d) panelBox.scrollTop = Math.max(0, at + d);
  }
  $('fireBtn').onclick = fireCycle;
  $('calvinBtn').onclick = showCalvin;
  $('respBtn').onclick = showPhotoresp;
  $('autoFire').onchange = (e) => { chl.auto = e.target.checked; };
}

function stage(w) {
  if (w > 0.5) return 'chl';
  if (view.L > -2.2) return 'leaf';
  if (frozen && frozen.key && view.L < -2.95) return 'tissue';
  return onCut || flying?.cut ? 'section' : 'surface';
}
function underPanel() {
  const near = view.L < -3.4, key = near ? 'surface:stoma' : 'surface:under';
  if (panelKey === key) return;
  showPanel(near ? tr`<h2>Estômato, visto de fora</h2>
    <p class="sub">Face inferior · par de células-guarda de ~20 µm</p>
    <p>É por aqui que a folha respira. As duas <b>células-guarda</b> se curvam quando ganham água e abrem o poro entre elas; em volta dele, uma borda de cutina, o <b>rebordo estomático</b>, ajuda a manter fora a água da chuva. As células em volta, aqui, são epidérmicas comuns, sem um anel de células anexas distintas — o tipo <b>anomocítico</b>. As fontes feitas em folha de limoeiro não concordam quanto a isso: duas descrevem os estômatos como <b>paracíticos</b>, com duas células anexas encostadas no poro, e uma como anomocíticos. O ponto está em aberto.</p>
    <p><span class="sw in" style="background:#ffcc6b"></span><b>CO₂</b> entra. <span class="sw in" style="background:#59a8ff"></span><b>Vapor de água</b> sai. Do lado de dentro, o poro dá para a câmara subestomática e os espaços de ar do lacunoso.</p>
    ${dayCard()}
    <p class="muted">Passe as horas no controle do dia para ver o poro abrir e fechar. A abertura do poro é aproximada.</p>
    <div class="row"><button class="btn" id="inBtn">Ver por dentro da folha</button><button class="btn" id="guardBtn">Abrir as células-guarda</button><button class="btn" id="topBtn">Voltar à face de cima</button></div>` : tr`<h2>Face de baixo da folha</h2>
    <p class="sub">Face abaxial (inferior) · epiderme com estômatos</p>
    <p>Mais clara e fosca que a de cima, com as nervuras salientes. Aqui ficam todos os <b>estômatos</b> da folha: ~400 por mm² (valor medido em limão-cravo, entre as nervuras), cerca de 600 mil no total: não há estômatos sobre as nervuras, e as miúdas tomam boa parte da superfície. Em <i>Citrus</i> a face de cima não tem nenhum.</p>
    <p>Entre eles, células alongadas da epiderme, em fileiras. O verde manchado é o parênquima lacunoso, visto através delas: mais escuro onde há células, mais claro onde há ar.</p>
    ${dayCard()}
    <div class="row"><button class="btn" id="outBtn">Aproximar de um estômato</button><button class="btn" id="spoBtn">Abrir uma célula do lacunoso</button><button class="btn" id="topBtn">Voltar à face de cima</button></div>`, key);
  if ($('outBtn')) $('outBtn').onclick = () => goUnderStoma();
  for (const [id, kind] of [['inBtn', 'stoma'], ['guardBtn', 'guard'], ['spoBtn', 'spongy']]) if ($(id)) $(id).onclick = () => openHere(kind, view.frame ? lowerLeaf(view.T) : divePoint);
  $('topBtn').onclick = () => goLevel(0);
}
function surfacePanel() {
  if (under()) { underPanel(); return; }
  if (panelKey === 'surface') return;
  showPanel(tr`<h2>Superfície da lâmina, vista de cima</h2>
    <p class="sub">Face adaxial (superior) · epiderme e cutícula</p>
    <p>${esc(LAYER_TEXT.cuticle)}</p>
    <p>As células da epiderme (~17 µm) são poligonais e transparentes: não têm cloroplastos, e a luz passa direto para o mesofilo. Nesta face não há estômatos — a folha de <i>Citrus</i> é hipoestomática, eles ficam só na face de baixo. As glândulas de óleo, logo abaixo da epiderme, aparecem como pequenos pontos; as nervuras menores só se destacam contra a luz.</p>
    <p class="muted">Continue o zoom: uma janela se abre na lâmina e mostra os tecidos em 3D, cortados em degraus, da epiderme de cima até a de baixo.</p>`, 'surface');
}
function refreshPanel(w) {
  const s = stage(w);
  if (s === 'leaf') { if (!panelKey.startsWith('leaf') || (!leaf.selected && panelKey !== leafKey())) leafPanel(); }
  else if (s === 'section') sectionPanel();
  else if (s === 'surface') surfacePanel();
  else if (s === 'tissue') { if (!panelKey.startsWith(tissueKey())) tissuePanel(); }
  else chlPanel(!panelKey.startsWith('chl:' + (view.L < DIVE2 + 0.25 ? 'd' : 's')));
}

// ------------------------------------------------------------------ surface frame and section
const raycaster = new THREE.Raycaster();
// the leaf seen from below: there the zoom stops at the surface, at the stomata
const under = () => !!view.frame?.under;
function enterLocal() {
  const P = cameraPos(), o = offsetDir();
  let n = Y.clone(), T = null, below = false;
  raycaster.set(P, o.clone().negate());
  const h = onCut ? null : leaf.pick(raycaster);
  if (onCut) n = new V3(...leafNormal(...cutLeaf(view.T))).normalize();   // the upper face stays up, also when seen from below
  if (h) {
    n = leaf.surfaceNormal(h.object, h.point) || o.clone();
    if (n.dot(o) < 0) { n.negate(); below = h.object === leaf.blade; }
    n.normalize();
    T = h.point.clone();
  }
  view.frame = { q: new THREE.Quaternion().setFromUnitVectors(Y, n), n, under: below };
  if (T) {
    const L1 = Math.log10(P.distanceTo(T) * 2 * TAN * 1e-3);
    setWant(Lwant + (L1 - view.L)); prevL += L1 - view.L; view.L = L1;   // o pedido acompanha o gesto, sem recorte
    view.T.copy(T);
  }
  setOffsetDir(P.sub(view.T));
}
function leaveLocal() { const o = offsetDir(); view.frame = null; setOffsetDir(o); }

// ---- the face of the user's cut: the zoom goes down to its cells, the point in focus moves along it
const cutFacing = () => leaf.clipPlane.normal.clone().negate();   // toward the viewer
// the leaf point (x, y) nearest to a world point, on the blade: its foot along the normal of the leaf, not
// straight down. With the vertical one a view at rest off the middle of a sloping blade crept along the cut
// (4 mm in 12 s, in a field of 0.6 mm).
function cutLeaf(p) {
  let x = p.x + XC, y = -p.z;
  for (let i = 0; ; i++) {
    x = clamp(x, 0.3, LB - 0.3);
    if (leaf.clipPlane.normal.z) while (Math.abs(y) > halfWidth(x) - 0.05 && Math.abs(x - 45) > 0.1) x += Math.sign(45 - x) * 0.05;   // along the cut, not off it
    const w = halfWidth(x) - 0.05;
    y = clamp(y, -w, w);
    if (i === 3) return [x, y];
    const n = leafNormal(x, y), up = clamp(heightAt(p, x, y), -0.5, 0.5);
    x = p.x - n[0] * up + XC; y = -(p.z - n[2] * up);
  }
}
const heightAt = (p, x, y) => { const m = leafWorld(x, y), n = leafNormal(x, y); return (p.x - m[0]) * n[0] + (p.y - m[1]) * n[1] + (p.z - m[2]) * n[2]; };
// the point of the cut at the leaf point nearest to p, up mm above the middle of the blade
function cutPoint(p, up = 0) {
  const pl = leaf.clipPlane, q = p.clone();
  q.addScaledVector(pl.normal, -pl.distanceToPoint(q));
  const [x, y] = cutLeaf(q), n = leafNormal(x, y);
  q.set(...leafWorld(x, y)).addScaledVector(new V3(n[0], n[1], n[2]), up);
  return q.addScaledVector(pl.normal, -pl.distanceToPoint(q));
}
// where a ray meets the face of the cut (tol mm around it: from far away it is a few pixels thick)
function pickCut(r, tol) {
  if (!leaf.clipOn || frozen || r.direction.dot(leaf.clipPlane.normal) < 0.08) return null;
  const p = r.intersectPlane(leaf.clipPlane, new V3());
  if (!p) return null;
  const [x, y] = cutLeaf(p), up = heightAt(p, x, y), th = leafThickness(x, y);
  if (Math.hypot(p.x + XC - x, -p.z - y) > tol + 0.3 || up > th[0] + tol || up < -th[1] - tol) return null;
  return cutPoint(p, clamp(up, -th[1], th[0]));
}
function setOnCut(on) {
  if (on === onCut) return;
  onCut = on; panelKey = '';
  if (view.frame) { leaveLocal(); if (view.L < LOCAL_IN) enterLocal(); }   // another frame: the upper face up, or the surface in focus
}
// the point in focus stays on the face and by the tissue, and the view in front of it
function holdCut(dt, dL) {
  const pl = leaf.clipPlane, m = cutFacing(), k = dt > 0 ? 1 - Math.exp(-dt * 10) : 1;
  let o = offsetDir();
  if (askedL() > -2 && o.dot(m) < 0.05) { setOnCut(false); return; }   // turned away from it (asked-for depth)
  if (dL < 0) o = o.lerp(m.clone().addScaledVector(view.frame.n, 0.1).normalize(), Math.min(1, -dL * 2.4)).normalize();
  const c = o.dot(m), lim = 0.35 * band(view.L, -1.7, -2);
  if (c < lim) { o.addScaledVector(m, -c); if (o.lengthSq() < 1e-6) o.copy(view.frame.n); o.normalize().multiplyScalar(Math.sqrt(1 - lim * lim)).addScaledVector(m, lim); }
  if (dL < 0 || c < lim) setOffsetDir(o);
  view.T.addScaledVector(pl.normal, -pl.distanceToPoint(view.T) * k);
  const [x, y] = cutLeaf(view.T), th = leafThickness(x, y), up = heightAt(view.T, x, y);
  const free = viewH() * 0.3 * (1 - band(view.L, -3, -3.6));
  view.T.lerp(cutPoint(view.T, clamp(up, -th[1] - free, th[0] + free)), k);
}
// how deep in the leaf the point in focus is: 1 at the upper face, 0 in the middle, -1 at the lower
function cutDepth() { const at = cutLeaf(view.T), th = leafThickness(...at), up = heightAt(view.T, ...at); return clamp(up > 0 ? up / th[0] : up / th[1], -1, 1); }
// the cut was chosen or moved: from close up the view goes with it, at the same depth
function followCut(rel = 0) {
  if (!leaf.clipOn || !view.frame && !frozen) return;
  if (flying?.cut) { if (flying.target) flying.target.copy(cutPoint(flying.target)); return; }
  if (onCut) { anchor = wheelAnchor = null; const p = cutPoint(view.T), th = leafThickness(...cutLeaf(p)); view.T.copy(cutPoint(p, rel > 0 ? rel * th[0] : rel * th[1])); return; }
  flyToCut();
}
async function flyToCut() {
  cancelAuto();
  const tok = tourToken, leg = (f) => { const p = fly(f); flying.cut = true; return p; };
  if (under()) { await leg({ L: -1.35, duration: 1.2 }); if (tok !== tourToken) return; }
  else if (view.L < -2.3) { await leg({ L: -2.3, duration: 1.4 }); if (tok !== tourToken) return; }
  await leg({ target: cutPoint(view.T), dir: cutFacing().add(new V3(0, 0.25, 0)), L: -2.4, duration: 2 }); if (tok !== tourToken) return;
  if (leaf.clipOn) setOnCut(true);
}

function sectionWanted() {
  if (frozen || !leaf.clipOn) return null;   // the user's transverse/longitudinal cut shows the tissues
  const R = clamp(viewH() * 2.2, 4, 60);
  const pl = leaf.clipPlane, m = pl.normal.clone().negate();
  const point = view.T.clone().addScaledVector(pl.normal, -pl.distanceToPoint(view.T));
  return { point, m, R: Math.max(R, 60), own: false };
}
function syncSection() {
  if (!section) return;
  const w = sectionWanted();
  if (!w) {
    if (secReq) { secReq = null; section.reset(); leaf.setSectionPlane(null); invalidate(); }
    return;
  }
  const a = secReq;
  let need = !a || a.own !== w.own;
  if (!need) {
    const dp = w.point.clone().sub(a.point);
    need = a.m.angleTo(w.m) > 0.004 || Math.abs(dp.dot(a.m)) > viewH() * 0.004 || dp.length() > a.R * 0.3 || w.R > a.R * 1.02 || a.R > w.R * 6;
  }
  if (need) {
    section.update({ point: w.point, m: w.m, R: w.R, own: w.own });
    secReq = { point: w.point.clone(), m: w.m.clone(), R: w.R, own: w.own };
    leaf.setSectionPlane(null);
  }
  section.mesh.visible = !!section.applied;
}

// Place the tissue block under the centre of the view: y along the adaxial normal of the leaf, x
// along the screen's right (so the block is square to the view), a window cut in the leaf for it.
function freeze() {
  if (pendingBlock) { placeBlock(pendingBlock); pendingBlock = null; return; }
  const right = new V3(1, 0, 0).applyQuaternion(cam.q);
  placeBlock({ x: view.T.x + XC, y: -view.T.z, ax: right });
}
// the block goes on the lamina: off the midrib and the margin, sliding inward if needed
function lamPoint(x, y) {
  const hw = BLOCK_W / 2e3 * 1.42;
  const ok = (xx, yy) => xx > 2 && xx < LB - 4 && Math.abs(yy) > midribHalf(xx) + hw + 0.1 && Math.abs(yy) < halfWidth(xx) - hw - 0.3;
  if (ok(x, y)) return [x, y];
  const s = Math.sign(y) || 1;
  for (let d = 0.05; d < 12; d += 0.05) for (const yy of [y + s * d, y - s * d]) if (ok(x, yy)) return [x, yy];
  return null;
}
function placeBlock({ x, y, ax, vein, gland, focus }) {
  const inside = x >= 0 && x <= LB && Math.abs(y) <= halfWidth(x);
  const p = vein || gland ? [x, y] : inside ? lamPoint(x, y) : null;
  let key = null, where = null, O, built = false;
  aimNoted = false; aimed = null; dropFocusJob();
  if (p && Math.hypot(p[0] - x, p[1] - y) > 0.4) note(tr('O bloco de tecido se abre na lâmina, ao lado da nervura central ou da margem.'));
  if (p) [x, y] = p;
  const nA = leafNormal(x, y), nAd = new V3(nA[0], nA[1], nA[2]).normalize();
  const xAx = ax.clone().addScaledVector(nAd, -ax.dot(nAd));
  if (xAx.lengthSq() < 1e-6) xAx.set(1, 0, 0).addScaledVector(nAd, -nAd.x);
  xAx.normalize();
  const zAx = new V3().crossVectors(xAx, nAd).normalize();
  const leafDir = (v) => { const l = Math.hypot(v.x, v.z) || 1; return [v.x / l, -v.z / l]; };
  if (p) {
    where = { x, y, eL: leafDir(xAx), mL: leafDir(zAx), vein, gland, focus };
    const w = tissue.ready && tissue.where;      // already built here: use it
    if (w && w.vein === vein && !w.gland === !gland && Math.hypot(w.x - x, w.y - y) < 1e-4 && Math.hypot(w.eL[0] - where.eL[0], w.eL[1] - where.eL[1]) < 1e-3) built = true;
    O = new V3(...leafWorld(x, y));
    key = 'lamina';
  } else O = view.T.clone();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAx, nAd, zAx));
  clearLabels(tissue);
  const done = () => {
    frozen = { O, n: nAd, m: xAx, q, key, where };
    tissue.setDive(-1);
    selectedCell = null; panelKey = '';
  };
  // the same block with another cell open (from a link)
  const cell = built && tissue.focal && focus !== undefined ? (tissue.cells[focus] ? focus : tissue.firstCell) : -1;
  if (key && !built) blockJob = { steps: blockSteps(where), done };
  else if (cell >= 0 && cell !== tissue.focal.index) blockJob = { steps: tissue.focusSteps(cell), done };
  else done();
}
// The block is built in slices of a few milliseconds, one per frame, so that the zoom never stops for
// it (the zoom waits at the surface until it is ready, see minL); then its buffers go to the GPU.
let blockJob = null;
// Another cell of the block opened in detail, in slices too (the zoom waits before getting to it, see minL)
let focusJob = null;       // { index, steps, promise, done }
function dropFocusJob() { if (focusJob) { const j = focusJob; focusJob = null; j.steps.return(); j.done(); } }
function openCell(i) {
  if (focusJob?.index === i) return focusJob.promise;
  dropFocusJob();
  if (!tissue.focal || tissue.focal.index === i) return Promise.resolve();
  const j = { index: i, steps: tissue.focusSteps(i, (group) => warm(tissue, false, group)) };
  j.promise = new Promise((r) => { j.done = r; });
  focusJob = j;
  return j.promise;
}
function stepFocus(render) {
  const t0 = performance.now(), budget = render ? 9 : Infinity;
  while (performance.now() - t0 < budget) if (focusJob.steps.next().done) { const j = focusJob; focusJob = null; panelKey = ''; invalidate(); j.done(); return; }
}
// The cell the zoom goes into: the one under the cursor when the block has opened. It is chosen once for each gesture
const AIM_L = -3.28, AIM_END = -4;          // from here the cells can be told apart; and from here on the zoom is already inside one
let panned = false, lastIn = 0, aimNoted = false;
const aimedKind = () => (focusJob ? tissue.cells[focusJob.index].kind : tissue.focal?.kind);
function aimCell() {
  if (aimed) return aimed;
  let i = focusJob ? focusJob.index : tissue.focal.index;
  if (!flying && cursor && (view.L > AIM_END || panned)) {
    const r = masterRay(cursor.x, cursor.y), h = tissue.cellAt(new THREE.Ray(b2m(r.origin), r.direction.clone().applyQuaternion(frozen.q.clone().invert())));
    if (h) {
      i = h.index;
      if (!aimNoted && h.away > 22) {
        aimNoted = true;
        note(h.zone === 0 ? tr('A epiderme não tem cloroplastos: o zoom entra na célula do paliçádico mais próxima.') : h.zone === 3 ? tr('Nesta face o zoom entra no estômato mais próximo do cursor.') : tr('O zoom entra na célula aberta mais próxima do cursor.'));
      }
    }
  }
  panned = false;
  aimed = { i, ...cursor };
  openCell(i);
  return aimed;
}
function* blockSteps(where) {
  yield* tissue.buildSteps(where);
  yield* warm(tissue, false);
}
function stepJob(render) {
  if (!view.frame || view.L > FREEZE_OUT) { blockJob = null; return; }
  const t0 = performance.now(), budget = render ? 9 : Infinity;
  while (performance.now() - t0 < budget) if (blockJob.steps.next().done) { const f = blockJob.done; blockJob = null; f(); return; }
}
// Draw the objects of a scene one by one, out of sight (the frame is drawn over them): the shaders
// are compiled and the buffers uploaded before they are needed. both: also for the render targets.
const warmCam = new THREE.PerspectiveCamera();
warmCam.layers.set(5);
let canWarm = false;
function* warm(s, both, root = s.scene) {
  if (!canWarm) return;
  const list = [], seen = new Set();
  if (root !== s.scene) s.scene.traverse((o) => { if (o.isLight) o.layers.enable(5); });
  root.traverse((o) => {
    if (o.isLight) o.layers.enable(5);
    else if (o.geometry && o.material && !(both && seen.has(o.material.uuid + !!o.isInstancedMesh))) { seen.add(o.material.uuid + !!o.isInstancedMesh); list.push(o); }
  });
  for (const o of list) for (const rt of both ? [null, rtA] : [null]) {
    const { visible, frustumCulled } = o;
    o.visible = true; o.frustumCulled = false; o.layers.enable(5);
    renderer.setRenderTarget(rt);
    renderer.render(s.scene, warmCam);
    renderer.setRenderTarget(null);
    o.visible = visible; o.frustumCulled = frustumCulled; o.layers.disable(5);
    invalidate();
    yield;
  }
}
// Compile the shaders of a scene in the background, for the screen and for the render targets. Drawing
// with a shader that is not ready stops the page until it is (~80 ms each).
// (compile() takes the number of clipping planes from whatever was drawn last, so a speck with the same
// planes is drawn first; otherwise it would prepare another variant of the shader)
const speck = new THREE.Mesh(new THREE.PlaneGeometry(1e-6, 1e-6), new THREE.MeshBasicMaterial());
speck.frustumCulled = false; speck.layers.set(5);
const speckScene = new THREE.Scene(); speckScene.add(speck);
function* precompile(s) {
  const seen = new Set(), list = [];
  s.scene.traverse((o) => {
    if (!o.geometry || !o.material) return;
    const k = o.material.uuid + !!o.isInstancedMesh;
    if (!seen.has(k)) { seen.add(k); list.push(o); }
  });
  for (const rt of [null, rtA]) {
    let pending = 0;
    for (const o of list) {
      pending++;
      renderer.setRenderTarget(rt);
      speck.material.clippingPlanes = o.material.clippingPlanes; speck.material.clipIntersection = o.material.clipIntersection;
      renderer.render(speckScene, warmCam);
      invalidate();
      renderer.compileAsync(o, s.camera, s.scene).catch(() => {}).then(() => { pending--; });
      renderer.setRenderTarget(null);
      yield;
    }
    while (pending) yield 'wait';
  }
}
// while the leaf is on screen and at rest: a first block and the shaders of every deeper scene
let warmJob = null;
function* warmUp() {
  // the lamina with its window open is another variant of its (large) shader
  const mat = leaf.blade.material, open = (t) => { mat.transparent = t; mat.needsUpdate = true; };
  let ready = false;
  open(true);
  renderer.compileAsync(leaf.scene, leaf.camera).catch(() => {}).then(() => { ready = true; });
  open(false);
  invalidate();
  yield* tissue.buildSteps({ x: DEFAULT_DIVE[0], y: DEFAULT_DIVE[1], eL: [1, 0], mL: [0, -1] });
  yield* precompile(tissue);
  yield* warm(tissue, true);
  yield* precompile(chl);
  yield* warm(chl, true);
  while (!ready) yield 'wait';
  if (frozen) return;
  open(true);
  renderer.render(leaf.scene, leaf.camera);
  open(false);
  invalidate();
}
function stepWarm() {
  if (frozen || blockJob || view.L < -2.3) { if (!tissue.ready || view.L < -2.3) warmJob = null; return; }
  if (flying || pointers.size || Math.abs(Lgoal - view.L) > 1e-3) return;
  const t0 = performance.now();
  while (performance.now() - t0 < 6) {
    const r = warmJob.next();
    if (r.done) warmJob = null;
    if (r.done || r.value === 'wait') return;
  }
}
function unfreeze() {
  clearLabels(tissue);
  dropFocusJob(); aimed = null;
  tissue.setDive(-1);
  frozen = null;
  leaf.setHole(null);
  panelKey = '';
}
function clearLabels(s) { for (const sp of s.labelsSpec || []) { sp._el?.remove(); sp._el = null; } }

const GUARD_MIN = -4.72;                      // the zoom ends inside the guard cells: their chloroplasts are not the ones of the model
function minL() {
  if (onCut) return CUT_MIN;
  if (under()) return -4.2;
  if (!frozen) return view.frame ? -2.85 : L_MIN;
  if (!frozen.key) return -3.5;
  if (!tissue.focal) return -4.4;
  if (focusJob) return Math.min(-3.75, view.L);        // the cell is being opened
  if (tissue.focal.dive < 0) return GUARD_MIN;
  return L_MIN;
}

// ------------------------------------------------------------------ flights
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
// The fastest a flight may zoom, in decades of scale per second. Every flight used to carry a duration
// written by hand, whatever distance in scale it had to cover, and the guided tour measured out at 0,074
// to 0,808 decades/s across its fourteen zooming legs - an ELEVENFOLD spread. The long dives raced while
// the short hops crawled. This ceiling sits just above the measured median (0,332), so it leaves most
// legs untouched and reins in only the handful that were racing. It can only make a flight LONGER:
// shortening would wreck the legs that are mostly a turn around the leaf, where the little change in
// scale is not what the flight is about.
const ZOOM_RATE = 0.42, STRETCH = 2.5, WHEEL_RATE = 2.4;
function fly({ L: L1 = view.L, target = null, dir = null, duration = 2.5 } = {}) {
  return new Promise((resolve) => {
    anchor = hold = aimed = null; framing = false;
    onCut = false; panelKey = '';
    pendingBlock = pendingDir = debugL = null;
    // ... but never stretch a flight beyond STRETCH times what it asked for. A pull-back such as "see a
    // stoma" from inside a thylakoid crosses ~4,6 decades, and the bare ceiling would turn its 1,8 s into
    // 11 s, which is no longer a flight but a wait. The cap halves that lurch instead of erasing it. No
    // leg of the guided tour reaches this cap: the most stretched one needs 1,9x.
    const dec = Math.abs(L1 - view.L);
    if (dec > 0) duration = Math.min(duration * STRETCH, Math.max(duration, dec / ZOOM_RATE));
    if (REDUCE.matches) duration *= 0.4;
    flying = { t: 0, duration, L0: view.L, L1, resolve, T0: view.T.clone(), target: target ? target.clone() : null, o0: offsetDir(), dir: dir ? dir.clone().normalize() : null };
    // to the other face: round the leaf, not through its plane in one jump
    if (flying.dir && flying.o0.angleTo(flying.dir) > 1.9) {
      const ax = new V3().crossVectors(flying.o0, flying.dir);
      if (ax.lengthSq() < 0.02) ax.set(1, 0, 0).applyQuaternion(cam.q);
      flying.ax = ax.normalize(); flying.ang = flying.o0.angleTo(flying.dir);
    }
  });
}
function stepFlight(dt) {
  const f = flying;
  f.t = Math.min(1, f.t + dt / f.duration);
  const e = ease(f.t);
  view.L = Lgoal = Math.max(f.L0 + (f.L1 - f.L0) * e, Math.min(f.L0, minL()));
  setWant(view.L);                                   // um voo redefine o que se quer ver
  if (f.target) {
    let w = e;
    if (Math.abs(f.L1 - f.L0) > 0.3) { const s0 = 10 ** f.L0, s1 = 10 ** f.L1; w = (10 ** view.L - s0) / (s1 - s0); }
    view.T.lerpVectors(f.T0, f.target, clamp(w, 0, 1));
  }
  if (f.dir) { const o = f.ax && e < 1 ? f.o0.clone().applyAxisAngle(f.ax, f.ang * e) : f.o0.clone().lerp(f.dir, e); if (o.lengthSq() > 1e-6) setOffsetDir(o); }
  if (f.t >= 1) { flying = null; f.resolve(); }
}
function waitFrozen(ms = 20000) {
  return new Promise((res) => { const t0 = performance.now(); const chk = () => (frozen || performance.now() - t0 > ms ? res() : setTimeout(chk, 16)); chk(); });
}
function cancelAuto() {
  tourToken++; framing = false;
  if (flying) { const r = flying.resolve; flying = null; r(); }
  pendingBlock = pendingDir = debugL = null;
  syncTourBtn();
}

// a point of the blade to dive into: the selected one, or the lamina between two veins
let divePoint = null;   // [x, y] in leaf mm
const DEFAULT_DIVE = [37.6, 9.2];
function defaultDive() { return divePoint || DEFAULT_DIVE; }

async function flyToPart(part, at = null, { dur = 3 } = {}) {
  const tok = tourToken;
  if (under()) { await fly({ L: -1.35, duration: 1.4 }); if (tok !== tourToken) return; }
  if (view.L < -1.6) { await fly({ L: -1.45, duration: 1.6 }); if (tok !== tourToken) return; }
  const f = leaf.focusOf(part, at);
  const Lend = clamp(Math.log10(f.radius * 2.0e-3), -1.85, -0.85);
  await fly({ target: f.surface, dir: f.dir, L: Lend, duration: dur });
}
// from the search: go to a part of the leaf and select it, as a click would, so that the panel explains it
function findPart(part, at = null) {
  const m = leaf.meshes.find(k => k.userData.part === part) || leaf.blade;
  leaf.setSelected(m, m === leaf.blade ? { ...(at ? partAt(...at) : {}), part, at } : null);
  if (at) divePoint = at;
  if (stage(lastW) === 'leaf') leafPanel();
  return flyToPart(part, at);
}
async function diveHere() {
  const tok = ++tourToken;
  if (leaf.selPart && leaf.selected === leaf.blade && leaf.selPart.at) divePoint = leaf.selPart.at;
  await levelFlights(3, () => tok === tourToken);
}

// point in the middle of the lamina under the surface point at the centre of the view
function laminaTarget() {
  if (!view.frame || view.L < -2.05) return null;
  const x = view.T.x + XC, y = -view.T.z;
  if (x < 0 || x > LB || Math.abs(y) > halfWidth(x)) return null;
  const th = leafThickness(x, y), n = leafNormal(x, y);
  return new V3(...leafWorld(x, y)).addScaledVector(new V3(n[0], n[1], n[2]), th[0]);   // on the surface
}
// the direction a view from straight above looks from: the leaf normal, or on the chloroplast its own
function topDir() {
  if (frozen?.key && tissue.focal && tissue.diveIndex >= 0 && view.L < BC[0]) return Y.clone().applyQuaternion(chlFrame().q);
  return frozen ? frozen.n.clone() : view.frame ? view.frame.n.clone() : Y.clone();
}

const surfacePoint = (x, y) => { const th = leafThickness(x, y), n = leafNormal(x, y); return new V3(...leafWorld(x, y)).addScaledVector(new V3(n[0], n[1], n[2]), th[0]); };
// down to a place opened for itself: a vein (lying across the screen) or an oil gland
async function spotFlight(s, L, there, ok) {
  if (!there()) {
    if (under()) { await fly({ L: -1.35, duration: 1.4 }); if (!ok()) return; }
    if (view.L < -2.3) { await fly({ L: -2.3, duration: 1.8 }); if (!ok()) return; }
    const f = leaf.focusOf('blade', [s.x, s.y]);
    if (!view.frame || view.T.distanceTo(f.surface) > 3) {
      if (view.L < -1.5) { await fly({ L: -1.45, duration: 1.4 }); if (!ok()) return; }
      await fly({ target: f.surface, dir: f.dir, L: -1.6, duration: 2.6 }); if (!ok()) return;
    }
    const a = s.ax.clone().applyQuaternion(view.frame.q.clone().invert());
    await fly({ target: surfacePoint(s.x, s.y), dir: dirYawPitch(Math.atan2(-a.z, a.x), 1.5).applyQuaternion(view.frame.q), L: -2.55, duration: 2.8 }); if (!ok()) return;
    const down = fly({ L: -2.8, duration: 0.9 });
    pendingBlock = { x: s.x, y: s.y, ax: s.ax.clone(), vein: s.vein, gland: s.gland };
    await down; if (!ok()) return;
    await waitFrozen(); if (!ok() || !there()) return;
  }
  await fly({ target: m2b(tissue.centre), L, duration: 3 });
}
const veinFlight = (ok) => spotFlight({ ...veinSite(), vein: veinSite() }, portrait() ? -3.5 : -3.62, inVein, ok);
// the gland that is selected, or the one nearest to the point of the dive
function goGland() {
  const tok = ++tourToken, p = leaf.selPart?.gland ? [leaf.selPart.gland.x, leaf.selPart.gland.y] : defaultDive(), g = glandSite(...p);
  selectedCell = null;
  if (!g) return Promise.resolve();
  return spotFlight({ x: g.x, y: g.y, ax: new V3(1, 0, 0), gland: g }, portrait() ? -3.5 : -3.72, () => inGland() && tissue.where.gland.x === g.x && tissue.where.gland.y === g.y, () => tok === tourToken);
}
// ---- the lower face
const HOME_UNDER = () => ({ target: HOME.T, L: HOME.L, dir: dirYawPitch(HOME.yaw, -0.95) });
async function goUnder() {
  const tok = ++tourToken;
  if (view.L < -1.5) { await fly({ L: -1.35, duration: 1.8 }); if (tok !== tourToken) return; }
  await fly({ ...HOME_UNDER(), duration: 3 });
}
async function underStoma(L, ok) {
  const at = defaultDive(), s = underSite(...at);
  if (!s) return;
  if (under() && view.L < -2.2) {                    // already below: to the stoma nearest to the view
    const q = underSite(...lowerLeaf(view.T)) || s;
    await fly({ target: lowerPoint(q.x, q.y), dir: view.frame.n, L, duration: 2.4 }); return;
  }
  if (view.L < -1.5) { await fly({ L: -1.35, duration: 1.8 }); if (!ok()) return; }
  const n = leafNormal(s.x, s.y), down = new V3(-n[0], -n[1], -n[2]), p = lowerPoint(s.x, s.y);
  await fly({ target: p, dir: down.clone().add(new V3(0.15, 0, 0.3)), L: -1.6, duration: 3 }); if (!ok() || !under()) return;
  await fly({ target: p, dir: view.frame.n, L: -2.5, duration: 2.6 }); if (!ok()) return;
  await fly({ target: p, dir: view.frame.n, L, duration: 3.4 });
}
function goUnderStoma(L = -4.05) { const tok = ++tourToken; return underStoma(L, () => tok === tourToken); }
function goVein() { const tok = ++tourToken; selectedCell = null; return veinFlight(() => tok === tourToken); }
async function goStoma(L = -4.1) {
  const tok = ++tourToken, ok = () => tok === tourToken;
  await levelFlights(3, ok);
  if (!ok() || !tissue.stoma) return;
  selectedCell = null;
  const i = tissue.nearest(tissue.stoma.x, tissue.stoma.z, 'stoma');
  if (i >= 0) { await openCell(i); if (!ok()) return; }
  await fly({ target: m2b(tissue.stoma.clone().add(new V3(0, 3, 0))), dir: topDir(), L, duration: 2.8 });
}
const goGuard = () => goStoma(-4.55);
// a cell of the spongy tissue: the one in focus already, or the one nearest to the middle of its step
async function goSpongy() {
  const tok = ++tourToken, ok = () => tok === tourToken;
  if (!frozen?.key || inSpot() || view.L < CELL_L) await levelFlights(3, ok);
  if (!ok() || !frozen?.key) return;
  selectedCell = null;
  const i = tissue.focal.kind === 'spongy' ? tissue.focal.index : tissue.nearest(79, 0, 'spongy');
  if (i < 0) return;
  await openCell(i); if (!ok()) return;
  await fly({ target: m2b(tissue.focal.top), L: portrait() ? -4.1 : -4.25, dir: topDir(), duration: 2.8 });
}
// from the face of a cut or from the lower side: the same place of the leaf, in the 3D block, with a cell of that tissue opened
async function openHere(kind, at) {
  const tok = ++tourToken;
  if (onCut) {
    await fly({ L: -2.3, target: surfacePoint(...at), dir: topDir(), duration: 1.8 }); if (tok !== tourToken) return;
    $('clipAxis').value = 'none'; $('clipAxis').onchange();
  }
  divePoint = at;
  await (kind === 'spongy' ? goSpongy() : kind === 'guard' ? goGuard() : kind === 'stoma' ? goStoma() : goLevel(4));
}

async function levelFlights(i, ok) {
  if (i > 0 && under()) { await fly({ L: -1.35, duration: 1.6 }); if (!ok()) return; }
  if (i >= 2 && onCut) { await fly({ L: -2.3, target: surfacePoint(...cutLeaf(view.T)), dir: topDir(), duration: 1.8 }); if (!ok()) return; }   // from the cut, over to the surface
  if (i >= 2 && inSpot()) {                          // the opened vein (or gland) is a place of its own: back up, and over to the lamina
    await fly({ L: -2.3, duration: 1.8 }); if (!ok()) return;
    await fly({ target: surfacePoint(...defaultDive()), duration: 1.6 }); if (!ok()) return;
  }
  if (i === 0) { await fly({ L: HOME.L, target: HOME.T, dir: dirYawPitch(HOME.yaw, HOME.pitch), duration: 2.8 }); return; }
  if (i === 1) { await flyToPart('blade', defaultDive(), { dur: 3 }); return; }
  if (!frozen) {
    if (!view.frame || view.L > -1.6) {
      const d = defaultDive();
      const f = leaf.focusOf('blade', d);
      if (view.L < -1.5) { await fly({ L: -1.45, duration: 1.4 }); if (!ok()) return; }
      await fly({ target: f.surface, dir: f.dir, L: -1.6, duration: 2.6 }); if (!ok()) return;
    }
    const lt = laminaTarget();
    if (i === 2) { await fly({ L: LEVELS[2].L, target: lt, dir: topDir(), duration: 2.6 }); return; }
    await fly({ L: -2.8, target: lt, dir: topDir(), duration: 3 }); if (!ok()) return;
    await waitFrozen(); if (!ok()) return;
  }
  if (i === 2) { tissue.setDive(-1); await fly({ L: LEVELS[2].L, duration: 2.2 }); return; }
  if (!frozen) return;
  if (i === 3 || !frozen.key) { tissue.setDive(-1); await fly({ L: Math.max(levelL(3), minL()), target: frozen.key ? m2b(new V3(0, tissue.TOP, 0)) : null, dir: topDir(), duration: 2.4 }); return; }
  if (focusJob) { await focusJob.promise; if (!ok()) return; }
  // the levels go through a cell with the chloroplast of the model: the palisade one, or for the chloroplast also the spongy one that is open
  if (i === 4 ? tissue.focal.kind !== 'palisade' : tissue.focal.dive < 0) {
    tissue.setDive(-1);
    if (view.L < CELL_L) { await fly({ L: -3.6, target: m2b(new V3(0, tissue.cutY[1], 0)), dir: topDir(), duration: 1.8 }); if (!ok()) return; }
    await openCell(tissue.firstCell); if (!ok()) return;
  }
  const fTop = tissue.focal.top.clone();   // the open top of the cell in focus
  if (i === 4) { tissue.setDive(-1); await fly({ target: m2b(fTop), L: levelL(4), dir: topDir(), duration: 2.6 }); return; }
  if (levelIndex(view.L) < 4) { await fly({ target: m2b(fTop), L: levelL(4), dir: topDir(), duration: 2.2 }); if (!ok()) return; }
  const ci = tissue.diveIndex >= 0 ? tissue.diveIndex : tissue.topChloroplast();
  tissue.setDive(ci);
  await fly({ target: m2b(tissue.chlWorld(ci)), L: levelL(5), dir: Y.clone().applyQuaternion(chlFrame().q), duration: 3.2 });
  if (!ok() || i === 5) return;
  await fly({ L: -6.3, target: c2b(new V3(0, 0, 0)), duration: 2.2 }); if (!ok()) return;
  // the thylakoid patch, from straight above the chloroplast (its thin axis)
  await fly({ L: levelL(6), target: c2b(PATCH), dir: Y.clone().applyQuaternion(chlFrame().q), duration: 3.4 });
  if (ok()) framing = true;
}
// go to a level of the tissue and show what a kind of cell or organelle is
async function goCell(i, type) {
  const p = goLevel(i), tok = tourToken;
  await p;
  if (tok !== tourToken || !frozen?.key) return;
  selectedCell = { type }; panelKey = ''; tissuePanel();
}
function goLevel(i) {
  const tok = ++tourToken;
  if (i === 0) {                                      // the whole leaf: the part that was found or clicked is let go, and the panel follows at once
    leaf.setSelected(null);
    if (stage(lastW) === 'leaf') leafPanel();
  }
  return levelFlights(i, () => tok === tourToken);
}

// On the thylakoid the last steps of the cycle (PSI, NADPH, ATP synthase, RuBisCO) happen beside the patch the view goes down to,
// off the screen or under the panel. While the view stays where the flight left it, it draws back for them and comes in again for the next cycle.
let framing = false;                   // false again as soon as the user moves the view
const FAR_FROM = 5.2;                  // seconds of the cycle: just before plastocyanin leaves for PSI
function cycleL() {
  const { x0, x1 } = freeArea(), W = window.innerWidth, H = window.innerHeight, X = new V3(1, 0, 0).applyQuaternion(cam.q), U = new V3(0, 1, 0).applyQuaternion(cam.q), o = c2b(PATCH);
  let h = viewH(levelL(6));
  for (const p of [chl.cpx.B.qo, chl.cpx.F.pos, chl.cpx.D.headPos, chl.cpx.R.pos, chl.cpx.C.mesh.position]) {
    const v = c2b(p).sub(o), x = v.dot(X), y = v.dot(U);
    h = Math.max(h, Math.abs(y) * H / (H / 2 - 95), Math.abs(x) * H / Math.max(60, (x > 0 ? x1 - W / 2 : W / 2 - x0) - 45));   // 95 px: the bars above and below
  }
  return Math.min(-6.15, Math.log10(h * 1e-3));
}
function frameCycle(dt) {
  if (!framing || flying || !chl || chl.tau < 0 || !(frozen?.key && tissue.focal && tissue.diveIndex >= 0)) return;
  const goal = chl.tau >= FAR_FROM ? cycleL() : levelL(6), step = 0.28 * dt;
  setWant(Lwant + clamp(goal - Lwant, -step, step));
}

let tourActive = -1, tourBtnOn = false;
function syncTourBtn() {
  const on = tourActive === tourToken;
  if (on === tourBtnOn) return;
  tourBtnOn = on;
  const b = $('tourBtn');
  b.textContent = on ? tr('■ Parar viagem') : tr('▶ Viagem guiada');
  b.title = on ? tr('Parar a viagem guiada (Esc)') : '';
  b.setAttribute('aria-pressed', on);
}
async function tour() {
  const tok = ++tourToken;
  tourActive = tok;
  syncTourBtn();
  try { await tourSteps(tok); } finally { if (tourActive === tok) tourActive = -1; syncTourBtn(); }
}
async function tourSteps(tok) {
  const ok = () => tok === tourToken;
  leaf.vis.twig = true; leaf.setSelected(null); divePoint = null; syncControls(); leaf.setMode('natural');
  setPlaying(false); setHour(HOUR0);
  await fly({ target: homeT(0.4, HOME.L + 0.1), L: HOME.L + 0.1, dir: dirYawPitch(0.4, 0.9), duration: 2.5 }); if (!ok()) return;
  await fly({ target: homeT(-0.9, HOME.L + 0.1), dir: dirYawPitch(-0.9, 0.55), duration: 4 }); if (!ok()) return;
  // against the light: the pellucid dots
  setColor('backlit');
  await fly({ dir: dirYawPitch(-0.4, -0.75), L: -1.0, duration: 3.5 }); if (!ok()) return;
  await new Promise(r => setTimeout(r, REDUCE.matches ? 300 : 1200)); if (!ok()) return;
  setColor('natural');
  await levelFlights(1, ok); if (!ok()) return;
  await veinFlight(ok); if (!ok()) return;             // what comes in and what goes out
  await fly({ duration: 5 }); if (!ok()) return;
  await levelFlights(3, ok); if (!ok()) return;
  await fly({ duration: 3 }); if (!ok()) return;      // the tissues, terrace by terrace
  await levelFlights(4, ok); if (!ok()) return;
  await fly({ duration: 4 }); if (!ok()) return;      // the inside of the cell
  await levelFlights(5, ok); if (!ok()) return;
  await levelFlights(6, ok); if (!ok()) return;
  chl.fire();
  while (ok() && chl.tau >= 0) await new Promise(r => setTimeout(r, 50));   // the whole cycle, looking straight down
}

// ------------------------------------------------------------------ input
const pointers = new Map();
let dragMoved = 0, lastHover = 0;
const ray = new THREE.Raycaster();
function setRay(s, x, y) { ray.setFromCamera(new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1), s.camera); return ray; }
function masterRay(x, y) {
  const a = window.innerWidth / window.innerHeight;
  const nx = (x / window.innerWidth) * 2 - 1, ny = -(y / window.innerHeight) * 2 + 1;
  return new THREE.Ray(cam.P.clone(), new V3(nx * TAN * a, ny * TAN, -1).normalize().applyQuaternion(cam.q));
}
const anchorMode = () => (frozen && (tissue.diveIndex >= 0 || (frozen.key && view.L < -3.3)) ? 'dive' : frozen ? 'view' : 'mesh');
function anchorFor(x, y) {
  const mode = anchorMode();
  if (mode === 'dive') return null;
  if (mode === 'view') {   // under the surface: the plane through the point in focus, facing the view
    const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(offsetDir(), view.T);
    return masterRay(x, y).intersectPlane(pl, new V3());
  }
  if (leaf.clipOn) {
    const r = masterRay(x, y), p = pickCut(r, 22 * viewH() / window.innerHeight);
    // Min(view.L, Lgoal), and not view.L alone: once inside the cut, the mode has to survive on depth
    // even when the cursor stops hitting the face, and the depth that counts is the one ASKED FOR, not
    // the one the animation has reached. view.L trails Lgoal, and a burst of wheel notches lands in a
    // single frame, so view.L has not moved at all yet when the next hover arrives. Reading view.L alone
    // made this a RACE: the cut mode survived only because the animation usually got past -2,2 first.
    // Lose that race - a slower zoom, a heavy frame, a hurried wheel - and the mode dropped, the floor
    // jumped from CUT_MIN to -2,85, and the view was trapped there for good, which is exactly the
    // sticking that was reported in the cross-sections. The user has already committed to the depth;
    // the view is merely still on its way.
    if (p || (onCut && askedL() < -2.2)) { setOnCut(true); return p || r.intersectPlane(leaf.clipPlane, new V3()); }
    setOnCut(false);
  }
  setRay(leaf, x, y);
  const h = leaf.pick(ray);
  return h ? h.point.clone() : null;
}
let wheelAnchor = null;
function zoomBy(dl, x, y, given) {
  cancelAuto();
  zoomAnchor(dl, x, y, given);        // first: it tells how deep the zoom goes there
  hold = anchor && { p: anchor, x, y, left: 1 };
  if (dl < 0) {
    const now = performance.now();
    // a new gesture somewhere else goes to the cell there
    if (aimed && now - lastIn > 400 && view.L > AIM_END && Math.hypot(x - (aimed.x ?? 1e9), y - aimed.y) > 12) aimed = null;
    lastIn = now; cursor = { x, y };
    if (frozen?.key && tissue.focal?.dive < 0 && !focusJob && Lwant < GUARD_MIN - 0.3 && !guardNoted) { guardNoted = true; note(tr('O zoom termina aqui: o modelo do cloroplasto é o de uma célula do mesofilo. Para chegar a ele, entre numa célula do paliçádico ou do lacunoso.'), 8000); }
  }
  setWant(Lwant + dl); Lgoal = allowed();           // o pedido guarda tudo; o piso entra so no derivado
}
// The zoom alone keeps the anchor under the cursor, but the view also turns while it comes in (to look at the blade from
// above), and that takes the anchor away. After each frame the view slides, parallel to the screen, to bring it back.
function holdAnchor(dt) {
  if (!hold) return;
  hold.left = anchor ? 1 : hold.left - Math.min(dt, 0.05);        // a second more after the zoom arrives, for the turn to end (not by the clock: a slow frame would drop it)
  if (flying || frozen || onCut || hold.left < 0) { hold = null; return; }
  const o = offsetDir(), r = masterRay(hold.x, hold.y), k = r.direction.dot(o);
  if (k > -0.05) return;
  const d = hold.p.clone().sub(r.at(cam.P.clone().sub(hold.p).dot(o) / -k, new V3()));
  view.T.add(d); cam.P.add(d);
}
let guardNoted = false;
function zoomAnchor(dl, x, y, given) {
  // going out, the same anchor only over the leaf: in the block the way out is the way in, and with the cut on the pick would leave its face
  if (dl === 0 || (dl > 0 && (frozen || leaf.clipOn || view.L > HOME.L - 0.35))) { anchor = null; return; }
  if (given !== undefined) { anchor = given; return; }
  const now = performance.now(), mode = anchorMode(), w = wheelAnchor;
  if (w && now - w.t < 400 && Math.abs(w.x - x) <= 2 && Math.abs(w.y - y) <= 2 && w.mode === mode) { w.t = now; anchor = w.p; return; }
  anchor = anchorFor(x, y);
  wheelAnchor = { x, y, t: now, mode, p: anchor };
}
function panBy(dx, dy) {
  const upp = viewH() / window.innerHeight;
  const right = new V3(1, 0, 0).applyQuaternion(cam.q), up = new V3(0, 1, 0).applyQuaternion(cam.q);
  view.T.addScaledVector(right, -dx * upp).addScaledVector(up, dy * upp);
  if (frozen && tissue.diveIndex >= 0) tissue.setDive(-1);
  else if (frozen?.key) { panned = true; aimed = null; }
}
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const k = e.deltaMode === 1 ? 0.05 : e.deltaMode === 2 ? 1 : 0.0012;
  zoomBy(e.deltaY * k, e.clientX, e.clientY);
}, { passive: false });
let pinch = null;
const twoFingers = () => { const [a, b] = [...pointers.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; };
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, button: e.button, shift: e.shiftKey });
  dragMoved = 0; wheelAnchor = null;
  if (pointers.size === 2) { pinch = twoFingers(); pinch.anchor = undefined; }
});
canvas.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) { hover(e.clientX, e.clientY); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  dragMoved += Math.abs(dx) + Math.abs(dy);
  if (dragMoved > (e.pointerType === 'touch' ? 11 : 3)) cancelAuto();
  if (pointers.size === 2 && pinch) {
    const now = twoFingers();
    panBy(now.mx - pinch.mx, now.my - pinch.my);
    if (now.d > 0 && pinch.d > 0 && now.d !== pinch.d) {
      const dl = -Math.log10(now.d / pinch.d);
      if (dl < 0 && pinch.anchor === undefined) pinch.anchor = anchorFor(now.mx, now.my);
      zoomBy(dl, now.mx, now.my, dl < 0 ? pinch.anchor : undefined);
    }
    Object.assign(pinch, now);
    return;
  }
  if (p.button === 2 || p.button === 1 || p.shift) { panBy(dx, dy); anchor = hold = null; }
  else { hold = null; view.yaw -= dx * 0.006; view.pitch = clamp(view.pitch + dy * 0.006, -1.5, 1.5); }
});
const endPointer = (e) => {
  const p = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch = null;
  touched = e.pointerType === 'touch';
  // a finger is never as still as a mouse
  if (p && dragMoved < (touched ? 12 : 4) && pointers.size === 0 && e.type === 'pointerup' && p.button === 0 && !(touched && doubleTap(e))) click(e.clientX, e.clientY);
};
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
// a double tap zooms in like a double click (which not every phone reports)
let tap = { t: -1e9, x: 0, y: 0 }, touched = false;
function doubleTap({ clientX: x, clientY: y, timeStamp: now }) {   // when the finger touched, not when a slow phone got to it
  const again = now - tap.t < 330 && Math.hypot(x - tap.x, y - tap.y) < 32;
  tap = { t: again ? -1e9 : now, x, y };
  if (again) zoomBy(-0.6, x, y);
  return again;
}
canvas.addEventListener('dblclick', (e) => { if (!touched) zoomBy(-0.6, e.clientX, e.clientY); });
canvas.addEventListener('pointerleave', () => { tooltip.hidden = true; leaf.setHover(null); });

function pickLeaf(x, y) {
  setRay(leaf, x, y);
  const h = leaf.pick(ray);
  if (h?.leaf) h.part = { ...(h.part || { part: 'lamina' }), at: h.leaf };
  return h;
}
function click(x, y) {
  const s = stage(lastW);
  if (s === 'leaf') {
    const h = pickLeaf(x, y);
    leaf.setSelected(h ? h.object : null, h?.part || null);
    if (h?.leaf) divePoint = h.leaf;
    leafPanel();
  } else if (s === 'tissue') {
    setRay(tissue, x, y);
    selectedCell = tissue.pickCell(ray);
    panelKey = '';
    tissuePanel();
  }
}
function partName(h) {
  if (!h) return '';
  const k = h.object === leaf.blade ? (h.part?.part || 'blade') : h.object.userData.part;
  return (PARTS[k] || PARTS.blade).title;
}
function hover(x, y) {
  const now = performance.now();
  if (now - lastHover < 60) return;
  lastHover = now;
  if (stage(lastW) !== 'leaf' || flying) { tooltip.hidden = true; leaf.setHover(null); return; }
  const h = pickLeaf(x, y);
  leaf.setHover(h ? h.object : null);
  if (h) {
    tooltip.textContent = partName(h);
    tooltip.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
    tooltip.hidden = false;
  } else tooltip.hidden = true;
}
window.addEventListener('keydown', (e) => {
  const tag = e.target.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.target.isContentEditable) return;
  if (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
  const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  if (e.key === 'Escape' && anyPopupOpen()) closePopups();
  else if (e.key === 'Escape') { if (flying || tourActive === tourToken) cancelAuto(); else return; }
  else if (e.key === '+' || e.key === '=') zoomBy(-0.25, cx, cy);
  else if (e.key === '-') zoomBy(0.25, cx, cy);
  else if (e.key === 'ArrowLeft') view.yaw += 0.1;
  else if (e.key === 'ArrowRight') view.yaw -= 0.1;
  else if (e.key === 'ArrowUp') view.pitch = Math.min(1.5, view.pitch + 0.1);
  else if (e.key === 'ArrowDown') view.pitch = Math.max(-1.5, view.pitch - 0.1);
  else if (e.key === ' ' && lastW > 0.5) fireCycle();
  else return;
  e.preventDefault();
});

// ------------------------------------------------------------------ controls
function setColor(mode) {
  leaf.setMode(mode);
  document.querySelectorAll('[name=color]').forEach(r => { r.checked = r.value === mode; });
}
function syncControls() { $('twig').checked = leaf.vis.twig; }
document.querySelectorAll('[name=color]').forEach(r => r.onchange = () => leaf.setMode(r.value));
$('twig').onchange = (e) => { leaf.vis.twig = e.target.checked; leaf.applyMaterials(); };
const clipUpdate = () => { leaf.setClip($('clipAxis').value, +$('clipPos').value); if (!leaf.clipOn) setOnCut(false); };
$('clipAxis').onchange = () => { $('clipPos').disabled = $('clipAxis').value === 'none'; setOnCut(false); clipUpdate(); followCut(); };
$('clipPos').oninput = () => { const rel = onCut ? cutDepth() : 0; clipUpdate(); followCut(rel); };
$('tourBtn').onclick = () => { if (tourActive === tourToken) cancelAuto(); else tour(); };

// ------------------------------------------------------------------ hour of the day
var hour = HOUR0, day = dayAt(HOUR0), playing = false;      // (var: the panels above read them)
function setHour(h) {
  const before = day.phase + day.night;
  hour = ((h % 24) + 24) % 24; day = dayAt(hour);
  if (SICK.value) day.starch = sickStarch(day.starch);
  STARCH.value = starchSize(day.starch);
  leaf.setDay(day); tissue.setDay(day); chl?.setDay(day, STARCH.value);
  const c = tint(day), el = $('tint');
  el.hidden = c.every(v => v > 253);
  el.style.backgroundColor = `rgb(${c})`;
  const p = PHASES[day.phase], pct = (v) => Math.round(v * 100) + '%';
  $('dayHour').value = hour;
  $('dayHour').setAttribute('aria-valuetext', `${hhmm(hour)}, ${p.name}`);
  $('dayText').innerHTML = tr`<b>${hhmm(hour)} · ${p.name}</b><span>Estômatos ${pct(day.open)} abertos · amido ${SICK.value ? tr('~3× o normal') : pct(day.starch)}</span>`;
  $('dayBtn').textContent = `${p.icon} ${hhmm(hour)}`;
  if (day.phase + day.night !== before && window.appReady) {
    announce('msg', tr('Agora é ') + p.name);
    if (!/^(leaf|section|surface$)/.test(panelKey)) { const at = panelBox.scrollTop; panelKey = ''; refreshPanel(lastW); panelBox.scrollTop = at; }
  }
  invalidate();
}
// a leaf with greening, at every level
function setSick(on) {
  SICK.value = on ? 1 : 0;
  $('hlb').checked = on;
  tissue.setSick();
  setHour(hour);                                     // the starch follows
  if (!window.appReady) return;
  announce('msg', on ? tr('Folha com greening (HLB)') : tr('Folha sadia'));
  const at = panelBox.scrollTop; panelKey = ''; refreshPanel(lastW); panelBox.scrollTop = at;
}
$('hlb').onchange = (e) => setSick(e.target.checked);
function setPlaying(on) {
  playing = on;
  const b = $('dayPlay');
  b.textContent = on ? '❚❚' : '▶';
  b.setAttribute('aria-label', on ? tr('Parar o relógio') : tr('Deixar o dia passar'));
  b.setAttribute('aria-pressed', on);
}
$('dayPlay').onclick = () => setPlaying(!playing);
$('dayHour').oninput = (e) => { setPlaying(false); setHour(Math.min(23.99, +e.target.value)); };
// the cycle needs light: asked for by night, the sun rises first
function fireCycle() { if (day.night) { setPlaying(false); setHour(9); } chl.fire(); followCycle = true; }
async function goHour(h, go) { setPlaying(false); setHour(h); await go?.(); }
setHour(HOUR0);

// ------------------------------------------------------------------ view link
// "Copiar link" puts the view in the URL fragment: the point in focus (mm), the zoom, the orbit
// angles, the normal of the local frame, the tissue block, the selection and the controls. Below
// the surface it goes down the way a zoom would; the models use fixed seeds, so the same cells and
// the same chloroplast come back.
const fx = (v, d) => +v.toFixed(d);
function viewLink() {
  const parts = ['T=' + view.T.toArray().map(v => fx(v, 5)).join(','), 'L=' + fx(view.L, 3), 'o=' + fx(view.yaw, 4) + ',' + fx(view.pitch, 4)];
  if (view.frame) parts.push('n=' + view.frame.n.toArray().map(v => fx(v, 5)).join(','));
  if (frozen?.where) {
    const w = frozen.where;
    parts.push('b=' + [fx(w.x, 5), fx(w.y, 5), ...frozen.m.toArray().map(v => fx(v, 6))].join(','));
    if (tissue.vein) parts.push('v=1');
    if (tissue.gland) parts.push('g=1');
    if (tissue.focal && tissue.focal.index !== tissue.firstCell) parts.push('f=' + tissue.focal.index);
    if (tissue.diveIndex >= 0) parts.push('c=' + tissue.diveIndex);
  }
  if (leaf.selected) parts.push('sel=' + (leaf.selected === leaf.blade ? 'blade' : leaf.selected.userData.part) + (divePoint ? ',' + divePoint.map(v => fx(v, 3)).join(',') : ''));
  if (leaf.colorMode !== 'natural') parts.push('cor=' + leaf.colorMode);
  if (!leaf.vis.twig) parts.push('ramo=0');
  if (SICK.value) parts.push('hlb=1');
  if (Math.abs(hour - HOUR0) > 0.04) parts.push('h=' + fx(hour, 2));
  if ($('clipAxis').value !== 'none') parts.push('corte=' + $('clipAxis').value + ',' + fx(+$('clipPos').value, 3));
  const u = new URL(location.href);
  if (LANG === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
  u.hash = parts.join('&');
  return u.href;
}
let pendingChl = -1;
function applyViewLink(hash) {
  if (!section) return false;
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  const nums = (k, n) => { const a = (p.get(k) ?? '').split(',').map(Number); return a.length === n && a.every(Number.isFinite) ? a : null; };
  const T = nums('T', 3), o = nums('o', 2), n = nums('n', 3), L = Number(p.get('L'));
  if (!T || !o || !p.has('L') || !Number.isFinite(L)) return false;
  cancelAuto();
  if (frozen) unfreeze();
  onCut = false;
  blockJob = null;
  debugL = pendingDir = pendingBlock = null; pendingChl = -1;
  anchor = null;
  const b = nums('b', 5);
  if (b && L < FREEZE_IN) {
    const f = p.has('f') ? Number(p.get('f')) : -1;
    pendingBlock = { x: b[0], y: b[1], ax: new V3(b[2], b[3], b[4]).normalize(), focus: Number.isInteger(f) ? f : -1 };
    if (p.get('v') === '1') pendingBlock = { x: veinSite().x, y: veinSite().y, ax: veinSite().ax.clone(), vein: veinSite() };
    const g = p.get('g') === '1' && glandSite(b[0], b[1]);
    if (g) pendingBlock = { x: g.x, y: g.y, ax: new V3(b[2], b[3], b[4]).normalize(), gland: g };
    const c = Number(p.get('c'));
    if (Number.isInteger(c) && c >= 0) pendingChl = c;
  }
  const h = Number(p.get('h') ?? HOUR0);
  setPlaying(false); setHour(Number.isFinite(h) ? clamp(h, 0, 23.99) : HOUR0);
  setSick(p.get('hlb') === '1');
  const cor = p.get('cor');
  setColor(['backlit', 'veins'].includes(cor) ? cor : 'natural');
  leaf.vis.twig = p.get('ramo') !== '0';
  const [axis, pos] = (p.get('corte') ?? 'none').split(',');
  const axisOk = ['tra', 'lon'].includes(axis);
  $('clipAxis').value = axisOk ? axis : 'none';
  $('clipPos').disabled = !axisOk;
  $('clipPos').value = axisOk && Number.isFinite(+pos) ? clamp(+pos, -1, 1) : 0;
  syncControls(); clipUpdate();
  const sel = (p.get('sel') ?? '').split(',');
  const m = sel[0] === 'blade' ? leaf.blade : leaf.meshes.find(mm => mm.userData.part === sel[0]) || null;
  divePoint = sel.length === 3 && sel.slice(1).every(v => Number.isFinite(+v)) ? [+sel[1], +sel[2]] : null;
  leaf.setSelected(m, m === leaf.blade && divePoint ? { ...partAt(...divePoint), at: divePoint } : null);
  panelKey = '';
  const Lt = clamp(L, L_MIN, L_MAX);
  view.T.fromArray(T);
  view.yaw = o[0];
  view.pitch = clamp(o[1], -1.5, 1.5);
  if (n && Lt < LOCAL_OUT && new V3().fromArray(n).lengthSq() > 0.5) {
    const nv = new V3().fromArray(n).normalize();
    view.frame = { q: new THREE.Quaternion().setFromUnitVectors(Y, nv), n: nv, under: nv.y < 0 };
    onCut = axisOk && !b && nv.y > 0 && offsetDir().dot(cutFacing()) > 0.2 && Math.abs(leaf.clipPlane.distanceToPoint(view.T)) < 0.15 * viewH(Math.max(Lt, -2.4));
    const L0 = Math.max(Lt, -1.7);
    view.L = Lgoal = prevL = L0; setWant(L0);
    if (Lt < L0) { debugL = Lt; pendingDir = [view.yaw, view.pitch]; }
  } else { view.frame = null; view.L = Lgoal = prevL = Lt; setWant(Lt); }
  computeCamera(0);
  invalidate();
  return true;
}
let linkMsgTimer = 0;
function linkFeedback(text) { const b = $('linkBtn'); b.textContent = text; clearTimeout(linkMsgTimer); linkMsgTimer = setTimeout(() => { b.textContent = tr('Copiar link'); }, 2200); }
$('linkBtn').onclick = async () => {
  const url = viewLink();
  try { await navigator.clipboard.writeText(url); linkFeedback(tr('Link copiado ✓')); announce('msg', tr('Link desta vista copiado')); }
  catch { history.replaceState(null, '', url); linkFeedback(tr('Copie da barra de endereço')); announce('msg', tr('Não foi possível copiar: o link está na barra de endereço')); }
};
window.addEventListener('hashchange', () => applyViewLink(location.hash));
// the other language: the same view, loaded again
$('langBtn').onclick = () => {
  const u = new URL(viewLink());
  u.searchParams.set('lang', LANG === 'en' ? 'pt' : 'en');
  location.href = u.href;
};
$('homeBtn').onclick = () => goLevel(0);

// ------------------------------------------------------------------ labels
const leafLabels = [];
function buildLeafLabels() {
  const c = leaf.petiole;
  // off: [x, y] in pixels, beside a small part that the label would cover, with a thin line to it
  const L = (text, p, minL = -1.5, maxL = -0.6, others = [], off = null) => leafLabels.push({ text, pos: p, minL, maxL, places: [p, ...others], off });
  // other places of the same part, for when a cut takes the first one away
  const at = (list, up) => list.map(([x, y]) => new V3(...leafWorld(x, y)).add(new V3(0, up, 0)));
  L('Lâmina foliar', new V3(...leafWorld(52, 13)).add(new V3(0, 1.5, 0)), -1.5, -0.6, at([[30, 12], [52, -13], [30, -12], [16, 8], [16, -8], [45, 18], [45, -18]], 1.5));
  L('Nervura central', new V3(...leafWorld(60, 0)).add(new V3(0, 1.2, 0)), -1.5, -0.6, at([[44, 0], [30, 0], [18, 0], [8, 0]], 1.2));
  L('Margem', new V3(...leafWorld(70, -halfWidth(70))).add(new V3(0, 1, 0)), -1.4, -0.6,
    at([70, 52, 36, 22, 10].flatMap((x) => [[x, -halfWidth(x)], [x, halfWidth(x)]]), 1));
  L('Pecíolo alado', c.getPointAt(0.5).add(new V3(0, 0.5, 0)), -1.6, -0.6, [], [-18, 62]);
  L('Articulação', c.getPointAt(0).add(new V3(0, 1.6, 0)), -1.7, -1.0);
  const th = leaf.meshes.find(m => m.userData.part === 'thorn');
  L('Espinho', new V3(0.45, 5, 0).applyQuaternion(th.quaternion).add(th.position), -1.5, -0.6, [], [46, -44]);
  L('Ramo', leaf.meshes.find(m => m.userData.part === 'twig').geometry.parameters.path.getPointAt(0.93).add(new V3(0, 0.8, 0)), -1.3, -0.6, [], [-62, 6]);   // the end that the list of levels does not cover
  L('Glândulas de óleo (pontos)', new V3(...leafWorld(30, 9)).add(new V3(0, 0.6, 0)), -2.1, -1.5);
  L('Nervura secundária', new V3(...leafWorld(44, 6)).add(new V3(0, 0.6, 0)), -2.1, -1.5);
}
function drawLabels(microA, w) {
  const lists = [[leaf, leafLabels, view.L > -2.2 ? 1 : 0], [tissue, tissue.labelsSpec || [], frozen && frozen.key ? microA * (1 - w) : 0], [chl, chl?.labelsSpec || [], w]];
  const v = new V3();
  const W = window.innerWidth, H = window.innerHeight, boxes = [];
  for (const [s, specs, wt] of lists) {
    if (!s) continue;
    for (const sp of specs) {
      const visTwig = !(leaf.vis.twig === false && (sp.text === 'Espinho' || sp.text === 'Ramo'));
      const cut = s === leaf ? leaf.activePlane() : null, pos = cut ? sp.places.find((p) => cut.distanceToPoint(p) > 1.5) : sp.pos;
      const cutOff = !pos;                               // the whole part was cut away
      const on = wt > 0.05 && (!sp.sick || SICK.value) && view.L >= sp.minL && view.L <= sp.maxL && visTwig && !cutOff;
      if (!on) { if (sp._el) sp._el.style.opacity = 0; continue; }
      if (!sp._el) { sp._el = document.createElement('div'); sp._el.className = sp.cls || 'lbl'; sp._t = ''; labelsEl.appendChild(sp._el); }
      const text = tr((tissue.night && sp.night) || sp.text);
      if (sp._t !== text) { sp._el.textContent = sp._t = text; sp._w = 0; if (sp.off) { sp._line = document.createElement('i'); sp._el.appendChild(sp._line); } }
      v.copy(pos).project(s.camera);
      if (v.z > 1 || v.z < -1) { sp._el.style.opacity = 0; continue; }
      const edge = Math.min(1, (sp.maxL - view.L) / 0.25, (view.L - sp.minL) / 0.25);
      sp._el.style.opacity = Math.max(0, Math.min(wt, edge)).toFixed(2);
      let x = ((v.x + 1) / 2) * W;
      const px = x, py = ((1 - v.y) / 2) * H;
      if (sp.off) x += sp.off[0];
      const y = py + (sp.off ? sp.off[1] : 0), lw = sp._w ||= sp._el.offsetWidth + 6, left = sp.cls === 'lbl layer' ? 1 : 0.5;
      // it stays whole between the side panels (or the edges of a small screen), and goes with its place
      const xa = COMPACT.matches || y > 415 ? 4 : 254, xb = COMPACT.matches ? W - 4 : W - 396;
      if (x < xa || x > xb) { sp._el.style.opacity = 0; continue; }
      x = Math.max(xa + lw * left, Math.min(xb - lw * (1 - left), x));
      // a label on top of another one moves up or down (and keeps the place it took while it is free)
      const x0 = x - lw * left;
      const free = (dy) => boxes.every(b => Math.abs(b.y - y - dy) >= 25 || b.x0 > x0 + lw || b.x1 < x0);
      const dy = [sp._dy || 0, 0, 25, -25, 50, -50, 75, -75].find(free) ?? 0;
      sp._dy = dy; boxes.push({ x0, x1: x0 + lw, y: y + dy });
      sp._el.style.transform = `translate(${x}px, ${y + dy}px)`;
      if (sp.off) {                                      // from the edge of the label to the part
        const hy = sp._h ||= sp._el.offsetHeight / 2, s = Math.sign(py - y - dy) || 1, ex = px - x, ey = py - y - dy - s * hy;
        sp._line.style.cssText = `top:calc(50% + ${s * hy}px);width:${Math.max(0, s * ey > 0 ? Math.hypot(ex, ey) : 0).toFixed(1)}px;rotate:${Math.atan2(ey, ex).toFixed(3)}rad`;
      }
    }
  }
}

// ------------------------------------------------------------------ HUD
// a sentence over the scale bar, for a few seconds
const HINT_OFF = $('hint').textContent;
let noteText = '', noteUntil = 0;
function note(text, ms = 5000) { noteText = text; noteUntil = performance.now() + ms; announce('msg', text); }
let lastLevel = -1;
const faceUnder = () => under() || (!view.frame && view.pitch < -0.1);
$('faceBtn').onclick = () => { setOpen('ctl', false); if (faceUnder()) goLevel(0); else goUnder(); };
function drawHud() {
  const viewHm = Math.pow(10, view.L), pxPerM = window.innerHeight / viewHm, target = 120 / pxPerM;
  const p = Math.pow(10, Math.floor(Math.log10(target)));
  const nice = [1, 2, 5, 10].map(k => k * p).reduce((a, b) => Math.abs(b - target) < Math.abs(a - target) ? b : a);
  $('barLine').style.width = (nice * pxPerM).toFixed(1) + 'px';
  $('barText').textContent = fmtLen(nice);
  $('fov').textContent = tr('Campo de visão: ') + fmtLen(viewHm);
  const place = onCut && view.L < -2.2 ? ($('clipAxis').value === 'lon' ? tr('Corte longitudinal — tecidos') : tr('Corte transversal — tecidos')) : inVein() && view.L < -2.95 ? tr('Nervura aberta — xilema e floema') : inGland() && view.L < -2.95 ? tr('Glândula de óleo, aberta') : inGuard() ? tr('Células-guarda') : atStoma() ? tr('Estômato') : inSpongy() && levelIndex(view.L) === 4 ? tr('Célula do lacunoso') : under() && view.L < -2.2 ? (view.L < -3.4 ? tr('Estômato, visto de fora') : tr('Face de baixo — epiderme')) : '', li = under() && view.L < -2.2 ? 2 : place ? 3 : levelIndex(view.L);
  const face = faceUnder() ? tr('Ver a face de cima') : tr('Ver a face de baixo');
  if ($('faceBtn').textContent !== face) $('faceBtn').textContent = face;
  if (li + place !== lastLevel) {
    lastLevel = li + place;
    [...levelsEl.children].forEach((b, i) => { b.classList.toggle('on', i === li); if (i === li) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const name = place || (LEVELS[li]?.name ?? '');
    $('levelName').textContent = name;
    if (name) announce('level', tr('Nível: ') + name);
  }
  $('zoomFill').style.height = (((L_MAX - view.L) / (L_MAX - L_MIN)) * 100).toFixed(1) + '%';
  const cut = leaf.clipOn && !frozen;            // up close only the controls of the cut stay
  $('leafCtl').classList.toggle('hidden', view.L < -2.2 && !cut);
  $('leafCtl').classList.toggle('cutonly', view.L < -2.2 && cut);
  document.body.classList.toggle('cut', cut);
  const off = frozen && !frozen.key && view.L < -3.3, text = off ? HINT_OFF : performance.now() < noteUntil ? noteText : '';
  if (text && $('hint').textContent !== text) $('hint').textContent = text;
  $('hint').classList.toggle('hidden', !text);
  syncTourBtn();
}

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, clock.getDelta());
  const t = performance.now(), drawn = drawStats.drawn;
  tick(dt, clock.elapsedTime, t, true);
  watchFrameRate(t, drawStats.drawn > drawn);
}
// Adaptive resolution (the rule of the Brain Zoom project, with a way back): under ~38 frames per second
// the pixel ratio steps down, and above ~77 it steps back up, so a passing slow patch does not leave the
// picture blurred for the rest of the session. Frames longer than 400 ms and a hidden tab are not counted,
// so a throttled background tab never triggers a step down.
const PR_MIN = Math.min(TOUCH ? 0.75 : 1, window.devicePixelRatio);
const rate = { last: 0, drew: false, sum: 0, n: 0, tried: 0 };
let prCeil = renderer.getPixelRatio();            // the sharpest ratio still worth trying
drawStats.pixelRatio = renderer.getPixelRatio();
function watchFrameRate(t, drew) {
  if (drew && rate.drew && t - rate.last < 400 && !document.hidden) { rate.sum += t - rate.last; rate.n++; }
  rate.drew = drew; rate.last = t;
  if (rate.n < 45 && !(rate.n > 9 && rate.sum > 2500)) return;       // a very slow device is not left waiting
  const avg = rate.sum / rate.n, pr = renderer.getPixelRatio();
  rate.sum = rate.n = 0;
  if (avg > 26 && pr > PR_MIN + 0.01) {
    // a step up that did not hold lowers the ceiling for good, so a level is tried at most twice
    if (rate.tried && Math.abs(pr - rate.tried) < 0.01) prCeil = Math.max(PR_MIN, pr - 0.5);
    rate.tried = 0;
    setPixelRatio(Math.max(PR_MIN, pr - 0.5));
  } else if (avg < 13 && pr < prCeil - 0.01) {
    // comfortably fast again: the slow patch may have been passing (another program, a hidden tab),
    // so the sharpness comes back. Half the budget, against the 26 ms above: hysteresis, no flapping.
    rate.tried = Math.min(prCeil, pr + 0.5);
    setPixelRatio(rate.tried);
  }
}
function setPixelRatio(pr) { renderer.setPixelRatio(pr); drawStats.pixelRatio = renderer.getPixelRatio(); resize(); }

function tick(dt, time, now, render) {
  if (playing) setHour(hour + dt * 24 / DAY_SECONDS);
  frameCycle(dt);
  Lgoal = allowed();                 // antes de o suavizador o ler: o permitido pode ter mudado neste quadro
  if (flying) stepFlight(dt);
  else {
    const before = view.L;
    // The wheel may ask for more than the eye can follow. Lgoal keeps every notch, so nothing is lost;
    // the view walks to it no faster than WHEEL_RATE decades of scale per second, and a hurried wheel
    // only takes the time it needs. Measured, in decades of scale per second: an ordinary wheel runs at
    // a median of 0,788 with a peak of 1,435, while a wheel spun hard reached a median of 3,54 and a
    // PEAK OF 8,05 - the whole leaf-to-thylakoid range in about two seconds, five levels going by unread.
    // This ceiling could not be put in before the cut descent was fixed at the root: any slowing used to
    // trap the view at -2,85, because the cut mode was kept alive by view.L, the animated value, instead
    // of by the depth the user had asked for (see askedL). With that race gone, slowing down is safe.
    // 2,4 also needed the request (Lwant) to be kept apart from the permission (Lgoal): while they were one
    // value, a hurried wheel lost the depth it had asked for and stopped at -6,00 (see Lwant, above).
    const want = (Lgoal - view.L) * (1 - Math.exp(-dt * 9)), cap = WHEEL_RATE * dt;
    view.L += clamp(want, -cap, cap);
    if (anchor) view.T.sub(anchor).multiplyScalar(Math.pow(10, view.L - before)).add(anchor);
    if (Math.abs(Lgoal - view.L) < 1e-4) anchor = null;
  }
  // zooming all the way out, the leaf comes back to the middle
  if (!flying && !frozen && !leaf.clipOn && view.L > prevL && view.L > HOME.L - 0.35) view.T.lerp(homeT(view.yaw, HOME.L), Math.min(1, (view.L - prevL) * 8));
  if (!view.frame && view.L < LOCAL_IN && !(flying && (flying.target || flying.dir))) enterLocal();
  else if (view.frame && view.L > LOCAL_OUT) leaveLocal();
  if (debugL !== null && view.frame) {
    const L1 = frozen || under() || onCut ? debugL : Math.max(debugL, -2.8);
    if (view.L > L1) { view.L = Lgoal = L1; setWant(L1); }
    if (frozen || under() || onCut || debugL >= -2.8) debugL = null;
  }
  // the last jump of a link: the view it kept comes back, and is not turned in this frame
  const landed = debugL === null && pendingDir !== null;
  if (landed) { [view.yaw, view.pitch] = pendingDir; pendingDir = null; }
  if (pendingChl >= 0 && frozen?.key && tissue.focal) { if (tissue.focal.dive >= 0) tissue.setDive(Math.min(pendingChl, tissue.focal.chl.length - 1)); pendingChl = -1; }

  const dL = view.L - prevL;
  // zooming in turns the view to look straight down (on the leaf, then on the chloroplast)
  // (not with the user's cut on: its face is vertical, and is looked at from the side)
  // (zooming out too, so that a tilt never stays on the way back)
  if (dL !== 0 && !landed && view.frame && view.L < LOCAL_IN && !(flying && flying.dir) && !(leaf.clipOn && !frozen)) {
    const top = topDir(), o = offsetDir();
    if (o.angleTo(top) > 0.06) setOffsetDir(o.lerp(top, Math.min(1, Math.abs(dL) * (dL < 0 ? 3.2 : 2))));
  }

  if (onCut && askedL() > LOCAL_OUT) setOnCut(false);        // asked-for depth: see askedL
  if (onCut) blockJob = null;
  if (onCut && view.frame && !flying) holdCut(dt, dL);
  syncSection();
  if (focusJob) stepFocus(render);
  if (blockJob) stepJob(render);
  else if (!frozen && !onCut && view.L < FREEZE_IN && view.frame && !under() && !(flying && flying.L1 > FREEZE_OUT)) freeze();
  else if (frozen && view.L > FREEZE_OUT) unfreeze();

  // from below the point in focus stays on the lower surface (the picking works on the middle of the leaf)
  if (under() && !flying && view.L < -2) {
    const p = lowerPoint(...lowerLeaf(view.T));
    if (p.distanceToSquared(view.T) > 1e-9) view.T.lerp(p, 1 - Math.exp(-dt * 8));
  }
  // zooming in on the block, the point in focus goes first onto the middle of it, where the window opens, and then to the cell under
  // the cursor, which stays there while it grows and slides to the middle of the screen near the end
  if (frozen && frozen.key && tissue.focal && tissue.diveIndex < 0 && dL < 0 && view.L < -2.76 && !(flying && flying.target)) {
    const p = b2m(view.T), c = p.clone();
    if (view.L > AIM_L) {
      const k0 = band(view.L, -2.8, -3.2), hw = BLOCK_W * 0.4;
      c.x = THREE.MathUtils.lerp(clamp(c.x, -hw, hw), 0, k0); c.z = THREE.MathUtils.lerp(clamp(c.z, -hw, hw), 0, k0);
      c.y = tissue.TOP;
      if (c.distanceToSquared(p) > 0.01) view.T.lerp(m2b(c), Math.min(1, Math.max(-dL * 3, 1 - Math.exp(-dt * 6))));
    } else {
      const f = tissue.cellTop(aimCell().i);
      // what is left of a way that ends at the depth b, after this step (what a pan put there late goes away in time)
      const left = (a, b) => { const r0 = 1 - band(prevL, a, b), r1 = 1 - band(view.L, a, b); return r0 > 0.05 ? r1 / r0 : Math.exp(-dt * 6); };
      const far = (l, y) => viewH(l) * 1e3 / (2 * TAN) + y - f.y;     // from the camera to the depth of the cell
      c.y = f.y + (p.y - f.y) * left(AIM_L, -3.95);
      const d0 = far(prevL, p.y), k = left(-3.6, -4.2) * (anchor || d0 <= 0 ? 1 : far(view.L, c.y) / d0);
      anchor = null;
      c.x = f.x + (p.x - f.x) * k; c.z = f.z + (p.z - f.z) * k;
      view.T.copy(m2b(c));
    }
  } else if (aimed && view.L > AIM_L + 0.03) aimed = null;
  if (inSpot() && dL < 0 && view.L < -2.76 && !(flying && flying.target)) {   // over the opened vein: down to its cut
    const p = b2m(view.T), c = p.clone();
    c.x = clamp(c.x, -60, 110); c.z = clamp(c.z, -70, 70); c.y = THREE.MathUtils.lerp(tissue.TOP, tissue.centre.y, band(view.L, -2.9, -3.5));
    if (c.distanceToSquared(p) > 0.01) view.T.lerp(m2b(c), Math.min(1, Math.max(-dL * 3, 1 - Math.exp(-dt * 6))));
  }
  // the point in focus never leaves the window onto the block (beyond it, deep down, is nothing)
  if (frozen && frozen.key && (tissue.focal || tissue.vein || tissue.gland) && view.L < -3.0 && tissue.diveIndex < 0) {
    const p = b2m(view.T), lim = 150 * band(view.L, -3.0, -3.4) + 170 * (1 - band(view.L, -3.0, -3.4)) + (aimedKind() === 'stoma' ? 30 * band(view.L, -3.3, -3.8) : 0);
    const r = Math.hypot(p.x, p.z);
    if (r > lim) { p.x *= lim / r; p.z *= lim / r; view.T.copy(m2b(p)); }
  }
  if (frozen && frozen.key && tissue.focal && tissue.focal.dive >= 0 && !focusJob && !flying) {
    if (view.L < DIVE_AT) {
      if (tissue.diveIndex < 0) {
        // the dive goes into the chloroplast lying flat on the floor of the open cell: seen from
        // above, like the rest of the zoom (one on a side wall would turn the view onto its side)
        tissue.setDive(tissue.topChloroplast());
      }
      if (tissue.diveIndex >= 0) {
        const goal = view.L < DIVE2 ? c2b(PATCH) : m2b(tissue.chlWorld(tissue.diveIndex));
        view.T.lerp(goal, Math.min(1, Math.max(1 - Math.exp(-dt * 5), -dL * 6)));
      }
    } else if (tissue.diveIndex >= 0 && view.L > DIVE_AT + 0.15) tissue.setDive(-1);
  }
  Lgoal = allowed();                                 // derivado, nunca guardado: ver Lwant
  prevL = view.L;

  // cameras
  computeCamera(dt);
  holdAnchor(dt);
  const diving = frozen && frozen.key && tissue.focal && tissue.diveIndex >= 0;
  const w = diving && chl ? band(view.L, BC[0], BC[1]) : 0;
  const microA = frozen && frozen.key ? band(view.L, MICRO_BAND[0], MICRO_BAND[1]) : 0;
  lastW = w;
  leaf.setHideAll(view.L < LEAF_HIDE);
  // over the blade the twig goes (it would cross the deep views); over the twig or the petiole it stays
  leaf.setDeep(view.L < -1.9 && (view.T.x + XC > 12 || (!!view.frame && view.L < -2.6)));
  leaf.setGloss(1 - band(view.L, -1.25, -1.85));
  // the leaf opens a soft round window onto the block, growing with the zoom (the block's square
  // edges stay under the leaf, which is drawn over it)
  // (it opens with the peel, so what shows through is already the palisade under the epidermis)
  if (frozen?.key) { const k = band(view.L, PEEL[0], PEEL[1] + 0.05); leaf.setWindow(frozen.where.x, frozen.where.y, 0.16 * k, 0.012 + 0.03 * k); }   // r + soft < the block half-width (0.21 mm)
  else leaf.setWindow(0, 0, 0, 1);
  if (frozen?.key) tissue.setPeel(band(view.L, PEEL[0], PEEL[1]));
  pose(leaf, null, null, 1, view.L < LEAF_HIDE ? 1 : 600);
  const pxScale = renderer.domElement.height / (2 * TAN);
  leaf.U.uPx.value = viewH() / renderer.domElement.height;
  const gasA = under() ? band(view.L, -3.45, -3.7) : 0, underLive = gasA > 0 && day.open > 0.08 && !REDUCE.matches;
  if (gasA > 0 || leaf.gas.points.visible) leaf.gas.update(...lowerLeaf(view.T), gasA, REDUCE.matches ? 1 : time);
  const cellLive = microA > 0.5 && w < 0.999 && view.L < (inVein() ? -3.05 : tissue.stoma && day.open > 0.1 ? -3.45 : -3.95) && !REDUCE.matches;   // the organelles of the cell drift, the vein flows, the stomata breathe
  if (microA > 0.003) { pose(tissue, frozen.O, frozen.q, 1e-3, 3e3); tissue.animate = !REDUCE.matches; tissue.setZoom(view.L); if (cellLive) tissue.update(time); }
  if (diving && chl) {
    const f = chlFrame();
    pose(chl, f.O, f.q, 1e-6, 2e4);
    chl.setCamera(chl.camera.position, cam.d / 1e-6);
    chl.setDetail(view.L);
    chl.cytosol.setNeighbours(tissue.focal, tissue.diveIndex);
  }
  if (chl && (w > 0.001 || chl.tau >= 0)) {
    let sdt = dt;
    if (DEBUG && debugSynT !== null) {
      if (!debugSynStarted && w > 0.5) {
        debugSynStarted = true; chl.auto = false; chl.fire();
        let tt = time;
        while (chl.tau >= 0 && chl.tau < debugSynT) { tt += 1 / 60; chl.update(1 / 60, tt, pxScale); }
      }
      sdt = 0;
    }
    chl.update(sdt, time, pxScale);
  }
  if (!render) return;
  if (warmJob) stepWarm();

  const renderTissue = (rt) => {
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x070b07); renderer.clear();
    if (microA > 0.003) {
      // the block first, then the leaf over it with its window open (without its background)
      renderer.render(tissue.scene, tissue.camera);
      renderer.clearDepth();
      const bg = leaf.scene.background; leaf.scene.background = null;
      renderer.render(leaf.scene, leaf.camera);
      leaf.scene.background = bg;
    } else renderer.render(leaf.scene, leaf.camera);
  };
  if (!needsDraw(w > 0.001 || cellLive || underLive)) drawStats.skipped++;
  else {
    if (w < 0.002) renderTissue(null);
    else if (w > 0.998) { renderer.setRenderTarget(null); renderer.clear(); renderer.render(chl.scene, chl.camera); }
    else {
      renderTissue(rtA);
      renderer.setRenderTarget(rtB); renderer.clear(); renderer.render(chl.scene, chl.camera);
      renderer.setRenderTarget(null); renderer.clear();
      compMat.uniforms.t.value = w;
      renderer.render(compScene, compCam);
    }
    markDrawn();
  }
  document.body.classList.toggle('near', view.L < -1.2);
  document.body.classList.toggle('deep', view.L < -2.1);
  document.body.classList.toggle('light', view.L < -2.1 && microA < 0.5 && w < 0.5);
  drawLabels(microA, w);
  drawHud();
  refreshPanel(w);
  if (DEBUG) {
    debugFrames++;
    const dv = diving ? b2m(view.T).distanceTo(view.L < DIVE2 ? b2m(c2b(PATCH)) : tissue.chlWorld(tissue.diveIndex)).toFixed(4) : '-';
    document.title = window.__simDone ?? JSON.stringify({ L: +view.L.toFixed(3), frames: debugFrames, key: frozen?.key ?? null, dive: tissue.diveIndex, dUm: dv, pitch: +view.pitch.toFixed(3), w: +w.toFixed(2), tau: chl ? +chl.tau.toFixed(2) : -1 });
  }
}
const QS = new URLSearchParams(location.search);
const DEBUG = QS.has('debug');
const debugSynT = QS.has('synt') ? +QS.get('synt') : null;
let debugSynStarted = false, debugFrames = 0;

// Debug only: run the real update logic at 60 steps/s without drawing (?debug&sim=tour,
// ?debug&sim=level&to=6, ?debug&sim=zoom&n=60, ?debug&sim=search&q=nucleo, ?debug&sim=idle).
async function simulate(q) {
  let t = 0;
  const log = [];
  // Full trace of the movement, one row per step: [t, L, Tx, Ty, Tz, frame]. Armed here rather than from
  // outside, because a short run can finish before an outside script gets to set it up. Debug only: this
  // function runs only under ?debug&sim=. Measure the zoom by L, which is a scalar and the same whatever
  // frame the view is in; T changes coordinate space along the way and its jumps are not movement.
  window.__TRACE = [];
  const steps = async (n, f) => {
    for (let i = 0; i < n; i++) {
      f?.(i);
      t += 1 / 60;
      tick(1 / 60, t, t * 1000, false);
      window.__TRACE.push([t, view.L, view.T.x, view.T.y, view.T.z, view.frame ? 1 : 0]);
      if (i % 30 === 0) log.push(`${t.toFixed(1)}s L=${view.L.toFixed(2)} p=${view.pitch.toFixed(2)} ${view.frame ? 'local' : 'world'} ${frozen ? 'frozen:' + frozen.key : ''} ${tissue.diveIndex >= 0 ? 'dive' + tissue.diveIndex : ''}`);
      await new Promise((r) => setTimeout(r, 0));
    }
  };
  const mode = q.get('sim');
  if (mode === 'zoom') {
    const cx = window.innerWidth / 2 - 160, cy = window.innerHeight / 2;
    // dl and every: the size of each wheel step and the frames between steps (a fast wheel: big steps, close together)
    const dl = +(q.get('dl') ?? 0.12), every = +(q.get('every') ?? 8);
    for (let k = 0; k < +(q.get('n') ?? 60); k++) await steps(every, (i) => { if (i === 0) zoomBy(-dl, cx, cy); });
    // tail: frames to run on after the wheel stops, for the view to finish arriving. It is a parameter
    // and no longer a fixed 120, because the wheel now has a speed limit (WHEEL_RATE): the notches are
    // all kept, so a hurried wheel simply needs longer to land, and how long is a property of the run.
    await steps(+(q.get('tail') ?? 120));
  } else if (mode === 'level') { goLevel(+q.get('to')); await steps(60 * +(q.get('secs') ?? 20)); }
  else if (mode === 'tour') { tour(); await steps(60 * +(q.get('secs') ?? 70)); }
  else if (mode === 'search') { $('search').value = q.get('q'); $('search').dispatchEvent(new Event('change')); await steps(60 * +(q.get('secs') ?? 24)); }
  else if (mode === 'vein') { goVein(); await steps(60 * +(q.get('secs') ?? 20)); if (q.has('then')) { goLevel(+q.get('then')); await steps(60 * 26); } }
  else if (mode === 'stoma') { goStoma(); await steps(60 * +(q.get('secs') ?? 24)); }
  else if (mode === 'aim') {                            // the wheel over the cell of a kind nearest to a place of the block (bx, bz)
    goLevel(3); await steps(60 * 16);
    const want = tissue.nearest(+q.get('bx'), +q.get('bz'), q.get('kind')), px = () => { const p = tissue.cellTop(want).project(tissue.camera); return [(p.x + 1) / 2 * window.innerWidth, (1 - p.y) / 2 * window.innerHeight]; };
    const [x, y] = px(), a = window.__aim = { want, x, y, off: 0 };
    for (let k = 0; k < +(q.get('n') ?? 8); k++) await steps(10, (i) => { if (i === 0) zoomBy(-0.12, x, y); if (view.L > -3.6) { const p = px(); a.off = Math.max(a.off, Math.hypot(p[0] - x, p[1] - y)); } });
    await steps(120);
  } else if (mode === 'click') {                         // some panels wait for parts that load on their own time
    for (let k = 0; k < 120 && !$(q.get('id')); k++) { await steps(6); refreshPanel(lastW); await new Promise((r) => setTimeout(r, 50)); }
    $(q.get('id')).click(); await steps(60 * +(q.get('secs') ?? 40));
  } else if (mode === 'guard') { goGuard(); await steps(60 * +(q.get('secs') ?? 24)); }
  else if (mode === 'spongy') { goSpongy(); await steps(60 * +(q.get('secs') ?? 24)); if (q.has('then')) { goLevel(+q.get('then')); await steps(60 * 30); } }
  else if (mode === 'under') { goUnderStoma(+(q.get('to') ?? -4.05)); await steps(60 * +(q.get('secs') ?? 16)); if (q.has('then')) { goLevel(+q.get('then')); await steps(60 * 30); } }
  else if (mode === 'gland') { goGland(); await steps(60 * +(q.get('secs') ?? 20)); if (q.has('then')) { goLevel(+q.get('then')); await steps(60 * 30); } }
  else if (mode === 'idle') await steps(60 * +(q.get('secs') ?? 10));
  const pre = document.createElement('pre');
  pre.id = 'simlog'; pre.textContent = log.join('\n'); pre.hidden = true;
  document.body.appendChild(pre);
  window.__simDone = 'SIMDONE ' + log.slice(-3).join(' | ');
}

// ------------------------------------------------------------------ boot
(async () => {
  try {
    await leaf.load((p) => { $('loadBar').style.width = (p * 70).toFixed(0) + '%'; });
  } catch (err) {
    window.showLoadError?.(tr`Não foi possível montar a folha (${err.message}). Recarregue a página.`);
    return;
  }
  $('loadText').textContent = tr('Montando o cloroplasto…');
  await new Promise(r => setTimeout(r, 0));
  leaf.setEnvironment(renderer);
  section = new Section(leaf);
  section.onChange = invalidate;
  $('loadBar').style.width = '85%';
  await new Promise(r => setTimeout(r, 0));
  chl = new ChloroScene();
  chl.setDay(day, STARCH.value);
  applyReduce();
  resize();
  $('loadBar').style.width = '100%';
  try { await Promise.race([renderer.compileAsync(leaf.scene, leaf.camera), new Promise(r => setTimeout(r, 2000))]); } catch { /* first frame compiles */ }
  buildLeafLabels();
  // search: parts of the leaf, tissues and molecules (without accents, case or punctuation)
  const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const M = leafModel();
  const secPt = (() => { const v = M.veins.find(v => v.order === 1 && v.pts.length > 30); return v.pts[Math.floor(v.pts.length * 0.45)]; })();
  const glPt = (() => { const g = M.glands.filter(g => !g.margin && g.side > 0).sort((a, b) => Math.hypot(a.x - 40, a.y - 10) - Math.hypot(b.x - 40, b.y - 10))[0]; return [g.x, g.y]; })();
  const SEARCH = [
    ['Lâmina foliar', () => findPart('blade')], ['Nervura central', () => findPart('midrib', [30, 0])],
    ['Nervura secundária', () => findPart('secondary', secPt)], ['Glândula de óleo (ponto translúcido)', () => { setColor('backlit'); findPart('gland', glPt); }],
    ['Margem (borda da folha)', () => findPart('margin', [66, halfWidth(66) - 0.6])], ['Pecíolo alado', () => findPart('petiole')], ['Ala do pecíolo', () => findPart('wing')],
    ['Articulação', () => findPart('articulation')], ['Ramo', () => findPart('twig')], ['Espinho', () => findPart('thorn')], ['Gema axilar', () => findPart('bud')],
    ['Epiderme (vista de cima)', () => goLevel(2)], ['Cutícula', () => goLevel(2)], ['Epiderme', () => goCell(3, 'epidermis')], ['Estômato', () => goStoma()], ['Cristal de oxalato de cálcio', () => goCell(3, 'crystal')],
    ['Parênquima paliçádico', () => goLevel(4)], ['Parênquima lacunoso (espaços de ar)', () => goCell(3, 'spongy')], ['Nervura aberta: xilema e floema (feixe vascular)', () => goVein()], ['Xilema', () => goVein()], ['Floema', () => goVein()], ['Tubo crivado', () => goVein()], ['Placa crivada', () => goVein()], ['Célula companheira', () => goVein()], ['Vaso do xilema', () => goVein()],
    ['Folha com greening (HLB)', () => { setSick(true); goLevel(0); }], ['Folha sadia', () => { setSick(false); goLevel(0); }], ['Calose (greening)', () => { setSick(true); goVein(); }], ['Bactéria do greening', () => { setSick(true); goVein(); }],
    ['Noite: estômato fechado', () => goHour(23, goStoma)], ['Dia: estômato aberto', () => goHour(HOUR0, goStoma)], ['Noite na célula (respiração)', () => goHour(23, () => goLevel(4))],
    ['Célula do paliçádico', () => goLevel(4)], ['Célula do lacunoso', () => goSpongy()], ['Células-guarda', () => goGuard()], ['Cloroplastos da célula-guarda', () => goGuard()], ['Cloroplasto', () => goLevel(5)],
    ['Núcleo', () => goCell(4, 'nucleus')], ['Vacúolo', () => goCell(4, 'vacuole')], ['Mitocôndria', () => goCell(4, 'mitochondrion')], ['Peroxissomo (fotorrespiração)', () => goCell(4, 'peroxisome')],
    ['Complexo de Golgi', () => goCell(4, 'golgi')], ['Retículo endoplasmático', () => goCell(4, 'er')], ['Parede celular', () => goCell(4, 'wall')], ['Citoplasma', () => goCell(4, 'cytoplasm')],
    ['Amido', () => goLevel(5)], ['Estroma', () => goLevel(5)], ['Plastoglóbulo', () => goLevel(5)], ['Granum (tilacoides)', () => goLevel(5)],
    ['Tilacoide', () => goLevel(6)], ['Fotossistema II', () => goLevel(6)], ['Fotossistema I', () => goLevel(6)], ['Citocromo b6f', () => goLevel(6)],
    ['ATP sintase', () => goLevel(6)], ['Fotorrespiração', () => { goLevel(4); showPhotoresp(); }], ['Face de baixo da folha (abaxial)', () => goUnder()], ['Estômato visto de fora, por baixo', () => goUnderStoma()],
    ['Glândula de óleo aberta (cavidade secretora)', () => goGland()], ['Óleo essencial (limoneno)', () => goGland()], ['Epitélio secretor', () => goGland()], ['RuBisCO', () => goLevel(6)], ['Ciclo de Calvin', () => { goLevel(6); showCalvin(); }], ['Fotossíntese', () => goLevel(6)],
  ].map(([pt, go]) => { const label = tr(pt); return { label, go, key: fold(label) + (label === pt ? '' : ' | ' + fold(pt)) }; });   // found in both languages
  const dl = $('structList');
  for (const e of SEARCH) { const o = document.createElement('option'); o.value = e.label; dl.appendChild(o); }
  let searching = false, changed = false;
  const search = (el) => {
    const q = fold(el.value);
    if (!q || searching) return;
    searching = true;                  // leaving the field, below, may fire "change" again
    const words = q.split(' ');
    const hit = SEARCH.find(x => x.key.split(' | ').includes(q)) || SEARCH.find(x => x.key.includes(q)) || SEARCH.find(x => words.every(w => x.key.includes(w)));
    try { if (hit) { cancelAuto(); tourToken++; hit.go(); } el.blur(); } finally { searching = false; }
  };
  $('search').addEventListener('change', (e) => { changed = true; search(e.target); });
  // Safari's engine does not fire "change" on Enter, and no browser does when the text is the same as before
  $('search').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    changed = false;
    setTimeout(() => { if (!changed) search(e.target); }, 0);
  });
  syncControls();
  $('loading').classList.add('done');
  leafPanel();
  window.appReady = true;
  window.__lemonLeaf = { leaf, tissue, chl, section, view, drawStats, viewLink, renderer, resize, setHour, setSick, goVein, goStoma, goGland, goUnder, goUnderStoma, goSpongy, goGuard, get opening() { return !!focusJob; }, get day() { return day; }, get frozen() { return frozen; } };
  view.T.copy(HOME.T);                 // again, now that the panels have their size
  if (location.hash.includes('T=')) applyViewLink(location.hash);
  computeCamera(0);
  if (DEBUG && QS.has('sim')) await simulate(QS).catch((e) => { window.__simDone = 'ERRO ' + e.message; console.error('sim', e); });
  frame();
  if (QS.has('level')) goLevel(+QS.get('level'));
  if (QS.has('tour')) tour();
  // compile the shaders of the section and of the deeper scenes ahead, while the leaf is on screen
  const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 300));
  idle(() => {
    const v = section.mesh.visible; section.mesh.visible = true;
    try { renderer.compileAsync(leaf.scene, leaf.camera).catch(() => {}); } catch { /* compile on first use */ }
    section.mesh.visible = v;
    if (QS.has('sim')) return;                    // the tests draw with the processor: no work ahead
    canWarm = true; warmJob = warmUp();
  });
})();
