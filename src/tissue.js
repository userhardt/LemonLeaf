// Micrometre scale: a block of the leaf's tissue placed under the view, opened from above. The cell the zoom goes into, with
// its organelles, is built by focus.js.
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
import { leafModel, thickness, minorAllowed, freeEndings, AREOLE, MINOR_R, EPI_CELL, GX0, GY0 } from './leafmodel.js';
import { cellMaterial, membraneMaterial, xylemMaterial, DEPTH_LIGHT, OPENED } from './cellshaders.js';
import { cellTools, mergedMeshes, record, focusOn, SPONGY_CHL } from './focus.js';
import { buildVein } from './vein.js';
import { buildGland } from './gland.js';
import { dayAt, HOUR0, PORE, SICK } from './day.js';
import {
  TAU, angDiff, Mesher, voronoiOutline, ovalOutline, shell, columnRows, ovoidRows, ring, guardPair, placeAlong,
} from './cellgeo.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const UP = new V3(0, 1, 0);
export const BLOCK_W = 420, BLOCK_D = 420;   // square block, seen from above
const { abs, min, max, sqrt, PI, sin, cos, hypot, floor, round } = Math;

export const CELL_TYPES = trAll({
  epidermis: { pt: 'Célula da epiderme adaxial', color: [0.85, 0.9, 0.78], desc: 'Camada única de células tabulares, sem cloroplastos (quase todo o volume é vacúolo), coberta por uma cutícula fina de cutina e ceras, que reduz muito a perda de água. Como é transparente, deixa a luz chegar ao paliçádico.' },
  crystal: { pt: 'Cristal de oxalato de cálcio (idioblasto)', color: [0.95, 0.97, 1.0], desc: 'Cristal prismático único, dentro de uma célula especializada (idioblasto cristalífero). No limão-rugoso, parente próximo do limão-cravo, idioblastos grandes ficam logo abaixo da epiderme de cima e outros menores sob a de baixo; muitas vezes um idioblasto com cristal fica ao lado de outro sem cristal, rico em potássio. A folha de Citrus junta muito cálcio, quase todo dissolvido nos vacúolos do paliçádico e do lacunoso; a epiderme e a bainha das nervuras ficam com pouco, o que provavelmente protege os sinais que controlam os estômatos. O cristal é mais um depósito desse cálcio e pode servir de defesa contra herbívoros. Aqui os grandes aparecem logo abaixo da epiderme de cima, no alto do paliçádico, e se veem através dela; os menores ficam sobre a epiderme de baixo, no último degrau.' },
  palisade: { pt: 'Célula do parênquima paliçádico', color: [0.25, 0.62, 0.18], desc: 'Células colunares e estreitas, perpendiculares à superfície, em duas camadas muito compactas (raramente três). Entre elas só há ar nos cantos, onde três células se encontram: por esses canais o CO₂ se difunde. Cada uma tem dezenas de cloroplastos em forma de placa curva, colados à parede numa camada quase contínua.' },
  spongy: { pt: 'Célula do parênquima lacunoso', color: [0.42, 0.66, 0.28], desc: 'Células largas e achatadas, de ~35 × 19 µm, unidas em cadeias que contornam grandes espaços de ar. Em limão-cravo diploide elas foram medidas com 518 ± 32 µm² de área no corte, quase o dobro das do paliçádico (263 ± 10 µm²): no lacunoso as células são as maiores, não as menores. São achatadas porque o lacunoso tem de oito a dez camadas, e célula redonda desse tamanho não caberia nelas; achatada, a célula ainda põe mais parede diante do ar. Por esses espaços o CO₂ que entra pelos estômatos chega a todas as células, e o O₂ e o vapor de água saem.' },
  epidermisAb: { pt: 'Célula da epiderme abaxial', color: [0.8, 0.88, 0.72], desc: 'Células poligonais de parede reta, dispostas em fileiras alongadas, com os estômatos entre elas. Em folha fresca de limoeiro foram medidas com 13,8–44,9 µm de comprimento por 6,9–13,8 µm de largura: não são menores que as da face de cima, são mais variáveis. A folha de Citrus é hipoestomática: os estômatos estão só na face de baixo.' },
  guard: { pt: 'Células-guarda do estômato', color: [0.5, 0.78, 0.36], desc: 'Par de células em forma de rim que abre e fecha o poro (ostíolo), vistas aqui por dentro da folha. Sob luz azul bombeiam H⁺ para fora e acumulam K⁺, ganham água por osmose, incham e o poro se abre. Têm cloroplastos. Acima fica a câmara subestomática, ligada aos espaços de ar do lacunoso.' },
  guardPlastid: { pt: 'Cloroplasto da célula-guarda', color: [0.3, 0.6, 0.2], desc: 'Menor que o do mesofilo e com menos grana. O desenho põe 6 em cada célula-guarda, uma estimativa. Fazem um pouco de fotossíntese e guardam amido; quanto isso ajuda a abrir o poro ainda se discute.' },
  callose: { pt: 'Calose', color: [0.66, 0.78, 0.84], desc: 'Polissacarídeo (β-1,3-glucana) que a planta deposita nos poros das placas crivadas quando o floema é atacado. No greening ela estreita os poros e se acumula também nas paredes do tubo. A cor azulada é ilustrativa.' },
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
const D_EPI = [1.5, 18.5], D_PAL = [[19, 54], [54, 88]], D_SPO = 88;   // the layers of the section (section.js)
const ROW = 15.5;                             // height of a row of the spongy cells
const WIN = 205;                              // radius of the block that the window can show

const REACH = 146, REACH_LOW = 176;            // how far from the middle of the block a cell can be opened; a stoma, deeper, shows further out
const _c = new V3();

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
    if (type) (parent.userData.picks || this.pickables).push(m);
    return m;
  }
  inst(geo, mat, list, type, parent = this.group) {
    if (!list.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((mm, i) => im.setMatrixAt(i, mm));
    im.userData.type = type; im.frustumCulled = false;
    parent.add(im);
    if (type) (parent.userData.picks || this.pickables).push(im);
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
    const CUT = this.cutY = vein ? [yOf(11), yOf(30), vY + vR * 0.30, vY - vR * 0.34] : [yOf(11), yOf(30), yOf(open ? 17 + open.r * 1000 + 9 : spongyCut(T)), BOT + 9.5];
    const oR = open ? open.r * 1000 : 0, b01 = vein ? -122 : open ? -oR - 78 : -84, b12 = vein ? -72 : open ? -oR - 24 : 52, b23 = open ? oR + 52 : 106, wavy = (z, s) => 7 * sin(z / 31 + s) + 3.5 * sin(z / 11 + 2 * s);
    const zoneOf = (x, z) => (x < b01 + wavy(z, 1) ? 0 : x < b12 + wavy(z, 2.3) ? 1 : vein ? (z < 0 ? 2 : 3) : x < b23 + wavy(z, 4.1) ? 2 : 3);
    this.zoneOf = zoneOf;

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
    // the areole network: exact Voronoi edges of the shared seeds, and the veinlets that end freely inside
    // the areoles (same as the shader's minorVeins)
    for (const e of [...voronoiEdges(lx0, ly0, lx1, ly1), ...freeEndings(lx0, ly0, lx1, ly1)]) {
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
    const K = {}, { mesher, nucCap, openCell, nucSkip } = cellTools(K, CUT[1]);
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
    // ---- upper epidermis: flat polygonal cells, transparent. Under some of them, at the top of the
    // palisade, a crystal idioblast (Storey & Leigh 2004): only under the first step, where the
    // epidermis is the clear layer it is seen through
    const crystals = [], IDIO = { r: 8.4, d: D_PAL[0][0] + 9.5, h: 9 };
    {
      const { out, nb } = jitterGrid(EPI_CELL, 0.2);                          // ~250 µm² a cell (hexagonal grid), as in the section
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
        else if (rng.next() < 0.4) nucCap(o, 0, rng.range(0, TAU), 2.4, CUT[0], rng.next());
      }
    }
    const cryGeo = new THREE.CylinderGeometry(1, 1, 1, 4, 1).toNonIndexed(); cryGeo.computeVertexNormals();
    // drawn after the clear layers above it (renderOrder), so that the crystal shines through them as in a cleared leaf
    const cryMat = () => this.mat(new THREE.MeshPhysicalMaterial({ color: 0xeaf2f4, emissive: 0x1c2224, roughness: 0.06, transparent: true, opacity: 0.9, clearcoat: 1 }));
    const cryM = this.inst(cryGeo, cryMat(),
      crystals.map(c => new THREE.Matrix4().compose(new V3(c.x, yOf(IDIO.d - 1), c.z), new Q4().setFromEuler(new THREE.Euler(0.5 + c.seed, c.seed * 6, 0.3)), new V3(c.s, c.s * 1.5, c.s * 0.8))), 'crystal');
    if (cryM) cryM.renderOrder = 2;
    const cuticle = this.add(new THREE.CircleGeometry(WIN, 64).rotateX(-PI / 2), this.mat(membraneMaterial(0xc8d8a8, 0.10, 0.3), 0), null);
    cuticle.position.y = TOP - 1;

    // ---- palisade: two layers of narrow columns packed side by side
    const count = { palisade: 0, drawn: 0, spongy: 0, chl: 0 };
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
      for (const p of out) {
        count.palisade++;
        const zone = zoneOf(p.x, p.z), col = { kind: 'palisade', p, x: p.x, z: p.z, zone };
        if (layer === 0) this.columns.push(col);
        if (zone === 3 || hypot(p.x, p.z) > WIN || (layer === 1 && p.x < b12 - 34) || (vein && zone === 2)) continue;   // the second layer only shows at the step
        const shrink = rng.range(0.965, 1), o = voronoiOutline(p.x, p.z, nb(p), 11, shrink, 6.2), seed = rng.next();
        const y0 = yOf(d1 - rng.range(0.4, 2.4)), y1 = yOf(d0 + 0.5), nP = max(3, round(o.per / 4.6)), nuc = rng.next() < 0.35 ? rng.range(0, TAU) : null;
        count.drawn++; count.chl += nP * 8;
        const [ranges] = record(K, () => {
          shell(mesher('outer', zone), o, columnRows(y0, y1, 0, 3, 2), 14, seed, nP, false, true);
          if (zone !== 1 || layer !== 0) return;
          if (vein && abs(p.z) < vR * 0.42) {                           // over a large vein: colourless columns up to the epidermis
            ring(mesher('wallcap', 1), o, CUT[1], 1, 0, 0.6, 28, seed, 0.6);
            shell(mesher('clear', 1), o, columnRows(y0, y1, 0.6, 3, 2, CUT[1]), 14, seed, 0, true);
            ring(mesher('cyt', 1), o, CUT[1] - 0.03, 1, 0.6, 0.9, 20, seed, 0);
            return;
          }
          const r = new Rng(1 + floor(seed * 1e9));                     // its own numbers: focus.js opens the same cell again
          openCell(o, 1, CUT[1], 1, { seed, skip: nucSkip(o, nuc), rowsIn: (ins) => columnRows(y0, y1, ins, 3, 2, CUT[1]), rng: r });
          if (nuc !== null) nucCap(o, 1, nuc, 1.95, CUT[1] + 0.02, r.next());
        });
        Object.assign(col, { ranges, o, y0, y1, seed, nuc, shrink });
        if (zone === 1 && layer === 0 && !spot) this.cells.push(col);
        if (zone === 1) yield;
      }
      yield;
    }
    // the block has more columns than it draws (the hidden ones are skipped above): they hold as many chloroplasts each
    count.chl *= count.palisade / max(1, count.drawn);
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
    // the one that "see a stoma" goes to: on the last step, near the middle and clear of the glands. The piece where it can be is
    // small and chance may leave it empty: then a stoma is put there, in the place of its nearest neighbours
    const far = (s) => hypot(s.x, s.z);
    const goodStoma = (s) => zoneOf(s.x - 12, s.z) === 3 && far(s) < 146 && !glands.some(q => hypot(q.c.x - s.x, q.c.z - s.z) < q.r + 12);
    if (!vein && !open && !stomata.some(goodStoma)) {
      const q = [0, 14, -14, 28, -28, 42, -42].map(z => new V3(132, BOT + 6.5, z)).find(goodStoma);
      if (q) { for (let i = stomata.length; i--;) if (hypot(stomata[i].x - q.x, stomata[i].z - q.z) < 36) stomata.splice(i, 1); stomata.push(q); }
    }
    const f1 = [0, 1, 2].map(() => rng.range(0, 6));
    // Smaller crystal idioblasts stand on the lower epidermis (Storey & Leigh 2004; Coutinho et al. 2026). They stay on it
    // when the last cut takes the spongy tissue away, so nothing clips them. About one per 3500 µm², close to those above.
    const lowIdio = [], LOW = { r: 5.4, h: 4.8 }, ir = new Rng(6021);
    if (!vein) for (let i = 0, n = round((hw - b12) * W / 3500); i < 40 * n && lowIdio.length < n; i++) {
      const q = new V3(ir.range(b12 + 8, hw - 8), BOT + 14 + LOW.h, ir.range(8 - hw, hw - 8));
      if (stomata.some(s => hypot(s.x - q.x, s.z - q.z) < 20) || inGland(q, LOW.r + 3) || lowIdio.some(c => hypot(c.x - q.x, c.z - q.z) < 24)) continue;
      lowIdio.push(q);
      const o = ovalOutline(q.x, q.z, LOW.r, LOW.r * 0.92, ir.range(0, PI), ir, 0.05, []);
      shell(mesher('idio', 3), o, ovoidRows(q.y, LOW.h, 0, 10), 20, ir.next(), 0);
    }
    const lowM = this.inst(cryGeo, cryMat(), lowIdio.map(q => new THREE.Matrix4().compose(q, new Q4().setFromEuler(new THREE.Euler(ir.range(0.3, 1.2), ir.range(0, 6), 0.3)), new V3(1, 1.5, 0.8).multiplyScalar(ir.range(2, 2.6)))), 'crystal');
    if (lowM) lowM.renderOrder = 2;
    // The spongy cell is WIDE AND FLAT - ~35 um across by ~19 um tall - and that shape is what satisfies two
    // measurements at once, which neither a small round cell nor a large round one can do.
    //   AREA. In diploid Rangpur lime, the plant this project draws, the lacunar cells measure 518 +- 32 um2
    //   in cross-section against 263 +- 10 um2 for the palisade (Allario et al. 2011, README): in the spongy
    //   tissue the cells are the BIGGER ones, by about two to one. What is trusted there is the ratio, not either number alone - it comes out at
    //   1.97 in one set of plants and 2.12 in the other, and being a ratio it holds whichever column of that
    //   paper is the diploid. Sectioning bias cuts the same way for both cell types, so it cannot explain a
    //   reversal, and it makes 518 a floor. The palisade is left alone for that reason: 357 um2 in the model
    //   against a floor of 263 is what the bias predicts, so there is nothing there to correct.
    //   LAYERS. In Citrus x limon the spongy parenchyma has "eight to ten layers" and the palisade "two,
    //   rarely three" (Coutinho et al. 2026, README). A count survives the shrinkage of dried material the
    //   way a ratio survives calibration, which is why it is used here and that paper's sizes are not.
    //   WHY FLAT. A round cell with that area needs rows of ~20 um, only 7 of them in the 132 um band.
    //   Eight to ten layers of a 26 um round cell simply do not fit inside a 250 um leaf - the two sources
    //   only agree if the cell is flattened. Lobed, anisotropic spongy cells are also what is described in
    //   the literature (Borsuk et al. 2022, README), not spheres. Rows of 15,5 um now give 9 layers.
    const air = (x, y, z) => sin(x / 19.4 + f1[0] + 1.3 * sin(z / 34.7)) + sin(z / 21.4 + f1[1] + 1.2 * sin(y / 16.1)) + sin(y / 12.4 + f1[2] + 1.1 * sin(x / 30.6));
    // (around an opened vein the rows are set so that each cut goes through the middle of one)
    // max(1, ...): over a thin veinlet the span is only vR*0,64, about 8 um, and with rows this tall the
    // rounding would land on ZERO rows and make rowH infinite, emptying the spongy tissue there.
    const rowH = vein ? (CUT[2] - CUT[3]) / max(1, Math.round((CUT[2] - CUT[3]) / ROW)) : ROW;
    const bowls = [];                          // the opened ones; the rows go from the top down
    for (let y = vein ? CUT[2] + rowH * Math.floor((yOf(D_SPO) - 9 - CUT[2]) / rowH) : yOf(D_SPO) - 11; y > BOT + 19; y -= rowH) {
     const { out, nb } = jitterGrid(29, 0.2), kept = [];
     for (const p of out) {
      const c = new V3(p.x, y + rng.range(-3.1, 3.1), p.z);
      // the three clearances grew by the ~9 um the cell gained SIDEWAYS, so glands and veins stay as clear as before
      if (air(p.x, y, p.z) > 0.62 || inGland(c, 17) || nearTube(c, 15)) continue;
      // 18 and not the 24 that the cell's new width would suggest: the stomata sit on a 50,9 um grid, so a
      // 24 um radius around each would clear ~80% of the bottom row and leave the chamber opening onto
      // nothing. 18 keeps the chamber plainly open and the spongy tissue still closing over it.
      if (stomata.some(s => hypot(s.x - c.x, s.z - c.z) < 18 && c.y - s.y < 24)) continue;   // substomatal chamber
      if (lowIdio.some(q => hypot(q.x - c.x, q.z - c.z) < 18 && c.y - q.y < 13)) continue;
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
      const seed = rng.next(), yc = CUT[zone], nuc = rng.next() < 0.35 ? rng.range(0, TAU) : null;
      if (zone >= 2 && c.y - h > yc + 24) continue;                      // gone with the peel
      // the rows interlock: a cell under an opened one goes down until it only touches it, or it would show through its floor
      c.y -= max(0, ...bowls.map(b => overlap(b, { o, y: c.y, h })));
      const [ranges] = record(K, () => {
        shell(mesher('outer', zone), o, ovoidRows(c.y, h, 0, 9), 18, seed, 0);
        if (zone < 2 || abs(yc - c.y) > h * 0.82 || yc - c.y < 2.2 - h) return;
        bowls.push({ o, y: c.y, h });
        const k = ovoidRows(c.y, h, 0, 14, yc).at(-1).k, r = new Rng(1 + floor(seed * 1e9));
        openCell(o, zone, yc, k, { seed, round: true, skip: nuc === null ? null : (a) => abs(angDiff(a, nuc)) * o.mean < 4.6, rowsIn: (ins) => ovoidRows(c.y, h, ins, 9, yc), rng: r });
        if (nuc !== null) nucCap(o, zone, nuc, 1.95, yc + 0.02, r.next(), k);
      });
      // opened near its middle: it can be the cell in focus
      if (zone === 2 && !spot && yc - c.y > -0.25 * h && yc - c.y < 0.6 * h) this.cells.push({ kind: 'spongy', x: c.x, z: c.z, zone, o, yc: c.y, h, seed, nuc, ranges });
     }
    }
    // 83 and not the 26 of before: the chloroplasts line the wall, so their number per cell follows the
    // cell's SURFACE. Flattening does not just scale it - a 18,8 x 16,1 x 9,5 um ellipsoid has 2724 um2 of
    // surface against the old 856, a factor of 3,18, more than the 2,51 a plain 1,587x sphere would give,
    // because a flat cell carries more wall for its volume. That is also why spongy tissue is built this
    // way: it is the shape that puts the most wall against the air. Fewer, bigger cells with more plastids
    // each still leave less wall per volume, so the block's total falls - real anatomy, not an artefact.
    count.chl += count.spongy * SPONGY_CHL;

    // ---- lower epidermis seen from inside the leaf, with the stomata
    if (!vein) {
      // 17.7 µm of grid. The grid is HEXAGONAL, so one cell takes 0,866*sp² and not sp²: that is 271 µm² a
      // cell, which is the 272 µm² measured on fresh lemon leaves (13.8-44.9 by 6.9-13.8 µm, Ogundare &
      // Saheed 2012, README), and 3685 cells per mm². After the ~16.5% dropped around the stomata, 3077 cells
      // against 400.6 stomata — a stomatal index of 11.5%, inside the 11.2-23.7% measured on the same leaves.
      // The old 16.5 came from reading the grid as SQUARE (16.5² = 272): it drew cells of 236 µm², 13% small.
      // The 12.5 and 10.5 below are the ellipse kept clear around each stoma, in µm, and nothing to do with it.
      const pads = stomata.map(s => ({ x: s.x, z: s.z, a: 9.75, b: 7.95, rot: rng.range(0, PI) }));       // the outline of the two guard cells, wide open
      const around = (p, e, a, b) => { const dx = p.x - e.x, dz = p.z - e.z, c = cos(e.rot), d = sin(e.rot); return hypot((dx * c + dz * d) / a, (dz * c - dx * d) / b); };
      const { out, nb } = jitterGrid(17.7, 0.2, (p) => !pads.some(e => around(p, e, 12.5, 10.5) < 1));
      for (const p of out) {
        if (p.x < b12 || glands.some(q => q.side < 0 && hypot(p.x - q.c.x, p.z - q.c.z, BOT + 9 - q.c.y) < q.r - 4)) continue;
        yield;
        const zone = max(2, zoneOf(p.x, p.z));
        // the cells around a stoma bend along the guard cells: in the leaf there is no air between them
        const by = pads.filter(e => hypot(e.x - p.x, e.z - p.z) < 30), o = voronoiOutline(p.x, p.z, nb(p), by.length ? 60 : 24, 0.992, by.length ? 27 : 14, by), seed = rng.next(), y0 = BOT + 2.5, y1 = BOT + 14;
        const fine = by.length && zone === 3 ? 48 : 0;                    // every sample of the outline, for the corners against the guard cells
        shell(mesher('outerClear', zone), o, columnRows(y0, y1, 0, 1.6, 1), fine || 14, seed, 0, false, true);
        if (zone !== 3) continue;
        ring(mesher('wallcap', 3), o, CUT[3], 1, 0, 0.5, fine * 2 || 28, seed, 0.6);
        shell(mesher('clear', 3), o, columnRows(y0, y1, 0.5, 1.6, 1, CUT[3]), fine || 14, seed, 0, true);
        ring(mesher('cyt', 3), o, CUT[3] - 0.03, 1, 0.5, 0.8, fine || 20, seed, 0);
        if (rng.next() < 0.35) nucCap(o, 3, rng.range(0, TAU), 2.2, CUT[3], rng.next(), 1, 2, 1.4);
      }
      const gm = new Mesher(), D = [], seen = stomata.filter(s => s.x > b12 + 4);
      for (const s of seen) {
        const { rot } = pads[stomata.indexOf(s)], seeds = [rng.next(), rng.next()], [ranges] = record({ guards: gm }, () => guardPair(gm, s, rot, seeds, D));
        if (!spot && zoneOf(s.x, s.z) === 3) this.cells.push({ kind: 'stoma', x: s.x, z: s.z, zone: 3, s, rot, seeds, seed: seeds[0], ranges });
      }
      if (gm.n) {
        const geo = gm.geometry();
        geo.setAttribute('aO', new THREE.Float32BufferAttribute(D, 3));
        this.merged.guards = this.add(geo, this.mat(cellMaterial('guard', { value: BOT + 14 }, { roughness: 0.5 }), 3), 'guard');
        // the pore opens onto the air under the leaf
        this.inst(new THREE.CircleGeometry(1, 24).rotateX(-PI / 2), this.mat(new THREE.MeshBasicMaterial({ color: 0x060a05 })), seen.map(s => new THREE.Matrix4().compose(new V3(s.x, BOT + 2.9, s.z), new Q4(), new V3(5.2, 1, 5.2))), null);
      }
      this.stoma = seen.filter(goodStoma).sort((a, b) => far(a) - far(b))[0] || null;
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

    if (vein) { yield* buildVein(this, { R: vR, yc: vY, yX: CUT[2], yP: CUT[3], x0: b12 - 34, x1: hw + 30, rng }); this.vein = true; this.setSick(); this.centre = new V3(0, CUT[2], 0); }
    else if (open) { if (this.opened) buildGland(this, this.opened); this.gland = true; this.centre = new V3(0, CUT[2], 0); }

    // ---- the merged meshes
    for (const [key, mesh, cap, kind] of mergedMeshes(this, K, this.group)) {
      this.merged[key] = mesh;
      if (cap) this.caps.push(mesh);
      if (kind === 'outerClear') this.peelOnly.push(mesh);              // the closed epidermis only shows on the way down
      yield;
    }
    this.info = { tubes: inBlock.length, glands: glands.length, stomata: stomata.filter(s => Math.abs(s.x) <= hw && Math.abs(s.z) <= hw).length, palisade: count.palisade, spongy: count.spongy, chl: count.chl, perCell: 0 };
    if (spot) { this.setPeel(this.peel); this.setDay(this.day); this.ready = true; return this.info; }
    const at = (x, z, zone) => new V3(x, CUT[zone], z), mid = { minL: -3.62, maxL: -3.02 };
    this.labelsSpec = [
      { text: 'Epiderme adaxial', pos: at(-118, 55, 0), ...mid, cls: 'lbl layer' },
      { text: 'Parênquima paliçádico', pos: at(-30, 75, 1), ...mid, cls: 'lbl layer' },
      { text: 'Parênquima lacunoso', pos: at(82, 70, 2), ...mid, cls: 'lbl layer' },
      { text: 'Epiderme abaxial, por dentro', pos: at(150, 60, 3), ...mid, cls: 'lbl layer' },
    ];
    const pick = (L, x, z) => L.sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))[0];
    const st = this.stoma || pick(stomata.filter(s => zoneOf(s.x, s.z) === 3), 140, -60), cr = pick(crystals.slice(), -112, -55);
    if (st) this.labelsSpec.push({ text: 'Estômato', pos: st.clone().add(new V3(0, 2, 8)), ...mid });
    if (cr) this.labelsSpec.push({ text: 'Cristal de oxalato de cálcio', pos: new V3(cr.x, yOf(D_PAL[0][0]), cr.z + IDIO.r), ...mid });
    if (glands[0]) this.labelsSpec.push({ text: 'Glândula de óleo', pos: at(glands[0].c.x, glands[0].c.z, zoneOf(glands[0].c.x, glands[0].c.z)), ...mid });
    // the cell in focus: the one asked for, or the opened column nearest to the middle of the block
    this.base = { pickables: this.pickables, caps: this.caps, labelsSpec: this.labelsSpec };
    this.firstCell = this.nearest(0, 0, 'palisade');
    yield* this.focusSteps(this.cells[where.focus] ? where.focus : this.firstCell);
    this.setPeel(this.peel); this.setDay(this.day);
    this.ready = true;
    return this.info;
  }

  // ---- the cell in focus (focus.js)
  // the opened cell of a kind (or of any) nearest to a place of the block: its index
  nearest(x, z, kind) {
    let best = -1, bd = 1e9;
    this.cells.forEach((c, i) => { const d = hypot(c.x - x, c.z - z); if (d < bd && (!kind || c.kind === kind) && hypot(c.x, c.z) < (c.kind === 'stoma' ? REACH_LOW : REACH)) { bd = d; best = i; } });
    return best;
  }
  // the cell to open for a ray into the block (from a camera above it): the one it meets, or the nearest that the cut has opened in
  // the same tissue. The epidermis has no chloroplasts: under the upper one comes the palisade, and in the lower one there are the
  // stomata. Out of the window, where the leaf is still closed, it is the cell in the middle of the block
  cellAt(ray) {
    if (!this.cells.length) return null;
    const p = new V3(), level = (y) => ray.intersectPlane(new THREE.Plane(new V3(0, 1, 0), -y), p);
    if (!level(this.TOP) || hypot(p.x, p.z) > 180) return { index: this.firstCell, kind: 'palisade', zone: -1, away: 0 };
    for (let z = 0; z < 4; z++) {
      if (!level(this.cutY[z]) || (z < 3 && this.zoneOf(p.x, p.z) !== z)) continue;
      const kind = z < 2 ? 'palisade' : z === 2 ? 'spongy' : 'stoma', i = this.nearest(p.x, p.z, kind);
      return i < 0 ? null : { index: i, kind, zone: z, away: hypot(this.cells[i].x - p.x, this.cells[i].z - p.z) };
    }
    return null;
  }
  // the top of a cell that can be opened
  cellTop(i) { const c = this.cells[i]; return this.focal?.index === i ? this.focal.top.clone() : new V3(c.x, c.kind === 'stoma' ? c.s.y + 0.3 : this.cutY[c.zone], c.z); }
  // the work, in short steps, of opening another cell of the block that is there. warm: draws it once out of sight, piece by piece
  *focusSteps(i, warm) {
    const F = yield* focusOn(this, i), all = [];
    if (warm) {
      F.group.traverse(o => { if (o.geometry) { all.push(o); o.visible = false; } });
      this.scene.add(F.group);
      let done = false;
      try { yield* warm(F.group); done = true; } finally { this.scene.remove(F.group); if (!done) for (const o of all) o.geometry.dispose(); }
      for (const o of all) o.visible = true;
    }
    this.install(F);
  }
  // the detail of a cell is ready: it takes the place of the light version, and the cell before it goes back
  install(F) {
    const old = this.focus;
    if (old) {
      this.hide(old.hide, false);
      this.group.remove(old.group);
      old.group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      for (const l of old.labels) l._el?.remove();
    }
    this.hide(F.hide, true);
    this.group.add(F.group);
    this.focus = F; this.focal = F.focal;
    this.info.perCell = F.focal.perCell;
    this.pickables = [...this.base.pickables, ...F.group.userData.picks];
    this.caps = [...this.base.caps, ...F.caps];
    this.labelsSpec = [...this.base.labelsSpec, ...F.labels];
    Object.assign(this, { movers: F.movers, gas: F.gas, gasAt: F.gasAt, placeMover: F.placeMover, moving: F.moving, movingMesh: F.movingMesh, avoid: -1, diveIndex: -1 });
    this.setPeel(this.peel); this.setDay(this.day); this.setZoom(this.zoomL ?? -3.3);
    this.update(this.lastTime ?? 0, true);
  }
  // takes triangles out of the merged meshes, or puts them back
  hide(ranges, away) {
    for (const [key, a, b] of ranges) {
      const m = this.merged[key], ix = m.geometry.index, full = (m.userData.full ||= ix.array.slice());
      if (away) ix.array.fill(0, a, b); else ix.array.set(full.subarray(a, b), a);
      ix.addUpdateRange(a, b - a); ix.needsUpdate = true;
    }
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
    this.focus?.lid?.(this.lid);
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
    this.zoomL = L;
    if (this.focal) this.uLit.value = THREE.MathUtils.smoothstep(-L, 4.15, 4.75);
    // the lid of the guard cells comes off as the view gets to them
    const lid = THREE.MathUtils.smoothstep(-L, 4.18, 4.42);
    if (lid !== this.lid) { this.lid = lid; this.focus?.lid?.(lid); }
    if (this.vapour) { const a = min(1, max(0, (-3.45 - L) / 0.2)) * min(1, max(0, (this.day.open - 0.1) * 4)); this.vapour.points.visible = a > 0.01; this.vapour.points.material.opacity = a; this.vapour.points.material.size = 2.6 - 1.8 * THREE.MathUtils.smoothstep(-L, 4.05, 4.5); }
    if (!this.gas) return;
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
    this.focus?.onPore?.(d.open);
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
    this.focus = null; this.cells = []; this.columns = []; this.merged = {}; this.shared = {}; this.moving = []; this.movingMesh = null; this.lid = 0;
    this.mats = []; this.labelsSpec = []; this.movers = []; this.caps = []; this.peelOnly = []; this.pickables = []; this.sickOnly = []; this.healthyOnly = [];
  }
}

