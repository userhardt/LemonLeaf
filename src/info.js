// Texts of the info panel: the parts of the leaf and the species. Written for this project from
// general knowledge of plant anatomy and of Citrus (README, "Origem dos dados").

import { trAll } from './i18n.js';
export const SPECIES = trAll({
  name: 'Limão-cravo',
  sci: 'Citrus × limonia Osbeck',
  family: 'Rutaceae',
  text: 'Também chamado de limão-rosa, limão-china ou, em inglês, Rangpur lime. É um híbrido natural de tangerina (C. reticulata) com cidra (C. medica), de frutos alaranjados e muito ácidos. No Brasil foi por décadas o porta-enxerto mais usado da citricultura, apreciado pelo vigor e pelo desempenho na seca: evita perder água e continua crescendo, embora murche antes que porta-enxertos mais tolerantes, como a tangerina Sunki Maravilha. Ganhou esse lugar com a tristeza, um vírus do floema que, a partir do fim dos anos 1930, matou milhões de laranjeiras enxertadas em laranja-azeda: o limão-cravo tolera o declínio que ela causa. Em 2005, mais de 85% dos citros do país estavam sobre ele. Mas é sensível à morte súbita dos citros, surgida em 1999 em Minas Gerais: logo abaixo da enxertia, o floema do porta-enxerto amarela e degenera, e a árvore morre. A causa provável é outro vírus, o CSDaV. Por isso perdeu espaço: nas mudas novas de São Paulo o principal porta-enxerto hoje é o citrumelo Swingle, resistente à doença, mas menos à seca.',
});

