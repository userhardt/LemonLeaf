// Photorespiration as a diagram: two oxygenations, every carbon drawn, through the three organelles
// that share the work: 2 x 5C = 2 x 3C + 2 x 2C; 2 x 2C = 3C + CO2. Nine carbons return, one is lost.
import { tr, trAll } from './i18n.js';
import { el, chain, many, ramp, drawChain, drawGroup, pill, makeScheme } from './scheme.js';

export const PHOTORESP = trAll([
  { at: 0, title: '1. Cloroplasto: O₂ no lugar do CO₂', text: 'A RuBisCO também aceita oxigênio. Cada RuBP (5 carbonos) dá então só um 3-fosfoglicerato (3 carbonos), que segue no ciclo de Calvin, e um 2-fosfoglicolato (2 carbonos), que ali não serve para nada.' },
  { at: 0.28, title: '2. Peroxissomo: glicolato vira glicina', text: 'Sem o fosfato, o glicolato passa ao peroxissomo. Lá é oxidado a glioxilato; a água oxigenada que sobra é destruída pela catalase. Com um grupo amino, o glioxilato vira glicina.' },
  { at: 0.52, title: '3. Mitocôndria: aqui se perde o CO₂', text: 'Duas glicinas (2 + 2 carbonos) formam uma serina (3 carbonos). O quarto carbono sai como CO₂. Sai também amônia, que o cloroplasto recupera gastando energia.' },
  { at: 0.76, title: '4. A volta', text: 'No peroxissomo a serina vira hidroxipiruvato e este, com um NADH, glicerato, que entra no cloroplasto e, com um ATP, se torna 3-fosfoglicerato. Três em cada quatro carbonos desviados foram salvos.' },
]);

// the diverted carbons: [turn, x, y]
const PATH = [[0, 160, 62], [0.14, 160, 62], [0.21, 160, 134], [0.28, 160, 134], [0.37, 160, 266], [0.53, 160, 266], [0.61, 160, 424], [0.68, 160, 424], [0.76, 400, 424], [0.78, 400, 424], [0.84, 400, 266], [0.9, 400, 266], [0.96, 400, 134], [1, 400, 134]];
const along = (u) => {
  let i = 0; while (i < PATH.length - 2 && u >= PATH[i + 1][0]) i++;
  const a = PATH[i], b = PATH[i + 1], f = ramp(u, a[0], b[0]), e = f * f * (3 - 2 * f);
  return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
};
// state at u in 0..1 (pure; the tests count the carbons)
export function photorespAt(u) {
  const split = u >= 0.12, joined = u >= 0.67;
  const main = !split ? many(2, () => chain(5, 2)) : joined ? [chain(3, u >= 0.97 ? 1 : 0)] : many(2, (k) => chain(2, u < 0.24 ? 1 : 0, k === 0));
  const name = !split ? '2 RuBP' : u < 0.24 ? '2 fosfoglicolato' : u < 0.41 ? '2 glicolato' : u < 0.47 ? '2 glioxilato' : !joined ? '2 glicina' : u < 0.87 ? 'serina' : u < 0.97 ? 'glicerato' : '3-fosfoglicerato';
  const kept = split ? many(2, () => chain(3, 1)) : [], co2 = joined ? 1 : 0;
  return {
    main, name, kept, co2, pos: along(u), o2: split ? 0 : 2, atp: u >= 0.97 ? 1 : 0,
    phase: u < PHOTORESP[1].at ? 0 : u < PHOTORESP[2].at ? 1 : u < PHOTORESP[3].at ? 2 : 3,
    carbons: [...main, ...kept].reduce((s, m) => s + m.c, 0) + co2,
  };
}