// ------------------------------------------------------------------ geometry utilities
// the depth of the cut through the spongy tissue: 2 µm above the middle of a row of its cells, so that it opens them at their widest
function spongyCut(T) { const lim = min(122, T - 62), n = floor((lim - D_SPO - 11) / ROW); return n < 0 ? lim : D_SPO + 11 + ROW * n - 2; }
// how far (µm) the top of the ovoid b goes through the floor of a (ovoidRows of cellgeo.js), a above b
function overlap(a, b) {
  if (b.y >= a.y - 4 || b.y + b.h < a.y - a.h || hypot(a.o.cx - b.o.cx, a.o.cz - b.o.cz) > a.o.mean + b.o.mean + 6) return 0;
  const dome = (k) => Math.pow(max(0, 1 - Math.pow(k, 2.3)), 1 / 2.3);
  let d = 0;
  for (let i = 0; i < 16; i++) for (const k of [0, 0.25, 0.5, 0.75, 0.95]) {
    const t = i / 16 * TAU, r = b.o.rad(t) * k, dx = b.o.cx + cos(t) * r - a.o.cx, dz = b.o.cz + sin(t) * r - a.o.cz, ka = hypot(dx, dz) / a.o.rad(Math.atan2(dz, dx));
    if (ka < 1) d = max(d, b.y + b.h * dome(k) - (a.y - a.h * dome(ka)));
  }
  return d;
}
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
  const J = jitterTable(), C = AREOLE;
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
