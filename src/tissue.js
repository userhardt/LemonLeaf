// Micrometre scale: a block of the leaf's tissue placed under the view, opened from above, and the
// palisade cell in focus with its organelles.
//
// Block frame (µm): x and z in the plane of the lamina, y along the leaf normal (adaxial up, 0 on the
// mid-surface). Zooming in peels the block from the top like a stepped paradermal section: four
// terraces side by side, each at its own depth, show the upper epidermis, the palisade, the spongy
// mesophyll and the lower epidermis with its stomata. Cells are never sliced vertically: each belongs
// whole to one terrace, so the steps between them are made of intact cells.
//
// An opened cell is built from its own outline: the cut wall, the cytoplasm, the chloroplasts (thin
// plates that follow the wall) and the vacuole one looks into. Shapes and sizes follow the light and
// electron micrographs of Citrus leaves listed in the README.
// The veins that cross the block are the leaf model's (major veins and the areole network) and the
// glands are its glands, so the block continues the leaf seen just before.
import { trAll } from './i18n.js';
import * as THREE from 'three';
import { Rng, jitterTable, JIT_N } from './rng.js';
import { leafModel, thickness, minorAllowed, AREOLE, MINOR_R } from './leafmodel.js';
import { cellMaterial, membraneMaterial, nucleusMaterial, xylemMaterial, DEPTH_LIGHT, OPENED } from './cellshaders.js';
import { CHL_AX } from './plastid.js';
import { buildVein } from './vein.js';
import { buildGland } from './gland.js';
import { dayAt, HOUR0, PORE, SICK } from './day.js';
import {
  TAU, angDiff, Mesher, voronoiOutline, ovalOutline, shell, columnRows, ovoidRows, ring, ellipseCap,
  plateBody, plateCap, plastidGeometry, golgiGeometry, tubes as tubeMesh, guardPair, placeAlong,
} from './cellgeo.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const UP = new V3(0, 1, 0);
export const BLOCK_W = 420, BLOCK_D = 420;   // square block, seen from above
const { abs, min, max, sqrt, PI, sin, cos, hypot, floor, round, atan2, exp } = Math;

// Contact occlusion of the cell wall seen from inside. A patch of wall right beside a plastid or the
// nucleus sees less of the open cell than bare wall does, so it darkens; without this every organelle
// looked pasted onto a flat wall. The footprint metric is the same one the tonoplast drape uses, only
// with a wider and softer kernel, because what shows is the halo JUST OUTSIDE each body - directly
// behind it the wall is hidden anyway. It is baked once per vertex while the shell is being pushed, so
// it costs nothing per frame; and unlike screen-space AO it does not care that this tissue is
// translucent and built in layers, which is exactly why screen-space AO was rejected in round 30.
function wallAO(o, plates, nuc, nucY) {
  return (x, y, z) => {
    const a = atan2(z - o.cz, x - o.cx), r = max(1, o.rad(a) - 0.5);
    let s = 0;
    for (const p of plates) {
      const u = angDiff(a, p.a0) * r / (p.hl * 1.12 + 0.3), v = (y - p.y0) / (p.hw * 1.12 + 0.3);
      s += exp(-(u * u + v * v) * 2.2);
    }
    if (nuc !== null && nuc !== undefined) {                     // one big body, not a thin plate
      const u = angDiff(a, nuc) * r / 3.9, v = (y - nucY) / 4.5;
      s += 2.2 * exp(-(u * u + v * v) * 2.2);
    }
    return 1 / (1 + 0.62 * s);
  };
}

export const CELL_TYPES = trAll({
  epidermis: { pt: 'Célula da epiderme adaxial', color: [0.85, 0.9, 0.78], desc: 'Camada única de células tabulares, sem cloroplastos (quase todo o volume é vacúolo), coberta por uma cutícula fina de cutina e ceras, que reduz muito a perda de água. Como é transparente, deixa a luz chegar ao paliçádico.' },
  crystal: { pt: 'Cristal de oxalato de cálcio (idioblasto)', color: [0.95, 0.97, 1.0], desc: 'Cristal prismático único, dentro de uma célula especializada (idioblasto cristalífero). No limão-rugoso, parente próximo do limão-cravo, idioblastos grandes ficam logo abaixo da epiderme de cima e outros menores sob a de baixo; muitas vezes um idioblasto com cristal fica ao lado de outro sem cristal, rico em potássio. A folha de Citrus junta muito cálcio, quase todo dissolvido nos vacúolos do paliçádico e do lacunoso; a epiderme e a bainha das nervuras ficam com pouco, o que provavelmente protege os sinais que controlam os estômatos. O cristal é mais um depósito desse cálcio e pode servir de defesa contra herbívoros. Aqui ele aparece logo abaixo da epiderme de cima, no alto do paliçádico, e se vê através dela.' },
  palisade: { pt: 'Célula do parênquima paliçádico', color: [0.25, 0.62, 0.18], desc: 'Células colunares e estreitas, perpendiculares à superfície, em 2–3 camadas muito compactas. Entre elas só há ar nos cantos, onde três células se encontram: por esses canais o CO₂ se difunde. Cada uma tem dezenas de cloroplastos em forma de placa curva, colados à parede numa camada quase contínua.' },
  spongy: { pt: 'Célula do parênquima lacunoso', color: [0.42, 0.66, 0.28], desc: 'Células largas e achatadas, de ~35 × 19 µm, unidas em cadeias que contornam grandes espaços de ar. Em limão-cravo diploide elas foram medidas com 518 ± 32 µm² de área no corte, quase o dobro das do paliçádico (263 ± 10 µm²): no lacunoso as células são as maiores, não as menores. São achatadas porque o lacunoso tem de oito a dez camadas, e célula redonda desse tamanho não caberia nelas; achatada, a célula ainda põe mais parede diante do ar. Por esses espaços o CO₂ que entra pelos estômatos chega a todas as células, e o O₂ e o vapor de água saem.' },
  epidermisAb: { pt: 'Célula da epiderme abaxial', color: [0.8, 0.88, 0.72], desc: 'Células poligonais de parede reta, dispostas em fileiras alongadas, com os estômatos entre elas. Em folha fresca de limoeiro foram medidas com 13,8–44,9 µm de comprimento por 6,9–13,8 µm de largura: não são menores que as da face de cima, são mais variáveis. A folha de Citrus é hipoestomática: os estômatos estão só na face de baixo.' },
  guard: { pt: 'Células-guarda do estômato', color: [0.5, 0.78, 0.36], desc: 'Par de células em forma de rim que abre e fecha o poro (ostíolo), vistas aqui por dentro da folha. Sob luz azul bombeiam H⁺ para fora e acumulam K⁺, ganham água por osmose, incham e o poro se abre. Têm cloroplastos. Acima fica a câmara subestomática, ligada aos espaços de ar do lacunoso.' },
  callose: { pt: 'Calose', color: [0.66, 0.78, 0.84], desc: 'Açúcar em cadeia (β-1,3-glucano) que a planta deposita nos poros das placas crivadas quando o floema é atacado. No greening ela estreita os poros e se acumula também nas paredes do tubo. A cor azulada é ilustrativa.' },
  bacterium: { pt: 'Bactéria do greening', color: [0.75, 0.29, 0.58], desc: 'Candidatus Liberibacter asiaticus, que vive nos tubos crivados. Tem formas arredondadas, de até ~1 µm, e formas alongadas e finas, que conseguem passar pelos poros. A cor e a quantidade são ilustrativas.' },
  companion: { pt: 'Célula companheira', color: [0.55, 0.5, 0.28], desc: 'Estreita, de citoplasma denso, cheia de mitocôndrias. É irmã do elemento de tubo crivado ao lado, que perdeu o núcleo: a companheira o mantém vivo e troca açúcar com ele por plasmodesmos.' },
  sieve: { pt: 'Tubo crivado', color: [0.8, 0.78, 0.6], desc: 'Fila de células vivas sem núcleo nem vacúolo, ligadas por placas crivadas, paredes cheias de poros. A seiva doce corre por dentro delas, empurrada pela pressão: onde o açúcar entra, a água vai atrás por osmose.' },
  parenchyma: { pt: 'Parênquima vascular', color: [0.5, 0.56, 0.34], desc: 'Células vivas entre os vasos e os tubos crivados. Guardam reservas e passam água e açúcar de um lado para o outro. Entre o xilema e o floema há uma faixa de células achatadas, o câmbio.' },
  sheath: { pt: 'Bainha do feixe vascular', color: [0.66, 0.78, 0.5], desc: 'Anel de células parenquimáticas que envolve o feixe vascular das nervuras, entre o mesofilo, que produz açúcar, e o floema, que o exporta.' },
  xylem: { pt: 'Xilema (elementos traqueais)', color: [0.92, 0.88, 0.66], desc: 'Células mortas de paredes lignificadas, com espessamentos em hélice ou anel, que trazem água e sais minerais da raiz. Fica voltado para a face adaxial do feixe. Quase toda a água que chega aqui sai pelos estômatos (transpiração); uma parte mínima é quebrada no fotossistema II.' },
  phloem: { pt: 'Floema (tubos crivados e células companheiras)', color: [0.62, 0.66, 0.7], desc: 'Tecido vivo que exporta os açúcares da fotossíntese (sobretudo sacarose) para o resto da planta. Fica voltado para a face abaxial do feixe.' },
  gland: { pt: 'Glândula de óleo (cavidade secretora)', color: [0.96, 0.88, 0.45], desc: 'Cavidade cheia de óleo essencial (monoterpenos, como limoneno), revestida por várias camadas concêntricas de células epiteliais achatadas, que o secretam. São os pontos translúcidos vistos contra a luz e a origem do cheiro da folha amassada.' },
  epithelium: { pt: 'Epitélio secretor', color: [0.62, 0.6, 0.3], desc: 'Camadas de células achatadas, de parede muito fina, em volta da cavidade. Em Citrus são 3 a 5 camadas. Fabricam o óleo em plastídios sem clorofila (leucoplastos). Como ele passa das células para a cavidade ainda não se sabe. Em volta há outras 3 a 5 camadas, a bainha: células parecidas, de parede mais grossa, com pequenos cloroplastos.' },
  oil: { pt: 'Óleo essencial', color: [0.92, 0.74, 0.2], desc: 'Mistura de terpenos, sobretudo monoterpenos como o limoneno. Dá o cheiro da folha amassada e afasta muitos insetos e fungos. Como não se mistura com a água das células, fica guardado fora delas, na cavidade.' },
  chloroplast: { pt: 'Cloroplasto', color: [0.2, 0.55, 0.12], desc: 'Placa curva de ~5 µm de comprimento e ~1,5 µm de espessura, encostada na parede. No corte aparecem os grana (pilhas escuras), os tilacoides do estroma (linhas), grãos de amido (claros) e plastoglóbulos (gotas de lipídio, âmbar). Os cloroplastos se movem com a luz: na fraca, se juntam nas paredes voltadas para ela; na forte, deslizam para as paredes paralelas aos raios e fazem sombra uns aos outros, o que reduz o dano. Quem sente a luz azul forte é a fototropina 2, e filamentos curtos de actina na borda da frente puxam o cloroplasto, a até ~1–1,5 µm por minuto. Isso foi medido em arabidopsis e samambaias, não em Citrus. Aqui, nas células em volta da célula em foco, os cloroplastos do fundo ficam deitados nele no começo da manhã, no fim da tarde e à noite, e vão para o pé das paredes laterais quando o sol fica forte. É onde acontece a fotossíntese: continue o zoom para entrar em um.' },
  wall: { pt: 'Parede celular', color: [0.8, 0.83, 0.62], desc: 'Parede primária de celulose, hemiceluloses e pectina, com ~0,5 µm: em tangerina foram medidos 0,51 µm, das paredes mais grossas entre quinze espécies, e é por aí que o CO₂ tem de passar — parte do motivo de a fotossíntese de Citrus esbarrar na difusão. A linha mais escura no contato entre duas células é a lamela média, que as cola; ali também passam os plasmodesmos, canais de ~50 nm que ligam os citoplasmas. O CO₂ se dissolve na água que molha a parede e a atravessa por difusão.' },
  vacuole: { pt: 'Vacúolo central', color: [0.62, 0.78, 0.8], desc: 'Ocupa a maior parte da célula (~70–80% do volume em folhas medidas de cevada e espinafre) e é limitado pelo tonoplasto. Guarda água, íons, ácidos orgânicos, açúcares e compostos fenólicos (as gotas escuras), e mantém o turgor que aperta o citoplasma e os cloroplastos contra a parede, perto do CO₂. Nas folhas de Citrus é também onde fica a maior parte do cálcio, dissolvido.' },
  nucleus: { pt: 'Núcleo', color: [0.6, 0.54, 0.66], desc: 'Contém o genoma (2n = 18 cromossomos em Citrus). O vacúolo o achata contra a parede. O envelope duplo tem poros; a cromatina densa se junta na periferia e o nucléolo, mais escuro, fabrica as subunidades dos ribossomos. A maior parte das proteínas do cloroplasto é codificada aqui.' },
  mitochondrion: { pt: 'Mitocôndria', color: [0.75, 0.46, 0.25], desc: 'Ovais de ~0,7–1 µm, encostadas nos cloroplastos, com a membrana interna dobrada em cristas. Além da respiração, participam da fotorrespiração: convertem glicina em serina e soltam CO₂, que os cloroplastos vizinhos podem recapturar. Derivam pelo citoplasma a ~1 µm/s.' },
  peroxisome: { pt: 'Peroxissomo', color: [0.7, 0.65, 0.33], desc: 'Organela de ~0,5–1 µm, quase sempre colada a um cloroplasto e a uma mitocôndria. Recebe o glicolato produzido quando a RuBisCO fixa O₂ em vez de CO₂ e o transforma em glicina; a catalase, às vezes em cristal, destrói o H₂O₂ formado.' },
  golgi: { pt: 'Complexo de Golgi (dictiossomo)', color: [0.84, 0.55, 0.62], desc: 'Pilha de cisternas achatadas de ~1 µm. Finaliza proteínas e polissacarídeos e os despacha em vesículas para a parede e o vacúolo. Uma célula vegetal tem muitas pilhas separadas, que circulam junto do retículo.' },
  er: { pt: 'Retículo endoplasmático', color: [0.8, 0.68, 0.58], desc: 'Rede contínua de túbulos e cisternas na camada fina de citoplasma, ligada ao envelope do núcleo. Fabrica proteínas e lipídios; com ribossomos presos, é o retículo rugoso.' },
  cytoplasm: { pt: 'Citoplasma', color: [0.5, 0.57, 0.33], desc: 'Camada fina entre a parede e o vacúolo, ~5–9% do volume da célula. Nela ficam as organelas, os ribossomos e o citoesqueleto de actina que as move. Aqui a triose-fosfato que sai do cloroplasto vira sacarose, o açúcar exportado pelo floema.' },
});