export const PARTS = trAll({
  blade: { title: 'Lâmina foliar (limbo)', sub: 'Folha composta unifoliolada', desc: 'Elíptica, com ~8–9 cm de comprimento e ~4,5 cm de largura, verde-escura e brilhante em cima, mais clara embaixo. A folha de Citrus é composta com um só folíolo: a lâmina se articula no pecíolo, sinal de que descende de folhas com três folíolos. Mede cerca de 0,25 mm de espessura entre as nervuras.' },
  lamina: { title: 'Lâmina entre as nervuras', sub: 'Mesofilo dorsiventral', desc: 'Aqui fica o tecido que faz a fotossíntese: duas camadas de parênquima paliçádico sob a epiderme superior e o parênquima lacunoso, cheio de espaços de ar, sobre a epiderme inferior, que tem os estômatos. Mergulhe para descer pelas camadas da folha neste ponto.' },
  midrib: { title: 'Nervura central', sub: 'Nervura de 1ª ordem', desc: 'Sai do pecíolo e percorre a lâmina até o ápice. É saliente na face de baixo (~1 mm perto da base) e levemente elevada em cima. No corte mostra um grande feixe vascular em camadas em volta de uma medula: por dentro o xilema, por fora o floema, mais grosso embaixo, e em torno deles um anel incompleto de fibras, com os maiores vãos nos lados, em meio a parênquima e colênquima de sustentação.' },
  secondary: { title: 'Nervura secundária', sub: 'Nervação broquidódroma', desc: 'Cerca de 11 pares de nervuras saem da central a ~55–65° e se curvam em direção ao ápice. Perto da margem cada uma faz uma alça e se une à seguinte, sem chegar à borda (padrão broquidódromo, típico de Citrus).' },
  intramarginal: { title: 'Nervura intramarginal', sub: 'Junto à margem, por fora das alças', desc: 'Nervura fina que acompanha a borda da folha, entre as alças das secundárias e a margem.' },
  intersecondary: { title: 'Nervura intersecundária', sub: 'Entre duas secundárias', desc: 'Sai da nervura central entre duas secundárias, na mesma direção delas, porém mais fina e mais curta: perde-se na lâmina antes de chegar à margem.' },
  tertiary: { title: 'Nervura terciária', sub: 'Retículo de 3ª ordem', desc: 'Liga as secundárias vizinhas em um retículo. Dentro das malhas que ela forma, nervuras ainda menores fecham as aréolas (~0,25 mm, ou cerca de 16 por mm², como medido em folhas de limoeiro). Dentro delas algumas nervuras terminam livres, em média uma por aréola. São essas nervuras miúdas que fazem quase toda a rede: em angiospermas elas respondem por mais de 80% do comprimento total de nervura da folha. No desenho, quase toda a lâmina fica a menos de 0,2 mm de alguma nervura.' },
  gland: { title: 'Glândula de óleo', sub: 'Cavidade secretora · ponto translúcido', desc: 'Cavidades de ~0,11–0,17 mm cheias de óleo essencial, espalhadas por toda a lâmina (~2 por mm², como contado em folhas de limoeiro), logo abaixo da epiderme. Contra a luz aparecem como pontos claros (folhas "pontuado-translúcidas", marca das Rutáceas). Ao amassar a folha elas se rompem e liberam o aroma cítrico. A formação delas depende de genes ligados à forma da folha: em Citrus, o LMI1, que também controla o recorte da margem, é necessário para que as glândulas se formem.' },
  margin: { title: 'Margem', sub: 'Borda da lâmina · inteira a levemente crenulada', desc: 'A margem é quase inteira, com ondulações rasas e arredondadas (crenulações) que mal se notam, um pouco mais marcadas perto do ápice, e uma glândula de óleo em cada reentrância.' },
  petiole: { title: 'Pecíolo', sub: '~1,3 cm', desc: 'Liga a lâmina ao ramo e leva os feixes vasculares da folha. No limão-cravo é estreitamente alado.' },
  wing: { title: 'Ala do pecíolo', sub: 'Pecíolo estreitamente alado', desc: 'Expansões laminares estreitas (~1–1,5 mm) dos lados do pecíolo. A largura das alas é um caráter usado para distinguir espécies de Citrus: largas na laranja-azeda e no pomelo, estreitas no limão-cravo e na tangerina.' },
  articulation: { title: 'Articulação', sub: 'Junta entre pecíolo e lâmina', desc: 'Constrição onde a lâmina se prende ao pecíolo. Indica que a folha é composta (unifoliolada): a lâmina é um folíolo e pode se soltar ali.' },
  twig: { title: 'Ramo jovem', sub: 'Caule verde, fotossintetizante', desc: 'Ramos novos de Citrus são verdes e angulosos e também fazem fotossíntese. As folhas se inserem alternadas, uma por nó.' },
  thorn: { title: 'Espinho axilar', sub: 'Ramo modificado', desc: 'Na axila das folhas há um espinho, que é um ramo modificado. O limão-cravo é uma planta espinhenta.' },
  bud: { title: 'Gema axilar', sub: 'Broto dormente', desc: 'Ao lado do espinho, na axila da folha, fica uma gema dormente, que pode originar um ramo ou flores. O espinho já é um ramo modificado: não nasce dela.' },
});

// what the tissue layers of the section are
export const LAYER_TEXT = trAll({
  cuticle: 'Película de cutina e ceras sobre a epiderme, que dá o brilho da folha. Na laranja-azeda tem só ~1 µm, uma das mais finas entre as espécies medidas, e engrossa em folhas a pleno sol. Quem segura a água são as ceras: sem elas, a cutícula isolada deixa passar água ~140 vezes mais depressa.',
  epi: 'Camada única de células sem cloroplastos, transparentes: a luz passa direto para o mesofilo. Guarda pouco cálcio; logo abaixo dela ficam idioblastos com cristais de oxalato de cálcio.',
  pal1: 'Células em coluna, perpendiculares à superfície, apertadas lado a lado. É a camada mais iluminada e a mais rica em cloroplastos.',
  pal2: 'Segunda camada de paliçádico, de células um pouco mais curtas. Junto com a primeira concentra a maior parte da fotossíntese da folha.',
  spongy: 'Células irregulares e frouxas com grandes espaços de ar entre elas. É por esses espaços que o CO₂ dos estômatos se difunde até as células, e por onde saem o O₂ e o vapor de água.',
  epiAb: 'Epiderme inferior, com os estômatos (~400/mm² em limão-cravo): poros controlados por células-guarda. Sobre cada um fica uma câmara subestomática.',
  cuticleAb: 'Cutícula da face inferior, desenhada mais fina que a de cima (estimativa).',
});