const scheme = makeScheme({
  id: 'photoresp', title: 'Fotorrespiração', label: 'Esquema da fotorrespiração no cloroplasto, no peroxissomo e na mitocôndria, com a conta dos carbonos', viewBox: '0 0 560 500', seconds: 26,
  intro: 'O que acontece quando a RuBisCO fixa O₂. Aumenta com o calor e quando os estômatos se fecham e o CO₂ cai dentro da folha. É um esquema: na célula as três organelas ficam encostadas.',
  steps: PHOTORESP, at: photorespAt,
  key: '<li><i class="c"></i>carbono</li><li><i class="c new"></i>carbono que se perde como CO₂</li><li><i class="p"></i>fosfato</li>',
  dark: 'Noite: sem luz falta RuBP, e a fotorrespiração para.',
  count: (s) => (s.co2 ? tr('Nesta rodada: 2 O₂ fixados · 9 de 10 carbonos salvos · 1 CO₂ perdido') : tr('Nesta rodada: 2 O₂ fixados · 10 carbonos em jogo')),
  fixed(g) {
    for (const [x, y, w, h, cls, t] of [[14, 12, 532, 166, 'chl', 'Cloroplasto'], [70, 208, 420, 108, 'per', 'Peroxissomo'], [70, 346, 420, 132, 'mit', 'Mitocôndria']]) {
      el('rect', { x, y, width: w, height: h, rx: Math.min(h / 2, 60), class: 'org ' + cls }, g);
      el('text', { x: 280, y: y + h - 12, class: 'name', 'text-anchor': 'middle' }, g, t);
    }
    el('path', { d: 'M160 62V424H400V134', class: 'ring' }, g);
    for (const [x, y, a] of [[160, 193, 90], [160, 331, 90], [280, 424, 0], [400, 331, -90], [400, 193, -90]]) el('path', { d: 'M-6 -6L5 0L-6 6', transform: `translate(${x} ${y}) rotate(${a})`, class: 'arrow' }, g);
    el('ellipse', { cx: 160, cy: 62, rx: 76, ry: 34, class: 'enzyme' }, g);
    el('text', { x: 78, y: 112, class: 'sub', 'text-anchor': 'middle' }, g, 'RuBisCO');
  },
  draw(g, u, s) {
    if (s.o2) for (const k of [0, 1]) { const a = ramp(u, 0.01 + k * 0.02, 0.12); if (a > 0) pill(g, 300 - 78 * a, 46 + k * 30, 'O₂', 'o2'); }
    if (s.kept.length) {
      const a = ramp(u, 0.13, 0.24), x = 160 + 240 * a;
      drawGroup(g, s.kept, x, 62);
      if (a === 1) { el('text', { x, y: 38, class: 'name', 'text-anchor': 'middle' }, g, '2 × 3-fosfoglicerato'); el('text', { x: 446, y: 66, class: 'sub' }, g, 'ciclo de Calvin'); }
    }
    const came = (t, x, y, text, cls, dx) => { const a = ramp(u, t - 0.06, t); if (a > 0 && a < 1) pill(g, x + dx * (1 - a), y, text, cls, Math.min(1, a * 4)); };
    const gone = (t, x, y, text, dx, dy = 0, cls = 'spent') => { const b = ramp(u, t, t + 0.09); if (b > 0 && b < 1) pill(g, x + dx * b, y + dy * b, text, cls, 1 - b * b); };
    came(0.41, 206, 236, 'O₂', 'o2', 90); gone(0.41, 138, 236, 'H₂O₂', -32); came(0.47, 206, 236, 'NH₂', 'nadph', 90);
    gone(0.67, 150, 392, 'NH₃', -20, -12, 'nadph'); came(0.97, 470, 134, 'ATP', 'atp', 40);
    if (s.co2) {
      const a = ramp(u, 0.67, 0.79), x = 160 - 112 * a, y = 424 + 26 * a, k = el('g', { opacity: 1 - ramp(u, 0.96, 1) }, g);
      drawChain(k, chain(1, 0, true), x, y); el('text', { x, y: y + 20, class: 'name sugar', 'text-anchor': 'middle' }, k, 'CO₂');
    }
    const [x, y] = s.pos, side = x > 280 ? 'end' : 'start', h = s.main.length * 7 + 4;
    drawGroup(g, s.main, x, y);
    if (y > 420) el('text', { x, y: y - h - 8, class: 'name', 'text-anchor': 'middle' }, g, s.name);
    else if (u >= 0.12) el('text', { x: x + (side === 'end' ? -44 : 44), y: y + 4, class: 'name', 'text-anchor': side }, g, s.name);
    else el('text', { x, y: y + h + 15, class: 'name', 'text-anchor': 'middle' }, g, s.name);
  },
});
export const openPhotoresp = scheme.open, seekPhotoresp = scheme.seek;