// depths (µm from the adaxial surface) of the cell layers
const D_EPI = [1.5, 18.5], D_PAL = [[19, 54], [54, 88]], D_SPO = 92;
const WIN = 205;                              // radius of the block that the window can show

const _p = [], _q = [];
const _b = new THREE.Matrix4(), _m = new THREE.Matrix4(), _t = new V3(), _n = new V3(), _w = new V3(), _c = new V3(), _r = new Q4(), _r2 = new Q4();

// ------------------------------------------------------------------ the scene
export class TissueScene {
  constructor() {
    this.unit = 1e-6;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1e6);
    this.scene.add(this.camera);
    this.scene.add(new THREE.HemisphereLight(0xf6f8ec, 0x4a5a38, 1.7));
    const sun = new THREE.DirectionalLight(0xfff4dc, 1.7);   // sunlight onto the adaxial face
    sun.position.set(0.35, 1, 0.45);
    this.scene.add(sun);
    const head = new THREE.DirectionalLight(0xffffff, 0.8);
    head.position.set(-0.3, 0.5, 1);
    this.camera.add(head);
    // one horizontal plane per terrace (0 upper epidermis, 1 palisade, 2 spongy, 3 lower epidermis): keeps y <= cut
    this.planes = [0, 1, 2, 3].map(() => new THREE.Plane(new V3(0, -1, 0), 1e4));
    this.uCut = [0, 1, 2, 3].map(() => ({ value: 1e4 }));
    this.uLit = DEPTH_LIGHT;
    this.peel = 0;
    this.animate = true;
    this.setDay(dayAt(HOUR0));
    this.mats = [];
    this.dispose();
    this.info = null;
  }

  mat(m, zone = -1) { m.clippingPlanes = zone >= 0 ? [this.planes[zone]] : []; this.mats.push(m); return m; }
  add(geo, mat, type, parent = this.group) {
    const m = new THREE.Mesh(geo, mat);
    m.userData.type = type; m.frustumCulled = false;
    parent.add(m);
    if (type) this.pickables.push(m);
    return m;
  }
  inst(geo, mat, list, type, parent = this.group) {
    if (!list.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((mm, i) => im.setMatrixAt(i, mm));
    im.userData.type = type; im.frustumCulled = false;
    parent.add(im);
    if (type) this.pickables.push(im);
    return im;
  }

  // origin (leaf mm) of the block, the leaf directions of its x and z axes, and the lamina there
  build(where) { const g = this.buildSteps(where); while (!g.next().done); return this.info; }
  // the same, in short steps, so that the caller can spread the work over many frames
  *buildSteps(where) {
    this.dispose();
    const rng = new Rng(7 + Math.round(where.x * 13 + where.y * 7));   // the same block for the same place
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.where = where;
    const th = thickness(where.x, where.y);
    const TOP = th[0] * 1000, BOT = -th[1] * 1000, T = TOP - BOT;
    this.TOP = TOP; this.BOT = BOT;
    const W = BLOCK_W, hw = W / 2;
    const eL = where.eL, mL = where.mL;
    this.toLeaf = (bx, bz) => [where.x + (eL[0] * bx + mL[0] * bz) * 1e-3, where.y + (eL[1] * bx + mL[1] * bz) * 1e-3];
    this.fromLeaf = (x, y) => { const dx = (x - where.x) * 1e3, dy = (y - where.y) * 1e3; return [dx * eL[0] + dy * eL[1], dx * mL[0] + dy * mL[1]]; };
    const yOf = (depth) => TOP - depth;   // depth from the adaxial surface -> block y

    // ---- terraces: cut height of each and the wavy borders between them, along x
    // around an opened vein (along x) the two deeper cuts lie side by side, through its xylem (z < 0)
    // and its phloem (z > 0)
    const vein = where.vein, open = where.gland, spot = vein || open, vR = vein ? vein.r * 1000 : 0, vY = yOf(T * 0.47);
    const CUT = this.cutY = vein ? [yOf(11), yOf(30), vY + vR * 0.30, vY - vR * 0.34] : [yOf(11), yOf(30), yOf(open ? 17 + open.r * 1000 + 9 : min(122, T - 62)), BOT + 9.5];
    const oR = open ? open.r * 1000 : 0, b01 = vein ? -122 : open ? -oR - 78 : -84, b12 = vein ? -72 : open ? -oR - 24 : 52, b23 = open ? oR + 52 : 106, wavy = (z, s) => 7 * sin(z / 31 + s) + 3.5 * sin(z / 11 + 2 * s);
    const zoneOf = (x, z) => (x < b01 + wavy(z, 1) ? 0 : x < b12 + wavy(z, 2.3) ? 1 : vein ? (z < 0 ? 2 : 3) : x < b23 + wavy(z, 4.1) ? 2 : 3);

    // ---- what crosses the block: veins (tubes in block coordinates) and glands (spheres)
    const M = leafModel();
    const tubes = [];   // { a: V3, b: V3, r }
    const corners = [[-hw - 60, -hw - 60], [hw + 60, -hw - 60], [hw + 60, hw + 60], [-hw - 60, hw + 60]].map(([bx, bz]) => this.toLeaf(bx, bz));
    const lx0 = min(...corners.map(c => c[0])), lx1 = max(...corners.map(c => c[0])), ly0 = min(...corners.map(c => c[1])), ly1 = max(...corners.map(c => c[1]));
    const S = M.segIndex.segs;
    for (const k of M.segIndex.inBox(lx0, ly0, lx1, ly1)) {
      const o = k * 6;
      if (S[o + 5] === 0) continue;
      const [ax, az] = this.fromLeaf(S[o], S[o + 1]), [bx, bz] = this.fromLeaf(S[o + 2], S[o + 3]);
      const r = S[o + 4] * 1000, dv = r > 45 ? T * 0.47 : min(T * 0.5, 88 + r * 0.85);
      tubes.push({ a: new V3(ax, yOf(dv), az), b: new V3(bx, yOf(dv), bz), r, order: S[o + 5] });
    }
    // the areole network: exact Voronoi edges of the shared seeds (same as the shader's minorVein)
    for (const e of voronoiEdges(lx0, ly0, lx1, ly1)) {
      if (!minorAllowed((e[0] + e[2]) / 2, (e[1] + e[3]) / 2)) continue;
      const [ax, az] = this.fromLeaf(e[0], e[1]), [bx, bz] = this.fromLeaf(e[2], e[3]), r = MINOR_R * 1000;
      tubes.push({ a: new V3(ax, yOf(88 + r * 0.9), az), b: new V3(bx, yOf(88 + r * 0.9), bz), r, order: 4 });
    }
    const inBlock = [];
    for (const t of tubes) { const c = clipSeg(t.a, t.b, -hw, hw, -hw, hw); if (c) inBlock.push({ ...t, a: c[0], b: c[1] }); }
    if (vein) {                                                          // its own straight bundle replaces the model's segments
      const keep = inBlock.filter(t => t.order === 4 || max(abs(t.a.z), abs(t.b.z)) > vR * 0.9);
      inBlock.length = 0; inBlock.push(...keep, { a: new V3(-hw - 20, vY, 0), b: new V3(hw + 20, vY, 0), r: vR, order: 1, main: true });
    }
    this.tubes = inBlock;
    const glands = this.glands = [];
    for (const gl of M.glandIndex.inBox(lx0, ly0, lx1, ly1)) {
      const [bx, bz] = this.fromLeaf(gl.x, gl.y), r = gl.r * 1000;
      if (bx < -hw - r || bx > hw + r || bz < -hw - r || bz > hw + r || (vein && abs(bz) < vR + r + 4)) continue;
      glands.push({ c: new V3(bx, yOf(gl.side > 0 ? 17 + r : T - 14 - r), bz), r, side: gl.side });
    }
    const inGland = (p, pad) => glands.some(q => hypot(p.x - q.c.x, p.y - q.c.y, p.z - q.c.z) < q.r + pad);
    const tubeGrid = new Map(), TG = 40;
    for (const t of inBlock) {
      const x0 = floor((min(t.a.x, t.b.x) - t.r - 20) / TG), x1 = floor((max(t.a.x, t.b.x) + t.r + 20) / TG);
      const z0 = floor((min(t.a.z, t.b.z) - t.r - 20) / TG), z1 = floor((max(t.a.z, t.b.z) + t.r + 20) / TG);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; if (!tubeGrid.has(k)) tubeGrid.set(k, []); tubeGrid.get(k).push(t); }
    }
    const nearTube = (p, pad) => !!tubeGrid.get(floor(p.x / TG) + ',' + floor(p.z / TG))?.some(t => segDist(p, t.a, t.b) < t.r + pad);

    // ---- meshers, one per material and terrace
    const K = {};
    const mesher = (kind, zone) => (K[kind + zone] ||= Object.assign(new Mesher(kind === 'chlcap', kind === 'lining'), { kind, zone }));
    // a jittered hexagonal grid of cell centres, and the neighbours of each
    const jitterGrid = (sp, jit, keep) => {
      const pts = new Map(), out = [];
      let j = 0;
      for (let z = -hw; z < hw; j++, z += sp * 0.866) {
        let i = 0;
        for (let x = -hw + (j % 2) * sp / 2; x < hw; i++, x += sp) {
          const p = { x: x + rng.range(-jit, jit) * sp, z: z + rng.range(-jit, jit) * sp, i, j };
          if (keep && !keep(p)) continue;
          pts.set(i + ',' + j, p); out.push(p);
        }
      }
      const nb = (p) => {
        const s = p.j % 2 ? 0 : -1, L = [];
        for (const [a, b] of [[-1, 0], [1, 0], [s, -1], [s + 1, -1], [s, 1], [s + 1, 1], [0, -2], [0, 2], [s - 1, -1], [s + 2, -1], [s - 1, 1], [s + 2, 1]]) { const q = pts.get((p.i + a) + ',' + (p.j + b)); if (q) L.push(q); }
        return L;
      };
      return { out, nb };
    };
    // a nucleus cut open, flattened against the wall at angle a
    const nucCap = (o, zone, a, ins, y, k = 1, w = 2.4, t = 1.45) => {
      o.at(a, ins, k, _q);
      ellipseCap(mesher('orgcap', zone), _q[0], y, _q[1], -_q[3] * w, _q[2] * w, _q[2] * t, _q[3] * t, rng.next(), 0);
    };

    // An opened cell: the section at height y (outline scaled by k there) and the inside below it.
    // opt: wall and T (thickness of the wall and of the plastids), rowsIn (rows of the inside for an
    // inset), skip (places taken by the nucleus). Returns the plastids that the cut opens.
    const openCell = (o, zone, y, k, opt) => {
      // wall 0.5 µm: measured in mandarin mesophyll, 0.51 +- 0.07 µm, among the thickest of fifteen
      // species and part of why CO2 reaches the chloroplast so poorly in Citrus (Tomas et al. 2013, README)
      const { wall = 0.5, T: tc = 1.45, seg = 24, seed, rowsIn, detail = false } = opt;
      // where it touches a neighbour plasmodesmata cross the wall
      ring(mesher('wallcap', zone), o, y, k, 0, wall, seg * 2, seed, (a) => (o.rad(a) < o.mean * 1.015 ? 1 : 0));
      ring(mesher('cyt', zone), o, y - 0.03, k, wall, wall + tc * 0.62, seg, seed, 0);
      const per = o.per * k - TAU * (wall + tc * 0.4), n = max(3, round(per / 4.75)), rot = opt.rot ?? rng.range(0, TAU);
      const plates = [], cm = mesher('chlcap', zone);
      for (let i = 0; i < n; i++) {
        const c = { a0: rot + (i + rng.range(-0.05, 0.05)) / n * TAU, y0: y + rng.range(-0.9, 0.6), hl: per / n * 0.5 * rng.range(0.82, 0.97), hw: rng.range(1.5, 1.9), T: tc * rng.range(0.8, 1.15), in0: wall + 0.1, k, seed: rng.next() };
        if (opt.skip?.(c.a0, c.y0)) continue;
        plateCap(cm, o, c, y, detail ? 22 : 9);
        plates.push(c);
      }
      if (rowsIn) shell(mesher('bowl', zone), o, rowsIn(wall + tc * 0.95), seg, seed, opt.round ? 0 : max(3, round(o.per / 4.6)), true);
      return plates;
    };

    // ---- upper epidermis: flat polygonal cells, transparent. Under some of them, at the top of the
    // palisade, a crystal idioblast (Storey & Leigh 2004): only under the first step, where the
    // epidermis is the clear layer it is seen through
    const crystals = [], IDIO = { r: 8.4, d: D_PAL[0][0] + 9.5, h: 9 };
    {
      const { out, nb } = jitterGrid(16, 0.2);
      for (const p of out) {
        yield;
        const zone = zoneOf(p.x, p.z);
        if (hypot(p.x, p.z) > WIN || zone === 3 || (vein && zone === 2)) continue;
        const o = voronoiOutline(p.x, p.z, nb(p), 26, 0.992, 12), seed = rng.next();
        const y0 = yOf(D_EPI[1] + rng.range(-1, 0.6)), y1 = yOf(D_EPI[0]);
        shell(mesher('outerClear', zone), o, columnRows(y0, y1, 0, 1.4, 1), 14, seed, 0, false, true);
        if (zone !== 0) continue;
        ring(mesher('wallcap', 0), o, CUT[0], 1, 0, 0.55, 28, seed, 0.6);
        shell(mesher('clear', 0), o, columnRows(y0, y1, 0.55, 1.4, 1, CUT[0]), 14, seed, 0, true);
        ring(mesher('cyt', 0), o, CUT[0] - 0.03, 1, 0.55, 0.85, 20, seed, 0);
        if (rng.next() < 0.085) {
          const s = rng.range(3.2, 4.2);
          if (!inGland({ x: p.x, y: yOf(IDIO.d), z: p.z }, IDIO.r + 3) && p.x < b01 + wavy(p.z, 1) - IDIO.r - 4 && hypot(p.x, p.z) < WIN - IDIO.r
            && !crystals.some(c => hypot(c.x - p.x, c.z - p.z) < 2 * IDIO.r + 1)) crystals.push({ x: p.x, z: p.z, s, seed });
        }
        else if (rng.next() < 0.4) nucCap(o, 0, rng.range(0, TAU), 2.4, CUT[0]);
      }
    }
    const cryGeo = new THREE.CylinderGeometry(1, 1, 1, 4, 1).toNonIndexed(); cryGeo.computeVertexNormals();
    // drawn after the clear layers above it (renderOrder), so that the crystal shines through them as in a cleared leaf
    const cryM = this.inst(cryGeo, this.mat(new THREE.MeshPhysicalMaterial({ color: 0xeaf2f4, emissive: 0x1c2224, roughness: 0.06, transparent: true, opacity: 0.9, clearcoat: 1 })),
      crystals.map(c => new THREE.Matrix4().compose(new V3(c.x, yOf(IDIO.d - 1), c.z), new Q4().setFromEuler(new THREE.Euler(0.5 + c.seed, c.seed * 6, 0.3)), new V3(c.s, c.s * 1.5, c.s * 0.8))), 'crystal');
    if (cryM) cryM.renderOrder = 2;
    const cuticle = this.add(new THREE.CircleGeometry(WIN, 64).rotateX(-PI / 2), this.mat(membraneMaterial(0xc8d8a8, 0.10, 0.3), 0), null);
    cuticle.position.y = TOP - 1;

    // ---- palisade: two layers of narrow columns packed side by side
    const FOC = { x: 0, z: 0 }, focal = {}, near = [];
    const count = { palisade: 0, spongy: 0, chl: 0 };
    const nucSkip = (o, nuc) => (nuc === null ? null : (a, y) => abs(angDiff(a, nuc)) * o.mean < 4.2 && abs(y - CUT[1] + 1) < 4.6);
    for (const [layer, [d0, d1]] of D_PAL.entries()) {
      const { out, nb } = jitterGrid(10.2, 0.14, (p) => {
        const c = new V3(p.x, yOf((d0 + d1) / 2), p.z);
        return !inGland(c, 6) && !nearTube(c, 5) && !(layer === 0 && crystals.some(q => hypot(q.x - p.x, q.z - p.z) < IDIO.r + 2.5));
      });
      // the crystal idioblasts: rounded, colourless cells, wider and shorter than the columns around them
      if (layer === 0) for (const c of crystals) {
        const o = ovalOutline(c.x, c.z, IDIO.r, IDIO.r * 0.92, c.seed * TAU, new Rng(1 + Math.floor(c.seed * 1e6)), 0.05, out.filter(q => hypot(q.x - c.x, q.z - c.z) < 22));
        shell(mesher('idio', 0), o, ovoidRows(yOf(IDIO.d), IDIO.h, 0, 10), 20, c.seed, 0);
      }
      if (spot) FOC.x = 1e5;                                             // no cell in focus here
      else if (layer === 0) {
        // the cell in focus: the one nearest to the middle of the block, a little larger than the others
        const f = out.reduce((a, b) => (hypot(b.x, b.z) < hypot(a.x, a.z) ? b : a));
        f.focal = true; FOC.x = f.x; FOC.z = f.z;
        for (const p of out) { const dx = p.x - f.x, dz = p.z - f.z, d = hypot(dx, dz), k = p === f ? 0 : 1.25 * Math.exp(-((d / 22) ** 2)) / d; p.x += dx * k; p.z += dz * k; }
      }
      const around = (p) => out.filter(q => q !== p && abs(q.x - p.x) < 19 && abs(q.z - p.z) < 19);
      for (const p of out) {
        count.palisade++;
        const d = hypot(p.x - FOC.x, p.z - FOC.z), zone = zoneOf(p.x, p.z);
        if (zone === 3 || hypot(p.x, p.z) > WIN || (layer === 1 && p.x < b12 - 34) || (vein && zone === 2)) continue;   // the second layer only shows at the step
        const o = voronoiOutline(p.x, p.z, d < 37 ? around(p) : nb(p), 11, p.focal ? 1 : rng.range(0.965, 1), 6.2), seed = rng.next();
        const y0 = yOf(d1 - rng.range(0.4, 2.4)), y1 = yOf(d0 + 0.5), nP = max(3, round(o.per / 4.6));
        count.chl += nP * 8;
        const det = d < 37 && layer === 0;                              // seen close up: organelles as bodies
        shell(mesher('outer', zone), o, columnRows(y0, y1, 0, 3, 2), det ? 32 : 14, seed, nP, false, true);
        if (p.focal) { Object.assign(focal, { o, y0, y1, seed }); continue; }
        if (zone !== 1 || layer !== 0) continue;
        if (vein && abs(p.z) < vR * 0.42) {                             // over a large vein: colourless columns up to the epidermis
          ring(mesher('wallcap', 1), o, CUT[1], 1, 0, 0.6, 28, seed, 0.6);
          shell(mesher('clear', 1), o, columnRows(y0, y1, 0.6, 3, 2, CUT[1]), 14, seed, 0, true);
          ring(mesher('cyt', 1), o, CUT[1] - 0.03, 1, 0.6, 0.9, 20, seed, 0);
          continue;
        }
        const nuc = rng.next() < (det ? 0.5 : 0.2) ? rng.range(0, TAU) : null;
        const plates = openCell(o, 1, CUT[1], 1, { seed, detail: det, skip: nucSkip(o, nuc), rowsIn: det ? null : (ins) => columnRows(y0, y1, ins, 3, 2, CUT[1]) });
        if (nuc !== null) nucCap(o, 1, nuc, 1.95, CUT[1] + 0.02);
        if (det) near.push({ o, y0, y1, seed, plates, nuc });
        yield;
      }
      yield;
    }
    // a dim floor closes the air channels of the palisade
    const floorX = b12 - (vein ? 36 : 22), floorM = this.add(new THREE.PlaneGeometry(floorX + hw, W).rotateX(-PI / 2), this.mat(new THREE.MeshBasicMaterial({ color: 0x0d1a08 })), null);
    floorM.position.set((floorX - hw) / 2, yOf(D_PAL[0][1] + 1.5), 0);

    // ---- spongy mesophyll: rounded cells joined in chains around air spaces. A smooth field decides
    // where the air is, so the spaces are wide and connected instead of random holes
    const stomata = [];
    // ~400 stomata per mm2 between the veins (Allario et al. 2011, Rangpur lime). CAREFUL: this grid is
    // HEXAGONAL - its rows are sp*0,866 apart - so ONE CELL TAKES 0,866*sp^2, not sp^2. Reading it as square
    // is what put 47,4 here, and 47,4 draws 462 per mm2: 15,5% over the measurement. 0,9/(0,866*50,9^2)
    // gives 400,6 per mm2. Convert every spacing in this file with the 0,866, never with sp^2 alone.
    for (const p of jitterGrid(50.9, 0.22).out) if (rng.next() < 0.9) stomata.push(new V3(p.x, BOT + 6.5, p.z));
    const f1 = [0, 1, 2].map(() => rng.range(0, 6));
    // The spongy cell is WIDE AND FLAT - ~35 um across by ~19 um tall - and that shape is what satisfies two
    // measurements at once, which neither a small round cell nor a large round one can do.
    //   AREA. In diploid Rangpur lime, the plant this project draws, the lacunar cells measure 518 +- 32 um2
    //   in cross-section against 263 +- 10 um2 for the palisade (Allario et al. 2011, README): in the spongy
    //   tissue the cells are the BIGGER ones, by about two to one. Until round 31 the model had that ratio
    //   upside down, at 0.62. What is trusted there is the ratio, not either number alone - it comes out at
    //   1.97 in one set of plants and 2.12 in the other, and being a ratio it holds whichever column of that
    //   paper is the diploid. Sectioning bias cuts the same way for both cell types, so it cannot explain a
    //   reversal, and it makes 518 a floor. The palisade is left alone for that reason: 357 um2 in the model
    //   against a floor of 263 is what the bias predicts, so there is nothing there to correct.
    //   LAYERS. In Citrus x limon the spongy parenchyma has "eight to ten layers" and the palisade "two,
    //   rarely three" (Coutinho et al. 2026, README). A count survives the shrinkage of dried material the
    //   way a ratio survives calibration, which is why it is used here and that paper's sizes are not.
    //   WHY FLAT. Round 31 scaled the old round cell by 1,587 in every direction. That fixed the area and
    //   BROKE the layers: rows of 19,8 um left only 7 of them in the 132 um band, under the measured 8-10.
    //   Eight to ten layers of a 26 um round cell simply do not fit inside a 250 um leaf - the two sources
    //   only agree if the cell is flattened. Lobed, anisotropic spongy cells are also what is described in
    //   the literature (Borsuk et al. 2022, README), not spheres. Rows of 15,5 um now give 9 layers.
    const air = (x, y, z) => sin(x / 19.4 + f1[0] + 1.3 * sin(z / 34.7)) + sin(z / 21.4 + f1[1] + 1.2 * sin(y / 16.1)) + sin(y / 12.4 + f1[2] + 1.1 * sin(x / 30.6));
    // (around an opened vein the rows are set so that each cut goes through the middle of one)
    // max(1, ...): over a thin veinlet the span is only vR*0,64, about 8 um, and with rows this tall the
    // rounding would land on ZERO rows and make rowH infinite, emptying the spongy tissue there. With the
    // 12,5 of before round 31 it could not happen, so this guard is newer than the rest of the loop.
    const rowH = vein ? (CUT[2] - CUT[3]) / max(1, Math.round((CUT[2] - CUT[3]) / 15.5)) : 15.5;
    for (let y = vein ? CUT[2] + rowH * Math.floor((yOf(D_SPO) - 5 - CUT[2]) / rowH) : yOf(D_SPO) - 7; y > BOT + 19; y -= rowH) {
     const { out, nb } = jitterGrid(29, 0.2), kept = [];
     for (const p of out) {
      const c = new V3(p.x, y + rng.range(-3.1, 3.1), p.z);
      // the three clearances grew by the ~9 um the cell gained SIDEWAYS, so glands and veins stay as clear as before
      if (air(p.x, y, p.z) > 0.62 || inGland(c, 17) || nearTube(c, 15)) continue;
      // 18 and not the 24 that the cell's new width would suggest: the stomata sit on a 50,9 um grid, so a
      // 24 um radius around each would clear ~80% of the bottom row and leave the chamber opening onto
      // nothing. 18 keeps the chamber plainly open and the spongy tissue still closing over it.
      if (stomata.some(s => hypot(s.x - c.x, s.z - c.z) < 18 && c.y - s.y < 24)) continue;   // substomatal chamber
      p.c = c; kept.push(p);
     }
     for (const p of kept) {
      const c = p.c;
      count.spongy++;
      const zone = zoneOf(c.x, c.z);
      if (zone < 1 || c.x < b12 - 26) continue;                          // hidden under the palisade
      yield;
      // The ellipsoid is ~1,02*big across and, with the 0,553 below, only ~0,553*big tall - it used to be
      // 0,91*big, a near sphere. The cut through its middle therefore has ~pi*1,02*0,553*big2 of area, and
      // big ~17,1 puts that at 518 um2, the figure measured in this species, while the cell stands just
      // ~19 um tall so that 9 of them stack inside the band. A cell now spans ~35 um across by ~19 um tall.
      const big = rng.range(15.1, 19.2), o = ovalOutline(c.x, c.z, big * rng.range(1, 1.2), big * rng.range(0.88, 1), rng.range(0, PI), rng, 0.05, nb(p).filter(q => q.c)), h = big * rng.range(0.502, 0.612);
      const seed = rng.next(), yc = CUT[zone];
      if (zone >= 2 && c.y - h > yc + 24) continue;                      // gone with the peel
      shell(mesher('outer', zone), o, ovoidRows(c.y, h, 0, 9), 18, seed, 0);
      if (zone < 2 || abs(yc - c.y) > h * 0.82 || yc - c.y < 2.2 - h) continue;
      const k = ovoidRows(c.y, h, 0, 14, yc).at(-1).k;
      openCell(o, zone, yc, k, { seed, round: true, rowsIn: (ins) => ovoidRows(c.y, h, ins, 9, yc) });
      if (rng.next() < 0.3) nucCap(o, zone, rng.range(0, TAU), 1.9, yc + 0.02, k);
     }
    }
    // 83 and not the 26 of before: the chloroplasts line the wall, so their number per cell follows the
    // cell's SURFACE. Flattening does not just scale it - a 18,8 x 16,1 x 9,5 um ellipsoid has 2724 um2 of
    // surface against the old 856, a factor of 3,18, more than the 2,51 a plain 1,587x sphere would give,
    // because a flat cell carries more wall for its volume. That is also why spongy tissue is built this
    // way: it is the shape that puts the most wall against the air. Fewer, bigger cells with more plastids
    // each still leave less wall per volume, so the block's total falls - real anatomy, not an artefact.
    count.chl += count.spongy * 83;

    // ---- lower epidermis seen from inside the leaf, with the stomata
    if (!vein) {
      // 17.7 µm of grid. The grid is HEXAGONAL, so one cell takes 0,866*sp² and not sp²: that is 271 µm² a
      // cell, which is the 272 µm² measured on fresh lemon leaves (13.8-44.9 by 6.9-13.8 µm, Ogundare &
      // Saheed 2012, README), and 3685 cells per mm². After the ~16.5% dropped around the stomata, 3077 cells
      // against 400.6 stomata — a stomatal index of 11.5%, inside the 11.2-23.7% measured on the same leaves.
      // The old 16.5 came from reading the grid as SQUARE (16.5² = 272): it drew cells of 236 µm², 13% small.
      // The 12.5 and 10.5 below are the ellipse kept clear around each stoma, in µm, and nothing to do with it.
      const { out, nb } = jitterGrid(17.7, 0.2, (p) => !stomata.some(s => hypot((s.x - p.x) / 12.5, (s.z - p.z) / 10.5) < 1));
      for (const p of out) {
        if (p.x < b12 || glands.some(q => q.side < 0 && hypot(p.x - q.c.x, p.z - q.c.z, BOT + 9 - q.c.y) < q.r - 4)) continue;
        yield;
        const zone = max(2, zoneOf(p.x, p.z)), nbr = nb(p);
        // the guard cells count as neighbours: the cells around fit against them
        for (const s of stomata) if (hypot(s.x - p.x, s.z - p.z) < 22) { const a = Math.atan2(p.z - s.z, p.x - s.x); nbr.push({ x: 2 * (s.x + cos(a) * 8.8) - p.x, z: 2 * (s.z + sin(a) * 7.0) - p.z }); }
        const o = voronoiOutline(p.x, p.z, nbr, 24, 0.992, 14), seed = rng.next(), y0 = BOT + 2.5, y1 = BOT + 14;
        shell(mesher('outerClear', zone), o, columnRows(y0, y1, 0, 1.6, 1), 14, seed, 0, false, true);
        if (zone !== 3) continue;
        ring(mesher('wallcap', 3), o, CUT[3], 1, 0, 0.5, 28, seed, 0.6);
        shell(mesher('clear', 3), o, columnRows(y0, y1, 0.5, 1.6, 1, CUT[3]), 14, seed, 0, true);
        ring(mesher('cyt', 3), o, CUT[3] - 0.03, 1, 0.5, 0.8, 20, seed, 0);
        if (rng.next() < 0.35) nucCap(o, 3, rng.range(0, TAU), 2.2, CUT[3], 1, 2, 1.4);
      }
      const gm = new Mesher(), D = [], seen = stomata.filter(s => s.x > b12 + 4);
      for (const s of seen) guardPair(gm, s, rng, D);
      if (gm.n) {
        const geo = gm.geometry();
        geo.setAttribute('aO', new THREE.Float32BufferAttribute(D, 3));
        this.add(geo, this.mat(cellMaterial('guard', { value: BOT + 14 }, { roughness: 0.5 })), 'guard');
        // the pore opens onto the air under the leaf
        this.inst(new THREE.CircleGeometry(1, 24).rotateX(-PI / 2), this.mat(new THREE.MeshBasicMaterial({ color: 0x060a05 })), seen.map(s => new THREE.Matrix4().compose(new V3(s.x, BOT + 2.9, s.z), new Q4(), new V3(5.2, 1, 5.2))), null);
      }
      const far = (s) => hypot(s.x, s.z);
      this.stoma = seen.filter(s => zoneOf(s.x - 12, s.z) === 3 && far(s) < 146 && !glands.some(q => hypot(q.c.x - s.x, q.c.z - s.z) < q.r + 12)).sort((a, b) => far(a) - far(b))[0] || null;
      if (this.stoma) this.buildVapour(seen.filter(s => zoneOf(s.x, s.z) === 3), rng);
      // (wide, so that no empty space shows beyond the edge of the block, which looks smaller this deep)
      const under = this.add(new THREE.PlaneGeometry(1800, 3600).rotateX(-PI / 2), this.mat(new THREE.MeshBasicMaterial({ color: 0x2c3a1e })), null);
      under.position.set(b12 - 20 + 900, BOT + 1.2, 0);
    } else {
      const under = this.add(new THREE.PlaneGeometry(1800, 3600).rotateX(-PI / 2), this.mat(new THREE.MeshBasicMaterial({ color: 0x1a2610 })), null);
      under.position.set(b12 - 20 + 900, BOT + 8, 0);
    }

    // ---- vascular bundles: sheath of elongated cells, xylem above, phloem below; cut into short
    // pieces, so that each belongs to the terrace it crosses
    const sheath = [[], [], [], []], xyl = [[], [], [], []], phl = [[], [], [], []];
    const pieces = (a, b, list, r) => {
      const n = max(1, round(a.distanceTo(b) / 12));
      for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, i / n), q = a.clone().lerp(b, (i + 1) / n); if (vein && abs(p.z + q.z) / 2 < vR) continue; list[zoneOf((p.x + q.x) / 2, (p.z + q.z) / 2)].push(placeAlong(new THREE.Matrix4(), p, q, r, r)); }
    };
    for (const t of inBlock) {
      yield;
      if (t.main) continue;
      const dir = t.b.clone().sub(t.a), L = dir.length();
      if (L < 2) continue;
      dir.normalize();
      const u = new V3().crossVectors(dir, UP).normalize(), v = new V3().crossVectors(u, dir).normalize();   // v ~ up
      const at = (cu, cv) => u.clone().multiplyScalar(cu * t.r).addScaledVector(v, cv * t.r);
      const nRing = max(6, round(TAU * t.r / 9)), cellL = 26;
      for (let s = 0; s < L; s += cellL) for (let k = 0; k < nRing; k++) {
        const ang = (k + (floor(s / cellL) % 2) * 0.5) / nRing * TAU, off = at(cos(ang) * 0.83, sin(ang) * 0.83);
        const a = t.a.clone().addScaledVector(dir, s).add(off), b = t.a.clone().addScaledVector(dir, min(L, s + cellL - 1)).add(off);
        if (a.distanceTo(b) < 3 || (vein && abs(a.z + b.z) / 2 < vR)) continue;
        sheath[zoneOf((a.x + b.x) / 2, (a.z + b.z) / 2)].push(placeAlong(new THREE.Matrix4(), a, b, t.r * 0.17 + 1.9, t.r * 0.17 + 1.9, -t.r * 0.3));
      }
      const nx = t.order === 4 ? 3 : t.order === 3 ? 5 : 9, np = t.order === 4 ? 4 : t.order === 3 ? 7 : 12;
      const tr = new Rng(floor(t.a.x * 7 + t.a.z * 3));
      for (let i = 0; i < nx; i++) { const off = at(tr.range(-0.45, 0.45), tr.range(0.05, 0.5)); pieces(t.a.clone().add(off), t.b.clone().add(off), xyl, tr.range(1.6, 2.8) * (t.order < 4 ? 1.3 : 1)); }
      for (let i = 0; i < np; i++) { const off = at(tr.range(-0.45, 0.45), -tr.range(0.08, 0.5)); pieces(t.a.clone().add(off), t.b.clone().add(off), phl, tr.range(1.0, 1.7)); }
    }
    for (let z = 0; z < 4; z++) {
      this.inst(new THREE.CapsuleGeometry(1, 1, 3, 10).scale(1, 1 / 1.6, 1), this.mat(new THREE.MeshStandardMaterial({ color: 0x8ea463, roughness: 0.6, side: THREE.DoubleSide }), z), sheath[z], 'sheath');
      this.inst(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), this.mat(xylemMaterial(), z), xyl[z], 'xylem');
      this.inst(new THREE.CylinderGeometry(1, 1, 1, 8, 1), this.mat(new THREE.MeshStandardMaterial({ color: 0x9aa08e, roughness: 0.6, side: THREE.DoubleSide }), z), phl[z], 'phloem');
    }

    // ---- oil glands: the cavity opened by the cut, full of oil, lined by layers of flattened cells
    for (const q of glands) {
      const main = open && hypot(q.c.x, q.c.z) < 2, z = main ? 2 : zoneOf(q.c.x, q.c.z), h = CUT[z] - q.c.y;
      const s = this.add(new THREE.SphereGeometry(q.r, 40, 28), this.mat(new THREE.MeshStandardMaterial({ color: 0x8f9d56, roughness: 0.6, side: THREE.DoubleSide }), z), 'gland');
      s.position.copy(q.c);
      if (abs(h) > q.r - 3) continue;
      const rc = sqrt(q.r * q.r - h * h), m = mesher(main ? 'glandopen' : 'gland', z), sd = (q.c.x * 0.1) % 1, n = 72;
      const ic = m.v(q.c.x, CUT[z], q.c.z, 0, 1, 0, 0, 0, sd, rc), j0 = m.n;
      for (let j = 0; j <= n; j++) { const c = cos(j / n * TAU) * rc, d = sin(j / n * TAU) * rc; m.v(q.c.x + c, CUT[z], q.c.z + d, 0, 1, 0, c, d, sd, rc); }
      for (let j = 0; j < n; j++) m.I.push(ic, j0 + j + 1, j0 + j);
      if (main) this.opened = { c: q.c, r: q.r, yCut: CUT[2], rng };
    }

    // ---- the cell in focus and those next to it, with their organelles as bodies
    const body = mesher('chl', 1), lining = mesher('lining', 1);
    // the plastids of the wall below the cut, tier after tier
    const tiers = (cell, skip) => {
      const list = [], o = cell.o, nP = max(4, round((o.per - 3) / 4.75)), per = o.per - TAU * 0.9;
      for (let t = 1; t < 10; t++) {
        const y = CUT[1] - 0.4 - t * 3.75, rot = rng.range(0, TAU);
        if (y < cell.y0 + 2.6) break;
        for (let i = 0; i < nP; i++) {
          const c = { a0: rot + (i + rng.range(-0.06, 0.06)) / nP * TAU, y0: y + rng.range(-0.4, 0.4), hl: per / nP * 0.5 * rng.range(0.84, 0.97), hw: rng.range(1.55, 1.85), T: 1.45 * rng.range(0.85, 1.15), in0: 0.42, k: 1, seed: rng.next() };
          if (!skip?.(c.a0, c.y0)) list.push(c);
        }
      }
      return list;
    };
    const nucMat = this.mat(nucleusMaterial(), 1);
    const nucleusBody = (o, a, y) => {                                  // flattened against the wall
      o.at(a, 1.95, 1, _q);
      const m = this.add(new THREE.SphereGeometry(1, 32, 22), nucMat, 'nucleus');
      m.position.set(_q[0], y, _q[1]); m.scale.set(2.48, 3.2, 1.5);
      m.quaternion.setFromRotationMatrix(_b.makeBasis(_t.set(-_q[3], 0, _q[2]), UP, _w.set(-_q[2], 0, -_q[3])));
    };
    // the plastids on the floor of each cell move with the light (photorelocation): in the dark and in
    // weak light they lie on the floor, a wall that faces the light; in strong light they slide to the
    // foot of the side walls, parallel to the rays (avoidance: phototropin 2 and actin, Kong et al. 2013;
    // Wada 2016). Each one keeps two poses, and setDay() blends between them.
    const floorGeo = plastidGeometry(0.62), floorMat = this.mat(cellMaterial('chl', this.uCut[1], { roughness: 0.45 }));
    const moving = [];
    const mover = (o, y0, a) => {
      const off = o.rad(a) * 0.42;
      const lie = new V3(o.cx + cos(a) * off, y0 + 1.2, o.cz + sin(a) * off), lieQ = new Q4().setFromAxisAngle(UP, -a - PI / 2);
      o.at(a, 1.15, 1, _q);
      const t = new V3(-_q[3], 0, _q[2]), n = new V3(_q[2], 0, _q[3]);
      const wall = new V3(_q[0], y0 + 2.25, _q[1]), wallQ = new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, n, new V3().crossVectors(t, n)));
      moving.push({ lie, lieQ, wall, wallQ });
    };
    for (const c of near) {
      yield;
      for (let i = 0; i < 3; i++) mover(c.o, c.y0, c.seed * 6 + i * TAU / 3);
      // the bodies are listed before the wall is pushed, so the wall can be shaded against them
      const bodies = [...c.plates, ...tiers(c, nucSkip(c.o, c.nuc))];
      lining.aoFn = wallAO(c.o, bodies, c.nuc, CUT[1] - 1.2);
      shell(lining, c.o, columnRows(c.y0, c.y1, 0.34, 3, 2, CUT[1]), 32, c.seed, 1, true);
      lining.aoFn = null;
      for (const p of bodies) plateBody(body, c.o, p, 18, 5);
      if (c.nuc !== null) nucleusBody(c.o, c.nuc, CUT[1] - 1.2);
    }
    this.moving = moving;
    this.movingMesh = this.inst(floorGeo, floorMat, moving.map(m => new THREE.Matrix4().compose(m.lie, m.lieQ, new V3(1, 1, 1))), 'chloroplast');
    this.avoid = -1;
    yield;
    if (vein) { yield* buildVein(this, { R: vR, yc: vY, yX: CUT[2], yP: CUT[3], x0: b12 - 34, x1: hw + 30, rng }); this.vein = true; this.setSick(); this.centre = new V3(0, CUT[2], 0); }
    else if (open) { if (this.opened) buildGland(this, this.opened); this.gland = true; this.centre = new V3(0, CUT[2], 0); }
    else this.focal = this.buildFocal(focal, { openCell, tiers, nucSkip, nucleusBody, body, lining, mesher, rng });

    // ---- the merged meshes
    const TYPE = { outerClear: 'epidermis', clear: 'epidermis', idio: 'crystal', wallcap: 'wall', cyt: 'cytoplasm', chlcap: 'chloroplast', chl: 'chloroplast', lining: 'cytoplasm', orgcap: 'nucleus', gland: 'gland', glandopen: 'epithelium' };
    for (const m of Object.values(K)) {
      if (!m.n) continue;
      yield;
      const kind = m.kind === 'outerClear' ? 'clear' : m.kind, clear = kind === 'clear' || kind === 'idio', cap = ['wallcap', 'cyt', 'chlcap', 'orgcap', 'gland', 'glandopen'].includes(kind);
      const mat = this.mat(cellMaterial(kind, this.uCut[m.zone], { side: kind === 'bowl' || kind === 'lining' ? THREE.FrontSide : THREE.DoubleSide, transparent: clear, depthWrite: !clear, roughness: kind === 'chl' ? 0.45 : 0.62 }), cap ? -1 : m.zone);
      const type = TYPE[m.kind] ?? (m.zone < 2 ? 'palisade' : 'spongy');
      const mesh = this.add(m.geometry(), mat, type === 'epidermis' && m.zone > 1 ? 'epidermisAb' : type);
      if (cap) this.caps.push(mesh);
      if (m.kind === 'outerClear') this.peelOnly.push(mesh);            // the closed epidermis only shows on the way down
    }
    this.info = { tubes: inBlock.length, glands: glands.length, stomata: stomata.length, palisade: count.palisade, spongy: count.spongy, chl: count.chl, perCell: this.focal?.perCell };
    if (spot) { this.setPeel(this.peel); this.setDay(this.day); this.ready = true; return this.info; }
    const at = (x, z, zone) => new V3(x, CUT[zone], z), mid = { minL: -3.62, maxL: -3.02 };
    this.labelsSpec = [
      { text: 'Epiderme adaxial', pos: at(-118, 55, 0), ...mid, cls: 'lbl layer' },
      { text: 'Parênquima paliçádico', pos: at(-30, 75, 1), ...mid, cls: 'lbl layer' },
      { text: 'Parênquima lacunoso', pos: at(82, 70, 2), ...mid, cls: 'lbl layer' },
      { text: 'Epiderme abaxial, por dentro', pos: at(150, 60, 3), ...mid, cls: 'lbl layer' },
      { text: 'Célula em foco', pos: this.focal.top.clone().add(new V3(0, 0, 6.6)), minL: -4.15, maxL: -3.3, cls: 'lbl focal' },
      ...this.focalLabels,
    ];
    const pick = (L, x, z) => L.sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))[0];
    const st = this.stoma || pick(stomata.filter(s => zoneOf(s.x, s.z) === 3), 140, -60), cr = pick(crystals.slice(), -112, -55);
    if (st) this.labelsSpec.push({ text: 'Estômato', pos: st.clone().add(new V3(0, 2, 8)), ...mid });
    if (cr) this.labelsSpec.push({ text: 'Cristal de oxalato de cálcio', pos: new V3(cr.x, yOf(D_PAL[0][0]), cr.z + IDIO.r), ...mid });
    if (glands[0]) this.labelsSpec.push({ text: 'Glândula de óleo', pos: at(glands[0].c.x, glands[0].c.z, zoneOf(glands[0].c.x, glands[0].c.z)), ...mid });
    this.setPeel(this.peel); this.setDay(this.day);
    this.ready = true;
    return this.info;
  }

  // The palisade cell in focus: everything below the cut as real bodies. The vacuole fills the middle
  // and presses a thin layer of cytoplasm, with the organelles, against the wall.
  buildFocal({ o, y0, y1, seed }, { openCell, tiers, nucSkip, nucleusBody, body, lining, mesher, rng }) {
    const cut = this.cutY[1], wall = 0.5, f = new THREE.Group();          // the measured mesophyll wall, as above
    this.group.add(f);
    const na = rng.range(0.2, 0.9), skip = nucSkip(o, na);              // where the nucleus is
    const plates = openCell(o, 1, cut, 1, { seed, detail: true, skip, rot: na + 0.45, wall, seg: 48 });
    const all = [...plates, ...tiers({ o, y0, y1 }, skip)];
    lining.aoFn = wallAO(o, all, na, cut - 1.2);                        // contact occlusion against the bodies
    shell(lining, o, columnRows(y0, y1, wall, 3, 4, cut), 48, seed, 1, true);
    lining.aoFn = null;
    for (const p of all) plateBody(body, o, p, 30, 8);
    // the plates on the wall, as frames (x along, y to the wall, z up the cell)
    const chl = all.map((p) => {
      o.at(p.a0, p.in0 + p.T * 0.5, 1, _q);
      const n = new V3(_q[2], 0, _q[3]), t = new V3(-_q[3], 0, _q[2]);
      return { pos: new V3(_q[0], p.y0, _q[1]), quat: new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, n, new V3().crossVectors(t, n))), ax: [p.hl, p.T / 2, p.hw] };
    });
    // the chloroplast the zoom goes into lies flat on the floor of the cell, face up: seen from above,
    // like the rest of the zoom (on a side wall it would turn the view onto its side)
    const floorP = new V3(o.cx - cos(na) * 0.35, y0 + wall + 0.24 + CHL_AX[1] * 1e-3, o.cz - sin(na) * 0.35), floorQ = new Q4().setFromAxisAngle(UP, na + PI / 2);
    const fm = this.add(plastidGeometry(0.371), this.mat(cellMaterial('chl', this.uCut[1], { roughness: 0.45 })), 'chloroplast', f);
    fm.position.copy(floorP); fm.quaternion.copy(floorQ);
    chl.push({ pos: floorP.clone(), quat: floorQ, ax: CHL_AX.map(v => v * 1e-3) });

    // thickness of the cytoplasm (wall -> tonoplast) over angle and height: the tonoplast drapes over
    // the plastids and the nucleus
    const GA = 96, GY = 56, yb = y0 + wall + 0.2, H = cut - yb;
    let drape = new Float32Array(GA * (GY + 1));
    for (let j = 0; j <= GY; j++) for (let i = 0; i < GA; i++) {
      const a = i / GA * TAU, y = yb + H * j / GY, r = o.rad(a) - 0.5;
      let d = 0.62;
      for (const p of all) {
        const q = 1 - Math.pow(hypot(angDiff(a, p.a0) * r / (p.hl + 0.25), (y - p.y0) / (p.hw + 0.25)), 2.4);
        if (q > 0) d = max(d, p.in0 + 0.16 + p.T * (0.34 + 0.66 * Math.pow(q, 0.6)));
      }
      const q = 1 - ((angDiff(a, na) * r) / 3.0) ** 2 - ((y - cut + 1.2) / 3.7) ** 2;
      if (q > 0) d = max(d, 3.75 * Math.pow(q, 0.45));
      drape[j * GA + i] = d;
    }
    for (let it = 0; it < 2; it++) {
      const c = drape; drape = c.slice();
      for (let j = 0; j <= GY; j++) for (let i = 0; i < GA; i++) { const g = (a, b) => c[min(GY, max(0, j + b)) * GA + (i + a + GA) % GA]; drape[j * GA + i] = max(c[j * GA + i], (g(1, 0) + g(-1, 0) + g(0, 1) + g(0, -1)) / 4); }
    }
    const depth = (a, y) => {                                           // bilinear
      let u = a / TAU * GA; u -= floor(u / GA) * GA;
      const v = min(GY - 1e-3, max(0, (y - yb) / H * GY)), i = floor(u) % GA, i1 = (i + 1) % GA, j = floor(v), s = u - floor(u), t = v - j;
      return (drape[j * GA + i] * (1 - s) + drape[j * GA + i1] * s) * (1 - t) + (drape[(j + 1) * GA + i] * (1 - s) + drape[(j + 1) * GA + i1] * s) * t;
    };
    // ... as a surface, closed over the floor
    {
      const pos = [], idx = [], R = 6, yf = yb + 1.95;
      for (let j = -R; j <= GY; j++) for (let i = 0; i <= GA; i++) {
        const a = i / GA * TAU, y = j >= 0 ? max(yf, yb + H * j / GY) : yf, k = j < 0 ? sin((j + R) / R * PI / 2) : 1;
        o.at(a, depth(a, y), 1, _p);
        pos.push(o.cx + (_p[0] - o.cx) * k, y, o.cz + (_p[1] - o.cz) * k);
      }
      for (let r = 0; r < GY + R; r++) for (let i = 0; i < GA; i++) { const a = r * (GA + 1) + i, b = a + 1, c = a + GA + 1; idx.push(a, b, c, b, c + 1, c); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      this.add(geo, this.mat(membraneMaterial(0xbfdccb, 0.025, 0.24), 1), null, f).renderOrder = 3;
    }
    // the cut face of the cytoplasm reaches the tonoplast, which shows as a bright edge
    const edge = (a) => depth(a, cut - 0.1);
    ring(mesher('cyt', 1), o, cut - 0.02, 1, wall, edge, 96, seed, 0);
    ring(mesher('wallcap', 1), o, cut - 0.005, 1, edge, (a) => edge(a) + 0.05, 96, seed, 0);

    nucleusBody(o, na, cut - 1.2);
    const nk = sqrt(1 - (1.2 / 3.2) ** 2);
    o.at(na, 1.95, 1, _q);
    ellipseCap(mesher('orgcap', 1), _q[0], cut + 0.02, _q[1], -_q[3] * 2.48 * nk, _q[2] * 2.48 * nk, _q[2] * 1.5 * nk, _q[3] * 1.5 * nk, 0.31, 0, 64);

    // ---- organelles of the thin cytoplasm, on the vacuole side of the plastids
    const sph = new THREE.SphereGeometry(1, 20, 14), where = {};
    const std = (color, roughness, zone = -1, extra = {}) => this.mat(new THREE.MeshStandardMaterial({ color, roughness, ...extra }), zone);
    const MITO = 0x85573a, PEROX = 0x8a8350;
    // some mitochondria and peroxisomes sit in the gaps between plastids and are opened by the cut
    const opened = [[], []];
    plates.forEach((p, i) => {
      const g = (plates[(i + 1) % plates.length].a0 - p.a0 + TAU) % TAU, a = p.a0 + g / 2, kind = i % 3 === 1 ? 1 : 0;
      if (g * o.mean > 7) return;                                       // the nucleus is there
      const rr = kind ? 0.46 : 0.40, el = kind ? 1 : 1.35;
      o.at(a, depth(a, cut) + (kind ? 0.22 : 0.16), 1, _q);
      _t.set(-_q[3], 0, _q[2]); _n.set(_q[2], 0, _q[3]);
      opened[kind].push(new THREE.Matrix4().compose(new V3(_q[0], cut - 0.1, _q[1]), new Q4().setFromRotationMatrix(_b.makeBasis(_t, UP, _w.crossVectors(_t, UP))), new V3(rr * el, rr * 1.2, rr)));
      ellipseCap(mesher('orgcap', 1), _q[0], cut + 0.03, _q[1], _t.x * rr * el, _t.z * rr * el, _n.x * rr, _n.z * rr, rng.next(), kind + 1, 32);
      (where[kind] ||= []).push({ a, p: new V3(_q[0], cut, _q[1]) });
    });
    this.inst(sph, std(MITO, 0.5, 1), opened[0], 'mitochondrion', f);
    this.inst(sph, std(PEROX, 0.5, 1), opened[1], 'peroxisome', f);
    // the others drift along the wall (cytoplasmic streaming, ~1 µm/s)
    const mover = (geo, mat, type, n, size, lift) => {
      const L = [];
      for (let i = 0; i < n; i++) {
        const m = { a: rng.range(0, TAU), y: rng.range(yb + 2.6, cut - 1.6), sp: rng.range(0.5, 1.5) * (rng.next() < 0.5 ? -1 : 1), ph: rng.range(0, TAU), s: size(), lift };
        if (abs(angDiff(m.a, na)) * o.mean > 3.6 || m.y < cut - 5.5) L.push(m);
      }
      this.movers.push({ L, mesh: this.inst(geo, mat, L.map(() => _m), type, f) });
    };
    mover(sph, std(MITO, 0.5), 'mitochondrion', 30, () => new V3(rng.range(0.42, 0.75), 0.33, 0.33), 0.05);
    mover(sph, std(PEROX, 0.5), 'peroxisome', 9, () => new V3(0.42, 0.42, 0.42), 0.1);
    mover(golgiGeometry(), std(0xc47f8c, 0.5, -1, { side: THREE.DoubleSide }), 'golgi', 7, () => new V3(1, 1, 1), 0.12);
    this.placeMover = (m, time) => {
      const s = m.sp * time * 0.5;                                      // back and forth over a few µm
      const a = m.a + (2.2 / o.mean) * sin(s * 0.45 + m.ph), y = min(cut - 1.2, max(yb + 2.4, m.y + 1.3 * sin(s * 0.31 + 2 * m.ph)));
      o.at(a, depth(a, y) + m.lift, 1, _q);
      _b.makeBasis(_t.set(-_q[3], 0, _q[2]), _n.set(-_q[2], 0, -_q[3]), _w.crossVectors(_t, _n));
      _r.setFromRotationMatrix(_b).multiply(_r2.setFromAxisAngle(UP, m.ph + s * 0.2));
      return _m.compose(_c.set(_q[0], y, _q[1]), _r, m.s);
    };
    // endoplasmic reticulum: a polygonal net of thin tubules over the plastids
    {
      const lines = [], nodes = [], cols = 20, rows = round(H / 1.7);
      for (let j = 0; j <= rows; j++) for (let i = 0; i < cols; i++) nodes.push({ a: (i + (j % 2) * 0.5 + rng.range(-0.3, 0.3)) / cols * TAU, y: min(cut - 0.1, yb + 2.4 + (H - 2.7) * (j + rng.range(-0.3, 0.3)) / rows) });
      const node = (i, j) => nodes[j * cols + (i + cols) % cols];
      const link = (A, B) => {
        if (rng.next() < 0.22) return;
        const L = [];
        const bow = rng.range(-0.28, 0.28), da = angDiff(B.a, A.a), dy = B.y - A.y;
        for (let k = 0; k <= 9; k++) { const t = k / 9, w = bow * sin(PI * t), a = A.a + da * t - dy * w / 4.5, y = min(cut - 0.08, A.y + dy * t + da * 4.5 * w); o.at(a, depth(a, y) - 0.02, 1, _p); L.push(new V3(_p[0], y, _p[1])); }
        lines.push(L);
      };
      for (let j = 0; j <= rows; j++) for (let i = 0; i < cols; i++) {
        const s = j % 2;
        if ((i + j) % 2) link(node(i, j), node(i + 1, j));
        if (j < rows) { link(node(i, j), node(i + s, j + 1)); if ((i + j) % 3 === 0) link(node(i, j), node(i + s - 1, j + 1)); }
      }
      this.add(tubeMesh(lines, 0.034), std(0xb3a488, 0.6, 1), 'er', f);
    }
    // strands of cytoplasm across the vacuole, from the nucleus to the wall, and dark droplets of
    // phenolic compounds held against the tonoplast
    {
      const lines = [[2.35, cut - 4.6], [-2.2, cut - 8.5]].map(([da, y]) => {
        o.at(na, 3.2, 1, _p); const A = new V3(_p[0], cut - 3.2, _p[1]);
        o.at(na + da, depth(na + da, y) - 0.2, 1, _p); const B = new V3(_p[0], y, _p[1]), L = [];
        for (let k = 0; k <= 20; k++) {                                 // bent around the middle of the cell, close to the wall
          const t = k / 20, a = na + da * t, y2 = A.y + (y - A.y) * t - 0.5 * sin(PI * t);
          o.at(a, depth(a, y2) * (0.9 + 0.1 * t) + 0.75 * sin(PI * t), 1, _p); L.push(new V3(_p[0], y2, _p[1]).lerp(k ? B : A, k === 20 || !k ? 1 : 0));
        }
        return L;
      });
      this.add(tubeMesh(lines, 0.07, 8), std(0x8d9a5c, 0.5, 1), 'cytoplasm', f);
      const dr = [];
      for (let i = 0; i < 16; i++) { const a = rng.range(0, TAU), y = rng.range(yb + 3, cut - 1), r = rng.range(0.10, 0.30); o.at(a, depth(a, y) + r * 0.9, 1, _p); dr.push(new THREE.Matrix4().compose(new V3(_p[0], y, _p[1]), new Q4(), new V3(r, r, r))); }
      this.inst(sph, std(0x3a3020, 0.3, 1), dr, 'vacuole', f);
    }
    // CO2 coming in from the air channels and O2 leaving (drawn far larger than the molecules)
    {
      const n = 46, col = new Float32Array(n * 3), L = [];
      for (let i = 0; i < n; i++) {
        const c = plates[floor(rng.next() * plates.length)], o2 = i % 2;
        let a = c.a0, best = 0;                                         // the corners of the outline face the air channels
        for (let k = -6; k <= 6; k++) { const aa = c.a0 + k * 0.09; if (o.rad(aa) > best) { best = o.rad(aa); a = aa; } }
        L.push({ a, b: c.a0 + rng.range(-0.25, 0.25), ph: rng.next(), o2, sp: rng.range(0.10, 0.17), j: rng.range(-0.25, 0.25) });
        col.set(o2 ? [0.35, 0.62, 1.0] : [1.0, 0.86, 0.55], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pm = this.mat(new THREE.PointsMaterial({ size: 0.7, vertexColors: true, transparent: true, depthWrite: false }));
      pm.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat rd = length(gl_PointCoord - 0.5) * 2.0; if (rd > 1.0) discard; diffuseColor.rgb *= 1.05 - 0.5 * rd * rd; diffuseColor.a *= 1.0 - smoothstep(0.8, 1.0, rd);'); };
      const points = new THREE.Points(geo, pm); points.frustumCulled = false; points.renderOrder = 5;
      f.add(points);
      this.gas = { L, points };
      this.gasAt = (p, time, out) => {
        const t = (p.ph + time * p.sp) % 1, e = t * t * (3 - 2 * t), u = !!p.o2 !== this.night ? 1 - e : e, w = 0.06 * sin(time * 2 + p.ph * 40);   // u: 0 outside, 1 in the plastid; by night only respiration is left: O2 in, CO2 out
        o.at(p.a + angDiff(p.b, p.a) * u, -0.75 + u * 1.95, 1, _p);
        return out.set(_p[0] + w + p.j * (1 - u), cut + 0.12, _p[1] + w - p.j * (1 - u));
      };
    }
    // labels around the cell
    const P = (a, ins, y = cut) => { o.at(a, ins, 1, _p); return new V3(_p[0], y, _p[1]); };
    // each near the direction (from the nucleus) given, so that they do not pile up
    const near = (L, da) => L.slice().sort((p, q) => abs(angDiff(p.a ?? p.a0, na + da)) - abs(angDiff(q.a ?? q.a0, na + da)))[0];
    const c1 = near(plates, 0.9);
    let airA = na + PI, best = 0;
    for (let k = -12; k <= 12; k++) { const a = na + PI + k * 0.06; if (o.rad(a) > best) { best = o.rad(a); airA = a; } }
    this.focalLabels = [
      { text: 'Parede celular', pos: P(na - 1.15, 0), minL: -4.85, maxL: -4.12 },
      { text: 'Núcleo', pos: P(na, 2), minL: -4.85, maxL: -4.1 },
      { text: 'Cloroplasto, em corte', pos: P(c1.a0, 1), minL: -4.85, maxL: -4.1 },
      { text: 'Vacúolo', pos: new V3(o.cx - cos(na) * 1.6, cut - 1, o.cz - sin(na) * 1.6), minL: -4.6, maxL: -4.15 },
      { text: 'Espaço de ar: entra CO₂, sai O₂', night: 'Espaço de ar: entra O₂, sai CO₂', pos: P(airA, -1.0), minL: -4.7, maxL: -4.2 },
      { text: 'O zoom entra neste cloroplasto', pos: floorP.clone().add(new V3(0, 0.8, 0)), minL: -5.1, maxL: -4.6, cls: 'lbl focal' },
    ];
    if (where[0]) this.focalLabels.push({ text: 'Mitocôndria', pos: near(where[0], 2.3).p, minL: -4.95, maxL: -4.3 });
    if (where[1]) this.focalLabels.push({ text: 'Peroxissomo', pos: near(where[1], -2.2).p, minL: -4.95, maxL: -4.3 });
    this.update(0, true);
    return { top: new V3(o.cx, cut, o.cz), chl, dive: chl.length - 1, perCell: round((y1 - y0 - 2) / 3.75) * max(4, round((o.per - 3) / 4.75)) };
  }

  chlWorld(i) { return this.focal.chl[i].pos.clone(); }
  setDive(i) { this.diveIndex = i; }
  topChloroplast() { return this.focal.dive; }
  // k = 0: whole block; 1: every terrace open at its depth
  setPeel(k) {
    this.peel = k;
    if (this.vein || this.gland) k = 1;                                                // no peeling there: the veil alone clears
    OPENED.value = THREE.MathUtils.smoothstep(this.peel, 0.1, 0.9);
    if (!this.group) return;
    for (let z = 0; z < 4; z++) this.planes[z].constant = this.uCut[z].value = THREE.MathUtils.lerp(this.TOP + 8, this.cutY[z], k);
    for (const m of this.caps) m.visible = k > 0.995;
    for (const m of this.peelOnly) m.visible = k < 0.995;
  }

  pickCell(raycaster) {
    if (!this.group) return null;
    const hit = raycaster.intersectObjects(this.pickables.filter(m => m.visible), false)
      .find(h => h.object.material.clippingPlanes.every(p => p.distanceToPoint(h.point) > -0.3));
    if (!hit) return null;
    let type = hit.object.userData.type;
    const s = hit.object.geometry.attributes.aS;
    if (type === 'nucleus' && s) type = ['nucleus', 'mitochondrion', 'peroxisome'][round(s.getY(hit.face.a))];   // the cut organelles share a mesh
    return { type, point: hit.point.clone() };
  }

  // the organelles drift and the gases move (both stand still with "reduce motion")
  update(time, force = false) {
    const dt = min(0.1, max(0, time - (this.lastTime ?? time))); this.lastTime = time;
    if (!this.animate && !force) return;
    if (this.flow) this.flow.update(dt, this.day.open, this.day.sugar * (SICK.value ? 0.12 : 1));   // clogged: illustrative pace
    if (this.vapour) this.vapour.move(time);
    if (!this.gas) return;
    for (const s of this.movers) { s.L.forEach((m, i) => s.mesh.setMatrixAt(i, this.placeMover(m, time))); s.mesh.instanceMatrix.needsUpdate = true; }
    const a = this.gas.points.geometry.attributes.position;
    this.gas.L.forEach((p, i) => { const q = this.gasAt(p, time, _c); a.setXYZ(i, q.x, q.y, q.z); });
    a.needsUpdate = true;
  }
  // the gas markers belong to the level of the cell
  // and the inside of the cell gets lighter as the view goes down into it
  setZoom(L) {
    if (this.vapour) { const a = min(1, max(0, (-3.45 - L) / 0.2)) * min(1, max(0, (this.day.open - 0.1) * 4)); this.vapour.points.visible = a > 0.01; this.vapour.points.material.opacity = a; }
    if (!this.gas) return;
    this.uLit.value = THREE.MathUtils.smoothstep(-L, 4.15, 4.75);
    const a = min(1, max(0, (-4.0 - L) / 0.2)) * min(1, max(0, (L + 4.95) / 0.25));
    // few molecules cross by night, and none while respiration and photosynthesis balance
    const net = min(1, abs(this.day.photo * 1.25 - 0.15) * 7);
    this.gas.points.geometry.setDrawRange(0, this.night ? 14 : 46);
    this.gas.points.visible = a * net > 0.01; this.gas.points.material.opacity = a * net;
  }
  // the state of the day (day.js): the aperture of the stomata, the direction of the gases, the flows
  setDay(d) {
    this.day = d; this.night = d.photo * 1.25 - 0.15 < 0;
    PORE.value = d.open;
    // strong light sends the floor plastids to the side walls; weak light and the dark bring them back
    const k = this.movingMesh ? THREE.MathUtils.smoothstep(d.light, 0.55, 0.85) : -1;
    if (k < 0 || abs(k - this.avoid) < 1e-3) return;
    this.avoid = k;
    const M = new THREE.Matrix4(), p = new V3(), q = new Q4(), one = new V3(1, 1, 1);
    this.moving.forEach((m, i) => this.movingMesh.setMatrixAt(i, M.compose(p.lerpVectors(m.lie, m.wall, k), q.slerpQuaternions(m.lieQ, m.wallQ, k), one)));
    this.movingMesh.instanceMatrix.needsUpdate = true;
  }
  // greening (day.js): what only the healthy or only the sick vein has
  setSick() { for (const m of this.sickOnly) m.visible = SICK.value > 0; for (const m of this.healthyOnly) m.visible = !SICK.value; }
  // through each open pore: CO2 going up into the air spaces, water vapour leaving
  buildVapour(list, rng) {
    const n = list.length * 28, C = new Float32Array(n * 3), L = [];
    for (let i = 0; i < n; i++) {
      const out = i % 8 > 1;
      C.set(out ? [0.45, 0.72, 1.0] : [1.0, 0.86, 0.55], i * 3);
      L.push({ s: list[floor(i / 28)], out, ph: rng.next(), a: rng.range(0, TAU), r: rng.range(4, 12), sp: rng.range(0.22, 0.4) });
    }
    const geo = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    geo.setAttribute('position', a); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const m = this.mat(new THREE.PointsMaterial({ size: 2.6, vertexColors: true, transparent: true, depthWrite: false }));
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat rd = length(gl_PointCoord - 0.5) * 2.0; if (rd > 1.0) discard; diffuseColor.a *= 1.0 - smoothstep(0.7, 1.0, rd);'); };
    const points = new THREE.Points(geo, m); points.frustumCulled = false; points.renderOrder = 5;
    this.group.add(points);
    const move = (time) => {                                             // u: 0 in the pore, 1 in the chamber above it
      L.forEach((p, i) => { const t = (p.ph + time * p.sp) % 1, u = p.out ? 1 - t : t, r = p.r * u * u; a.setXYZ(i, p.s.x + cos(p.a) * r, this.BOT + 3.2 + 11 * u, p.s.z + sin(p.a) * r); });
      a.needsUpdate = true;
    };
    move(0);
    this.vapour = { points, move };
  }
  dispose() {
    if (this.group) {
      this.scene.remove(this.group);
      this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      // a little later, so that the next block finds the compiled shaders still there
      const old = this.mats;
      setTimeout(() => { for (const m of old) m.dispose(); }, 20000);
    }
    this.ready = false; this.group = null; this.focal = null; this.gas = null; this.vein = this.gland = false; this.opened = null; this.flow = null; this.vapour = null; this.stoma = null; this.diveIndex = -1;
    this.mats = []; this.labelsSpec = []; this.focalLabels = []; this.movers = []; this.caps = []; this.peelOnly = []; this.pickables = []; this.sickOnly = []; this.healthyOnly = [];
  }
}

// ------------------------------------------------------------------ geometry utilities
const _ab = new V3(), _ap = new V3();
function segDist(p, a, b) {
  _ab.subVectors(b, a); _ap.subVectors(p, a);
  const t = min(1, max(0, _ap.dot(_ab) / (_ab.lengthSq() || 1e-9)));
  return _ap.addScaledVector(_ab, -t).length();
}
// clip a segment to the box x in [x0, x1], z in [z0, z1] (y free)
function clipSeg(a, b, x0, x1, z0, z1) {
  let t0 = 0, t1 = 1;
  const d = b.clone().sub(a);
  for (const [p, q] of [[-d.x, a.x - x0], [d.x, x1 - a.x], [-d.z, a.z - z0], [d.z, z1 - a.z]]) {
    if (abs(p) < 1e-9) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return [a.clone().addScaledVector(d, t0), a.clone().addScaledVector(d, t1)];
}
// exact edges of the areole Voronoi network (leafmodel.minorVein) inside a leaf box, in mm:
// for each pair of neighbouring seeds, their bisector clipped by every other nearby seed
function voronoiEdges(x0, y0, x1, y1) {
  const J = jitterTable(), C = AREOLE, GX0 = 4, GY0 = 30;
  const seed = (i, j) => { const k = ((j & (JIT_N - 1)) * JIT_N + (i & (JIT_N - 1))) * 2; return [(i + J[k]) * C - GX0, (j + J[k + 1]) * C - GY0]; };
  const i0 = floor((x0 + GX0) / C) - 1, i1 = floor((x1 + GX0) / C) + 1, j0 = floor((y0 + GY0) / C) - 1, j1 = floor((y1 + GY0) / C) + 1;
  const out = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const A = seed(i, j);
    const nb = [];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (a || b) nb.push([i + a, j + b, ...seed(i + a, j + b)]);
    for (const [bi, bj, Bx, By] of nb) {
      if (bj * 100000 + bi < j * 100000 + i) continue;   // each pair once
      const mx = (A[0] + Bx) / 2, my = (A[1] + By) / 2, dx = -(By - A[1]), dy = Bx - A[0], dl = hypot(dx, dy);
      let t0 = -2 * C, t1 = 2 * C;
      const ux = dx / dl, uy = dy / dl;
      for (const [, , Cx, Cy] of nb) {
        if (Cx === Bx && Cy === By) continue;
        // keep |p - A|² <= |p - C|²:  2 p.(C - A) <= |C|² - |A|²,  with p = m + t u
        const gx = Cx - A[0], gy = Cy - A[1];
        const k = (Cx * Cx + Cy * Cy - A[0] * A[0] - A[1] * A[1]) / 2 - (mx * gx + my * gy), s = ux * gx + uy * gy;
        if (abs(s) < 1e-12) { if (k < 0) { t0 = 1; t1 = 0; } continue; }
        if (s > 0) t1 = min(t1, k / s); else t0 = max(t0, k / s);
        if (t0 >= t1) break;
      }
      if (t1 - t0 < 1e-4) continue;
      out.push([mx + ux * t0, my + uy * t0, mx + ux * t1, my + uy * t1]);
    }
  }
  return out;
}
export { voronoiEdges };
