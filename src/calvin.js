// The Calvin cycle as a diagram: three turns at once (3 CO2), every carbon drawn, so that the count
// closes: 3 x 5C + 3 x 1C = 6 x 3C = 1 x 3C (sugar, leaves) + 5 x 3C = 3 x 5C.
// It is a scheme: in the stroma the enzymes are scattered, not placed on a ring.
import { tr, trAll } from './i18n.js';
import { el, chain, many, ramp, drawChain, drawGroup, pill, makeScheme } from './scheme.js';

const CX = 320, CY = 262, R = 160;
export const TURN = 22;                            // seconds for the three turns

export const CALVIN = trAll([
  { at: 0, title: '1. Fixação do carbono', text: 'A RuBisCO junta cada CO₂ a uma ribulose-1,5-bisfosfato (RuBP, 5 carbonos). O composto de 6 carbonos se quebra na hora em duas moléculas de 3-fosfoglicerato (3 carbonos): por isso os Citrus são plantas C₃.' },
  { at: 0.3, title: '2. Redução', text: 'O ATP acrescenta um fosfato a cada 3-fosfoglicerato, e o NADPH o reduz a gliceraldeído-3-fosfato (G3P), já um açúcar. É aqui que a energia captada na membrana do tilacoide é guardada em ligações de carbono.' },
  { at: 0.68, title: '3. Saída do açúcar e regeneração', text: 'Um em cada seis G3P é o ganho: vira amido no cloroplasto ou sai e vira sacarose, que segue pelo floema. Os outros cinco são rearranjados, com mais ATP, em três RuBP, e o ciclo recomeça.' },
]);

// [turn, angle]: the molecules move between the stations and wait at them
const KEYS = [[0, -150], [0.14, -90], [0.24, -90], [0.42, 15], [0.48, 15], [0.56, 65], [0.62, 65], [0.7, 115], [0.76, 115], [0.84, 165], [0.9, 165], [1, 210]];

// state of the cycle at u in 0..1 (pure; the tests count the carbons)
export function calvinAt(u) {
  let i = 0; while (i < KEYS.length - 2 && u >= KEYS[i + 1][0]) i++;
  const [t0, a0] = KEYS[i], [t1, a1] = KEYS[i + 1], f = Math.min(1, (u - t0) / (t1 - t0)), angle = a0 + (a1 - a0) * f * f * (3 - 2 * f);
  const co2 = u < 0.14 ? 3 : 0;
  const ring = u < 0.14 ? many(3, () => chain(5, 2)) : u < 0.22 ? many(3, () => chain(6, 2, true))
    : u < 0.45 ? many(6, (k) => chain(3, 1, k < 3)) : u < 0.59 ? many(6, (k) => chain(3, 2, k < 3))
      : u < 0.7 ? many(6, (k) => chain(3, 1, k < 3)) : u < 0.87 ? many(5, (k) => chain(3, 1, k < 2)) : many(3, () => chain(5, 2));
  return {
    angle, ring, co2, out: u >= 0.7 ? 1 : 0,
    phase: u < CALVIN[1].at ? 0 : u < CALVIN[2].at ? 1 : 2,
    atp: (u >= 0.45 ? 6 : 0) + (u >= 0.87 ? 3 : 0), nadph: u >= 0.59 ? 6 : 0,
    carbons: ring.reduce((s, m) => s + m.c, 0) + co2 + (u >= 0.7 ? 3 : 0),
  };
}

const polar = (deg, r = R) => [CX + r * Math.cos(deg * Math.PI / 180), CY + r * Math.sin(deg * Math.PI / 180)];
// something that comes from outside to a station and leaves as something else
function visit(g, u, deg, t, came, gone, cls) {
  const a = ramp(u, t - 0.09, t), b = ramp(u, t, t + 0.09), far = 112, near = 66;
  if (a > 0 && a < 1) pill(g, ...polar(deg - 7 * (1 - a), R + far - (far - near) * a), came, cls, Math.min(1, a * 4));
  else if (a >= 1 && b < 1) pill(g, ...polar(deg + 4 + 9 * b, R + near + (far - near) * b), gone, 'spent', 1 - b * b);
}

const scheme = makeScheme({
  id: 'calvin', title: 'Ciclo de Calvin', label: 'Esquema do ciclo de Calvin com a conta dos carbonos', viewBox: '72 2 556 486', seconds: TURN,
  intro: 'Três voltas de uma vez, com cada carbono desenhado. É um esquema: no estroma as enzimas ficam espalhadas, não em círculo.',
  steps: CALVIN, at: calvinAt,
  key: '<li><i class="c"></i>carbono</li><li><i class="c new"></i>carbono que veio do CO₂</li><li><i class="p"></i>fosfato</li>',
  dark: 'Noite: o ciclo está parado. Faltam ATP e NADPH, e a RuBisCO fica inativa.',
  count: (s) => tr`Nesta rodada: 3 CO₂ · ${s.atp} de 9 ATP · ${s.nadph} de 6 NADPH · ${s.out} açúcar`,
  fixed(g) {
    el('circle', { cx: CX, cy: CY, r: R, class: 'ring' }, g);
    for (const a of [-120, -35, 40, 90, 140, 188]) { const [x, y] = polar(a); el('path', { d: 'M-6 -6L5 0L-6 6', transform: `translate(${x} ${y}) rotate(${a + 90})`, class: 'arrow' }, g); }
    const [ex, ey] = polar(-90); el('ellipse', { cx: ex, cy: ey, rx: 78, ry: 44, class: 'enzyme' }, g);
    for (const [x, y, t, s, anchor = 'middle'] of [[CX, CY - R + 62, 'RuBisCO', 'enzima'], [118, 120, 'RuBP', '3 × 5 C'], [522, 170, '3-fosfoglicerato', '6 × 3 C'], [548, 376, '1,3-bisfosfoglicerato', '6 × 3 C'], [CX, CY + R - 88, 'G3P', '6 × 3 C: 1 sai, 5 voltam']]) {
      el('text', { x, y, class: 'name', 'text-anchor': anchor }, g, t); el('text', { x, y: y + 15, class: 'sub', 'text-anchor': anchor }, g, s);
    }
  },
  draw(g, u, s) {
    if (s.co2) for (let k = 0; k < 3; k++) { const a = ramp(u, 0.01 + k * 0.015, 0.14), [x, y] = [CX + (k - 1) * (58 - 30 * a), 14 + (CY - R - 34) * a]; if (a > 0) { el('circle', { cx: x, cy: y, r: 5, class: 'c new' }, g); el('text', { x: x + 9, y: y + 4, class: 'sub' }, g, 'CO₂'); } }
    visit(g, u, 15, 0.45, '6 ATP', '6 ADP', 'atp');
    visit(g, u, 65, 0.59, '6 NADPH', '6 NADP⁺', 'nadph');
    visit(g, u, 172, 0.87, '3 ATP', '3 ADP', 'atp');
    drawGroup(g, s.ring, ...polar(s.angle));
    if (s.out) {
      const a = ramp(u, 0.7, 0.8), b = 1 - ramp(u, 0.95, 1), [x, y] = polar(115, R + 18 + 52 * a), k = el('g', { opacity: b }, g);
      drawChain(k, chain(3, 1, true), x, y); el('text', { x, y: y + 20, class: 'name sugar', 'text-anchor': 'middle' }, k, 'açúcar: amido ou sacarose');
    }
  },
});
export const openCalvin = scheme.open, seekCalvin = scheme.seek;
