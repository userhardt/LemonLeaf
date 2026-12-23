// What the two diagrams of chemistry (calvin.js, photoresp.js) share: molecules drawn as chains of
// carbons, and the dialog with its steps, clock and night state.
import { tr } from './i18n.js';
const SVG = 'http://www.w3.org/2000/svg';
export const el = (tag, at = {}, parent = null, text = '') => {
  const e = document.createElementNS(SVG, tag);
  for (const k in at) e.setAttribute(k, at[k]);
  if (text) e.textContent = tr(text);
  parent?.appendChild(e); return e;
};
export const chain = (c, p, mark = false) => ({ c, p, mark });
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const ramp = (u, a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
const D = 10.5;
// a chain of carbons with its phosphates at the ends, centred on x, y
export function drawChain(g, m, x, y) {
  const n = m.c + m.p, x0 = x - (n - 1) * D / 2, first = m.p > 1 ? 1 : 0;
  el('line', { x1: x0, x2: x0 + (n - 1) * D, y1: y, y2: y, class: 'bond' }, g);
  for (let i = 0; i < n; i++) {
    const P = i < first || i >= first + m.c;
    el('circle', { cx: x0 + i * D, cy: y, r: P ? 4 : 5, class: P ? 'p' : m.mark && i === first ? 'c new' : 'c' }, g);
  }
}
export function drawGroup(g, ring, x, y) {
  const cols = ring.length > 3 ? 2 : 1, rows = Math.ceil(ring.length / cols), w = (Math.max(...ring.map((m) => m.c + m.p)) + 1) * D;
  el('rect', { x: x - cols * w / 2 - 4, y: y - rows * 7 - 4, width: cols * w + 8, height: rows * 14 + 8, rx: 9, class: 'plate' }, g);
  ring.forEach((m, i) => drawChain(g, m, x + ((i % cols) - (cols - 1) / 2) * w, y + (Math.floor(i / cols) - (rows - 1) / 2) * 14));
}
export function pill(g, x, y, text, cls, op = 1) {
  const w = 14 + text.length * 7.2, k = el('g', { class: 'pill ' + cls, opacity: op }, g);
  el('rect', { x: x - w / 2, y: y - 10, width: w, height: 20, rx: 10 }, k);
  el('text', { x, y: y + 4, 'text-anchor': 'middle' }, k, text);
}

// def: { id, title, label, viewBox, intro, steps [{ at, title, text }], key (html), seconds, at(u) -> state with
// .phase, fixed(g), draw(g, u, state), count(state), dark (text at night) }
// open(opts), opts: { night(): bool, wake(): void, reduce: bool }; seek(u) is for the tests
export function makeScheme(def) {
  for (const k of ['title', 'label', 'intro', 'key', 'dark']) def[k] = tr(def[k]);
  let dlg = null, live = null;
  const $ = (s) => dlg.querySelector('#' + def.id + s);
  const build = () => {
    dlg = document.createElement('dialog');
    dlg.id = def.id; dlg.setAttribute('aria-labelledby', def.id + 'Title');
    dlg.innerHTML = `<div class="chead"><h2 id="${def.id}Title">${def.title}</h2><button class="btn" id="${def.id}Close" aria-label="${tr('Fechar')}">✕</button></div>
      <div class="cbody"><svg viewBox="${def.viewBox}" role="img" aria-label="${def.label}"><g class="fixed"></g><g class="move"></g></svg>
      <div class="ctext"><p class="muted">${def.intro}</p>
      <ol>${def.steps.map((s, i) => `<li><button data-k="${i}"><b>${s.title}</b><span>${s.text}</span></button></li>`).join('')}</ol>
      <div class="cfoot"><button class="btn" id="${def.id}Play"></button><span id="${def.id}Count"></span></div>
      <ul class="key">${def.key}</ul></div></div>`;
    document.body.appendChild(dlg);
    def.fixed(dlg.querySelector('.fixed'));
    $('Close').onclick = () => dlg.close();
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => e.stopPropagation());      // the arrows and the space bar move the leaf outside
    dlg.addEventListener('close', () => { cancelAnimationFrame(live.raf); live.open = false; });
    for (const b of dlg.querySelectorAll('[data-k]')) b.onclick = () => { live.u = def.steps[+b.dataset.k].at + 0.02; live.draw(); };
  };
  const open = (opts) => {
    if (!dlg) build();
    const S = live = { u: 0, play: !opts.reduce, raf: 0, open: true, shown: -1 };
    const move = dlg.querySelector('.move'), count = $('Count'), play = $('Play');
    S.draw = () => {
      const s = def.at(S.u), night = opts.night();
      move.textContent = '';
      def.draw(move, S.u, s);
      if (s.phase !== S.shown) { S.shown = s.phase; dlg.querySelectorAll('[data-k]').forEach((b, i) => { b.classList.toggle('on', i === s.phase); if (i === s.phase) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
      count.textContent = night ? def.dark : def.count(s);
      play.textContent = tr(night ? '☀ Amanhecer' : S.play ? '❚❚ Pausar' : '▶ Continuar');
      dlg.classList.toggle('night', night);
    };
    play.onclick = () => { if (opts.night()) { opts.wake(); S.play = true; } else S.play = !S.play; S.draw(); };
    let last = 0;
    const tick = (t) => {
      if (!S.open) return;
      const dt = Math.min(0.1, (t - (last || t)) / 1000); last = t;
      if (S.play && !opts.night()) { S.u = (S.u + dt / def.seconds) % 1; S.draw(); }
      S.raf = requestAnimationFrame(tick);
    };
    S.draw();
    if (!dlg.open) dlg.showModal();
    S.raf = requestAnimationFrame(tick);
  };
  return { open, seek: (u) => { live.u = u; live.draw(); } };
}
