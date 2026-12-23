// The hour of the day and what it does to the leaf: light, stomata, starch, sugar export. The curves are
// qualitative (README, "Precisão"): stomata that open after sunrise, close partly around noon and shut at
// dusk; starch that builds up in the light and is spent almost linearly through the night.
import { trAll } from './i18n.js';
const { max, min, sin, exp, PI, pow } = Math;
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const HOUR0 = 10;                          // the hour the project opens at
export const STARCH = { value: 1 };               // size of the starch grains in the shaders (1 at HOUR0)
export const PORE = { value: 1 };                 // opening of the stomata in the shaders, 0..1
export const SICK = { value: 0 };                 // 1: the leaf has greening (HLB); shared by the shaders of every level
export const DAY_SECONDS = 48;                    // a whole day when it is left running

export const PHASES = trAll({
  night: { name: 'noite', icon: '☾', text: 'Sem luz, a cadeia de elétrons para e a RuBisCO fica inativa. Os estômatos se fecham quase por completo. As células só respiram: gastam O₂ e soltam CO₂. O amido guardado de dia é desmontado em maltose e glicose, que viram sacarose e mantêm o floema abastecido até o amanhecer: em laranjeiras \'Valência\', num dia de verão, o consumo noturno de amido e açúcares é alto. No limão-rugoso, parente próximo do limão-cravo (os dois vêm do cruzamento de mandarina com cidra), os estômatos ainda se abrem por uns 20 minutos a cada hora, mais ou menos, no escuro; no limão-cravo isso não foi medido.' },
  dawn: { name: 'amanhecer', icon: '◐', text: 'A luz azul faz as células-guarda bombear H⁺ e acumular K⁺: elas ganham água, incham e os estômatos começam a se abrir. O amido da noite está quase no fim.' },
  morning: { name: 'manhã', icon: '☀', text: 'Luz suficiente e ar ainda úmido: os estômatos estão bem abertos (em laranjeiras no clima subtropical, a abertura é máxima entre 9 h e 10 h 30) e a fotossíntese chega perto do máximo do dia. Em mudas de limão-cravo bem regadas foram medidos ~8 µmol de CO₂ fixados por m² de folha a cada segundo, um valor modesto, típico das folhas grossas de Citrus. Parte do açúcar já se acumula como amido.' },
  noon: { name: 'meio do dia', icon: '☀', text: 'Com o ar quente e seco, a folha perde água depressa e fecha parte dos estômatos. A fotossíntese cai mesmo com muita luz: é a depressão do meio-dia, descrita em laranjeiras e outros Citrus. Na laranjeira Valência a fotossíntese é máxima com a folha entre 25 e 30 °C; acima disso cai, e a fotorrespiração pesa mais. Os estômatos explicam só parte da queda (em laranjeira e toranjeira, menos de 25%); pesam mais o calor e o excesso de luz. A parte que cabe aos estômatos vem do ar seco, e quem comanda o fechamento é a hidráulica da planta, não o hormônio ABA: em toranjeira e tangerina no campo, o ABA da folha não explicou a regulação dos estômatos. As folhas de sol de Citrus já saturam com ~600–700 µmol de fótons por m² por segundo, cerca de um terço do sol pleno. O fotossistema II dissipa o resto como calor, com ajuda da zeaxantina (ciclo das xantofilas), e trabalha com menos eficiência até a luz diminuir: uma fotoinibição reversível, que protege a folha.' },
  afternoon: { name: 'tarde', icon: '☀', text: 'Os estômatos se reabrem um pouco e a fotossíntese continua, enquanto os grãos de amido crescem.' },
  dusk: { name: 'entardecer', icon: '◑', text: 'A luz cai, os estômatos se fecham e a fotossíntese termina. O cloroplasto está cheio de amido, a reserva para a noite.' },
});

export function dayAt(h) {
  const s = sin(PI * (h - 6) / 12), day = h >= 6 && h < 18;
  const light = pow(max(0, s), 0.6), bright = smooth(-0.12, 0.35, s);
  const open = max(0.04, min(smooth(5.6, 8.3, h), 1 - smooth(16.2, 18.8, h)) * (1 - 0.38 * exp(-(((h - 13) / 1.6) ** 2))));
  const starch = day ? 0.08 + 0.92 * (h - 6) / 12 : 1 - 0.92 * ((h + 6) % 24) / 12;
  const photo = min(1, light * 1.1) * (0.2 + 0.8 * open);
  const phase = h < 5.5 || h >= 18.5 ? 'night' : h < 7.5 ? 'dawn' : h < 11.5 ? 'morning' : h < 14.6 ? 'noon' : h < 16.8 ? 'afternoon' : 'dusk';
  return { h, light, bright, warm: exp(-(((s - 0.1) / 0.16) ** 2)), open, starch, photo, sugar: 0.5 + 0.5 * photo, phase, night: light < 0.12 };
}
// relative size of a starch grain (its volume follows the amount), 1 at HOUR0
export const starchSize = (a) => Math.cbrt(a / dayAt(HOUR0).starch);
// Starch of a leaf with greening, in the same scale. Symptomatic leaves of sweet orange held 3.1 times the
// starch of healthy ones, with its breakdown impaired (Fan et al. 2010); how little it falls by night is a guess.
export const sickStarch = (a) => 3.1 * 0.54 + 0.2 * (a - 0.54);          // 0.54: mean of the healthy day
// tint laid over the picture (multiplied): moonlight at night, warm near sunrise and sunset
export function tint({ bright: b, warm: w }) {
  const k = 0.65 * w;
  return [122, 138, 182].map((v, i) => Math.round((v + (255 - v) * b) * (1 - k * [0, 0.16, 0.36][i])));
}
export const clock = (h) => { const m = Math.floor(h * 60 + 1e-6) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
