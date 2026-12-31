// Testes do aplicativo num navegador de verdade.
//
// A viagem guiada e os voos de nível usam o modo de simulação do próprio aplicativo
// (?debug&sim=…, em src/main.js): ele roda a lógica real de cada quadro a 60 passos por segundo,
// sem desenhar. O caminho inteiro (corte, bloco de tecido, mergulho no cloroplasto, tilacoide) é
// percorrido em segundos e não depende da velocidade da placa de vídeo, que no CI é emulada.
import { test as base, expect } from '@playwright/test';

// O Cloudflare Web Analytics do index.html recusa (por CORS) os envios vindos do servidor local dos testes, e isso
// apareceria como erro no console. Nos testes, o script dele é trocado por um vazio.
async function semAnalytics(context) {
  await context.route('https://static.cloudflareinsights.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
}
const test = base.extend({
  context: async ({ context }, use) => { await semAnalytics(context); await use(context); },
});

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  return errors;
}

async function runSim(page, query) {
  await page.goto('/?debug&' + query);
  await page.waitForFunction(() => window.__simDone || window.loadErrorShown, null, { timeout: 200_000 });
  expect(await page.evaluate(() => String(window.__simDone)), query).not.toMatch(/^ERRO/);
  return page.evaluate(() => {
    const z = window.__lemonLeaf;
    return {
      loadError: window.loadErrorShown ? document.getElementById('loadText').textContent : null,
      L: z.view.L,
      key: z.frozen?.key ?? null,
      dive: z.tissue.diveIndex,
      tourButton: document.getElementById('tourBtn').textContent,
      log: document.getElementById('simlog')?.textContent ?? '',
    };
  });
}

test('monta a folha, as nervuras e as glândulas', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.waitForFunction(() => window.appReady || window.loadErrorShown, null, { timeout: 120_000 });
  const r = await page.evaluate(async () => {
    const { leafModel } = await import('/src/leafmodel.js');
    const M = leafModel();
    return { loadError: window.loadErrorShown ? document.getElementById('loadText').textContent : null, veins: M.veins.length, glands: M.glands.length };
  });
  expect(r.loadError).toBeNull();
  expect(r.veins).toBeGreaterThan(150);
  expect(r.glands).toBeGreaterThan(5000);
  expect(errors).toEqual([]);
});

test('viagem guiada vai da folha inteira até o tilacoide', async ({ page }) => {
  const errors = watchErrors(page);
  const r = await runSim(page, 'sim=tour&secs=110');
  expect(r.loadError).toBeNull();
  expect(r.key, r.log).toBe('lamina');                    // bloco de mesofilo montado na lâmina
  expect(r.dive, r.log).toBeGreaterThanOrEqual(0);        // entrou num cloroplasto da célula em foco
  expect(r.L, r.log).toBeLessThan(-6.05);                 // nível "Tilacoide — fotossíntese"
  expect(r.tourButton, r.log).toBe('▶ Viagem guiada');
  expect(errors).toEqual([]);
});

test('zoom contínuo com a roda desce até a membrana', async ({ page }) => {
  const errors = watchErrors(page);
  const r = await runSim(page, 'sim=zoom&n=70');
  expect(r.key, r.log).toBe('lamina');
  expect(r.dive, r.log).toBeGreaterThanOrEqual(0);
  expect(r.L, r.log).toBeLessThan(-7);
  expect(errors).toEqual([]);
});

// roda girada rápido (passos grandes e seguidos): o ponto em foco tem de acompanhar o mergulho até a
// membrana, de cima, em vez de ficar parado no estroma vazio (a tela escura de onde não se saía)
test('zoom rápido com a roda chega à membrana, visto de cima', async ({ page }) => {
  const errors = watchErrors(page);
  const r = await runSim(page, 'sim=zoom&n=26&dl=0.35&every=3');
  expect(r.key, r.log).toBe('lamina');
  expect(r.L, r.log).toBeLessThan(-7);
  const g = await page.evaluate(async () => {
    const { PATCH } = await import('/src/chloro.js');
    const z = window.__lemonLeaf, c = z.chl.camera;
    const up = { x: 0, y: 1, z: 0 }, f = { x: 0, y: 0, z: -1 };
    const q = c.quaternion, fw = [   // camera forward, in the chloroplast's frame
      2 * (q.x * q.z + q.w * q.y) * -1, 2 * (q.y * q.z - q.w * q.x) * -1, (1 - 2 * (q.x * q.x + q.y * q.y)) * -1];
    return { dist: c.position.distanceTo(PATCH), d: 10 ** z.view.L / 1e-9 / (2 * Math.tan(Math.PI * c.fov / 360)), down: -fw[1] };
  });
  expect(g.dist, JSON.stringify(g)).toBeLessThan(g.d * 1.5);   // the camera is right above the patch
  expect(g.down, JSON.stringify(g)).toBeGreaterThan(0.97);     // looking (almost) straight down
  expect(errors).toEqual([]);
});

test('o ponto sob o cursor fica sob o cursor, ao aproximar e ao afastar', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  const x = 560, y = 300;                                 // fora do centro da janela, sobre a lâmina
  await page.evaluate(async ([x, y]) => {
    const T = await import('/vendor/three/three.module.js'), z = window.__lemonLeaf, r = new T.Raycaster();
    r.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), z.leaf.camera);
    window.__p = z.leaf.pick(r).point.clone();
  }, [x, y]);
  const at = () => page.evaluate(([x, y]) => {
    const z = window.__lemonLeaf, q = window.__p.clone().project(z.leaf.camera);
    return { L: z.view.L, off: Math.hypot((q.x + 1) / 2 * innerWidth - x, (1 - q.y) / 2 * innerHeight - y) };
  }, [x, y]);
  await page.mouse.move(x, y);
  for (const [clicks, delta, ok] of [[6, -120, (L) => L < -1.75], [3, 120, (L) => L > -1.5]]) {
    for (let i = 0; i < clicks; i++) await page.mouse.wheel(0, delta);
    await expect.poll(async () => ok((await at()).L), { timeout: 60_000 }).toBe(true);
    await expect.poll(async () => (await at()).off, { timeout: 30_000 }).toBeLessThan(3);
  }
  expect(errors).toEqual([]);
});

test('cada botão de nível chega ao seu nível', async ({ page }) => {
  const errors = watchErrors(page);
  for (const [to, lo, hi] of [[2, -2.95, -2.2], [4, -4.75, -3.75], [5, -6.05, -4.75]]) {
    const r = await runSim(page, `sim=level&to=${to}&secs=24`);
    expect(r.L, r.log).toBeGreaterThan(lo);
    expect(r.L, r.log).toBeLessThanOrEqual(hi);
  }
  expect(errors).toEqual([]);
});

test('busca sem acento acha a glândula de óleo', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  await page.fill('#search', 'glandula de oleo');
  await page.dispatchEvent('#search', 'change');
  await page.waitForFunction(() => window.__lemonLeaf.leaf.colorMode === 'backlit', null, { timeout: 60_000 });   // no CI, às vezes 10 s não bastam
  expect(errors).toEqual([]);
});

test('link da vista volta ao mesmo cloroplasto', async ({ page, context }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=level&to=5&secs=24');
  const a = await page.evaluate(() => ({ url: window.__lemonLeaf.viewLink(), dive: window.__lemonLeaf.tissue.diveIndex, L: window.__lemonLeaf.view.L }));
  await page.goto('about:blank');                          // the first view stops drawing (software WebGL)
  const p2 = await context.newPage();
  const e2 = watchErrors(p2);
  // troca a busca inteira: viewLink() passa pelo URLSearchParams e devolve "?debug=&sim=...",
  // então procurar o texto exato da ida não casa, e a página 2 refazia o voo em vez de abrir o link
  await p2.goto(a.url.replace(/\?[^#]*/, '?debug&sim=idle&secs=12'));
  await p2.waitForFunction(() => window.__simDone, null, { timeout: 200_000 });
  const b = await p2.evaluate(() => ({ dive: window.__lemonLeaf.tissue.diveIndex, L: window.__lemonLeaf.view.L, key: window.__lemonLeaf.frozen?.key }));
  expect(b.key).toBe('lamina');
  expect(b.dive).toBe(a.dive);
  expect(Math.abs(b.L - a.L)).toBeLessThan(0.02);
  expect(errors).toEqual([]);
  expect(e2).toEqual([]);
});

test('reduzir movimento: a fotossíntese não começa sozinha', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  await semAnalytics(ctx);
  const page = await ctx.newPage();
  await page.goto('/');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  expect(await page.evaluate(() => window.__lemonLeaf.chl.auto)).toBe(false);
  await ctx.close();
});

test('janela "Dados e fontes" prende o foco e o Esc o devolve', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  await page.click('#srcBtn');
  await expect(page.locator('#sources')).toBeVisible();
  for (let i = 0; i < 40; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.getElementById('sources').contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#sources')).toBeHidden();
  expect(await page.evaluate(() => document.activeElement.id)).toBe('srcBtn');
});

test('celular: painéis não se sobrepõem', async ({ browser, browserName }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, ...(browserName === 'firefox' ? {} : { isMobile: true }) });
  await semAnalytics(ctx);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto('/');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  const boxes = await page.evaluate(() => ['top', 'levels', 'panel', 'leafCtl', 'dayCtl', 'hud'].map((id) => {
    const r = document.getElementById(id).getBoundingClientRect();
    return { id, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
  }));
  for (const b of boxes) { expect(b.x0, b.id).toBeGreaterThanOrEqual(-1); expect(b.x1, b.id).toBeLessThanOrEqual(391); }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    const over = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 2 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 2;
    expect(over, `${a.id} × ${b.id}`).toBe(false);
  }
  expect(errors).toEqual([]);
  await ctx.close();
});

// parte da parede da célula em foco, abaixo do corte, que tem um cloroplasto na frente
const wallCover = (page) => page.evaluate(() => {
  const t = window.__lemonLeaf.tissue, f = t.focal, c = t.cells[f.index], round = f.kind === 'spongy', o = round ? c.o : c.fo, V = f.top.constructor;
  const y0 = round ? c.yc - c.h : c.y0, k = (y) => (round ? Math.pow(Math.max(0, 1 - Math.pow(Math.abs((y - c.yc) / c.h), 2.3)), 1 / 2.3) : 1);
  const P = f.chl.map((q) => ({ pos: q.pos, inv: q.quat.clone().invert(), ax: q.ax })), n = 90, dy = (f.top.y - y0) / n;
  let all = 0, on = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < 180; j++) {
    const y = y0 + (i + 0.5) * dy, a = j * Math.PI / 90, r = o.rad(a) * k(y), dA = r * Math.hypot(dy, o.rad(a) * (k(y + dy / 2) - k(y - dy / 2)));
    const w = new V(o.cx + Math.cos(a) * r, y, o.cz + Math.sin(a) * r);
    all += dA;
    if (P.some((q) => { const d = w.clone().sub(q.pos).applyQuaternion(q.inv); return (d.x / q.ax[0]) ** 2 + (d.z / q.ax[2]) ** 2 < 1 && Math.abs(d.y) < 2.6; })) on += dA;
  }
  return on / all;
});

test('a célula aberta tem as organelas, e o painel e a busca as explicam', async ({ page }) => {
  await runSim(page, 'sim=level&to=4&secs=24');
  const r = await page.evaluate(() => {
    const t = window.__lemonLeaf.tissue;
    const types = new Set(t.pickables.map((o) => o.userData.type));
    return { types: [...types], perCell: t.info.perCell, chl: t.focal.chl.length, dive: t.topChloroplast(), labels: t.labelsSpec.map((l) => l.text), finite: t.focal.chl.every((c) => Number.isFinite(c.pos.x + c.pos.y + c.pos.z)) };
  });
  for (const k of ['wall', 'cytoplasm', 'chloroplast', 'nucleus', 'mitochondrion', 'peroxisome', 'golgi', 'er', 'palisade', 'spongy', 'guard', 'crystal']) expect(r.types, k).toContain(k);
  expect(r.perCell).toBeGreaterThan(25);
  expect(r.perCell).toBeLessThan(45);
  expect(Math.abs(await wallCover(page) - 0.32)).toBeLessThan(0.05);       // a cobertura medida em tangerina (README)
  expect(r.finite).toBe(true);
  expect(r.dive).toBe(r.chl - 1);
  for (const l of ['Parede celular', 'Núcleo', 'Vacúolo', 'Mitocôndria', 'Peroxissomo']) expect(r.labels).toContain(l);
  await expect(page.locator('#panelBody h2')).toHaveText('Célula do paliçádico, aberta');
  await runSim(page, 'sim=search&q=nucleo&secs=26');
  await expect(page.locator('#panelBody .parts li.on b')).toHaveText('Núcleo', { timeout: 30000 });
});

// um teste por célula: no CI, com o WebGL por software, as três num teste só passavam do limite de tempo
const aimState = (page) => page.evaluate(() => { const z = window.__lemonLeaf, t = z.tissue; return { ...window.__aim, got: t.focal.index, kind: t.focal.kind, first: t.firstCell, dive: t.diveIndex, L: z.view.L, d: z.view.T.clone().sub(z.frozen.O).applyQuaternion(z.frozen.q.clone().invert()).multiplyScalar(1e3).distanceTo(t.focal.top) }; });

test('a roda abre a célula que está sob o cursor: uma coluna do paliçádico', async ({ page }) => {
  const errors = watchErrors(page);
  // uma coluna do paliçádico que não é a do meio do bloco: fica sob o cursor enquanto cresce e termina no centro
  await runSim(page, 'sim=aim&kind=palisade&bx=-45&bz=40&n=9');
  const s = await aimState(page);
  expect(s.got).toBe(s.want); expect(s.want).not.toBe(s.first);
  expect(s.off).toBeLessThan(14);                          // px, enquanto o campo passa de 0,5 para 0,25 mm
  expect(s.L).toBeLessThan(-4.2); expect(s.d).toBeLessThan(1.5);
  await expect(page.locator('#panelBody h2')).toHaveText('Célula do paliçádico, aberta');
  expect(errors).toEqual([]);
});

test('a roda abre a célula que está sob o cursor: uma do lacunoso, e por ela até o cloroplasto', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=aim&kind=spongy&bx=82&bz=-30&n=18');
  const s = await aimState(page);
  expect([s.got, s.kind]).toEqual([s.want, 'spongy']);
  expect(s.off).toBeLessThan(14);
  expect(s.dive).toBeGreaterThan(0); expect(s.L).toBeLessThan(-5.2);
  await expect(page.locator('#panelBody h2')).toHaveText('Cloroplasto');
  expect(errors).toEqual([]);
});

test('a roda abre a célula que está sob o cursor: num estômato, termina dentro das células-guarda', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=aim&kind=stoma&bx=130&bz=0&n=18');
  const s = await aimState(page);
  expect([s.got, s.kind, s.dive]).toEqual([s.want, 'stoma', -1]);
  expect(s.L).toBeCloseTo(-4.72, 2);
  await expect(page.locator('#panelBody h2')).toHaveText('Células-guarda, abertas');
  expect(errors).toEqual([]);
});

test('célula do lacunoso: organelas, e o link volta à mesma célula', async ({ page, context }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=spongy&secs=22');
  await expect(page.locator('#panelBody h2')).toHaveText('Célula do lacunoso, aberta');
  const a = await page.evaluate(() => {
    const z = window.__lemonLeaf, t = z.tissue, f = t.focal, c = t.cells[f.index];
    const dome = (k) => Math.pow(Math.max(0, 1 - Math.pow(k, 2.3)), 1 / 2.3);
    // nenhum cloroplasto atravessa a parede (o centro de cada um fica do lado de dentro) nem passa do corte
    const inside = f.chl.every(({ pos }) => { const d = Math.hypot(pos.x - c.o.cx, pos.z - c.o.cz) / c.o.rad(Math.atan2(pos.z - c.o.cz, pos.x - c.o.cx)); return d < 1 && pos.y > c.yc - c.h * dome(d) + 0.5 && pos.y < f.top.y + 1; });
    let near = 1e9;                                        // e nenhum se sobrepõe a outro
    f.chl.forEach((p, i) => f.chl.forEach((q, j) => { if (j > i) near = Math.min(near, p.pos.distanceTo(q.pos)); }));
    return { index: f.index, perCell: t.info.perCell, types: [...new Set(t.pickables.map((o) => o.userData.type))], n: f.chl.length, dive: f.dive, inside, near, labels: t.labelsSpec.map((l) => l.text), url: z.viewLink() };
  });
  for (const k of ['wall', 'cytoplasm', 'chloroplast', 'nucleus', 'mitochondrion', 'peroxisome', 'golgi', 'er', 'vacuole']) expect(a.types, k).toContain(k);
  expect([a.dive, a.inside]).toEqual([a.n - 1, true]);
  expect(a.near).toBeGreaterThan(2);
  expect(Math.abs(await wallCover(page) - 0.32)).toBeLessThan(0.05);
  expect(a.perCell).toBeGreaterThan(60); expect(a.perCell).toBeLessThan(90);
  expect(a.labels).toContain('O zoom entra neste cloroplasto');
  // a mesma célula, pelo link
  await page.goto('about:blank');
  const p2 = await context.newPage();
  await p2.goto(a.url.replace(/\?[^#]*/, '?debug&sim=idle&secs=12'));
  await p2.waitForFunction(() => window.__simDone, null, { timeout: 200_000 });
  expect(await p2.evaluate(() => [window.__lemonLeaf.tissue.focal.index, window.__lemonLeaf.tissue.focal.kind])).toEqual([a.index, 'spongy']);
  await p2.close();
  expect(errors).toEqual([]);
});

test('do lacunoso o nível 4 volta ao paliçádico, e o bloco volta a ser o que era', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=spongy&secs=22&then=4');
  await expect(page.locator('#panelBody h2')).toHaveText('Célula do paliçádico, aberta');
  // abrir outras células e voltar à primeira deixa as malhas do bloco como estavam
  const same = await page.evaluate(() => {
    const t = window.__lemonLeaf.tissue, sum = () => Object.values(t.merged).map((m) => m.geometry.index.array.reduce((s, v, i) => (s * 31 + v * (i % 97)) % 1000003, 7)).join();
    const open = (i) => { for (const g = t.focusSteps(i); !g.next().done;); };
    open(t.firstCell); const before = sum();
    open(t.nearest(80, 0, 'spongy')); const other = sum(); open(t.nearest(130, 0, 'stoma')); open(t.firstCell);
    return [before !== other, sum() === before];
  });
  expect(same).toEqual([true, true]);
  expect(errors).toEqual([]);
});

const openedAt = (page) => page.evaluate(() => { const w = window.__lemonLeaf.frozen?.where; return w && { x: w.x, y: w.y, kind: window.__lemonLeaf.tissue.focal.kind, L: window.__lemonLeaf.view.L }; });

test('do corte se entra em 3D numa célula do mesmo tecido, no mesmo ponto da folha', async ({ page }) => {
  const errors = watchErrors(page), hash = '#T=0,1.8,-8.2&L=-3.2&o=1.5708,0.1&n=0,0.967,0.255&corte=tra,0';
  await page.goto('/?debug' + hash);
  await expect(page.locator('#in3d')).toHaveText('Abrir uma célula do lacunoso', { timeout: 60_000 });   // o centro da vista está no lacunoso
  const from = await page.evaluate(async () => { const m = await import('/src/leafmodel.js'), T = window.__lemonLeaf.view.T; return [T.x - m.world(0, 0)[0], -T.z]; });
  await page.goto('about:blank');
  await runSim(page, 'sim=click&id=in3d&secs=40' + hash);
  const cut = await openedAt(page);
  expect(cut).toBeTruthy(); expect(cut.kind).toBe('spongy'); expect(cut.L).toBeLessThan(-4);
  expect(Math.hypot(cut.x - from[0], cut.y - from[1])).toBeLessThan(0.7);
  expect(await page.locator('#clipAxis').inputValue()).toBe('none');
  expect(errors).toEqual([]);
});

test('da face de baixo se entra nas células-guarda, no mesmo ponto da folha', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=under&secs=16');
  const from = await page.evaluate(async () => { const u = await import('/src/under.js'); return { p: u.lowerLeaf(window.__lemonLeaf.view.T), url: window.__lemonLeaf.viewLink().split('#')[1] }; });
  await page.goto('about:blank');
  await runSim(page, 'sim=click&id=guardBtn&secs=44#' + from.url);
  const g = await openedAt(page);
  expect([g.kind, Math.hypot(g.x - from.p[0], g.y - from.p[1]) < 0.5]).toEqual(['stoma', true]);
  await expect(page.locator('#panelBody h2')).toHaveText('Células-guarda, abertas');
  expect(errors).toEqual([]);
});

test('o bloco montado em fatias é igual ao montado de uma vez', async ({ page }) => {
  await runSim(page, 'sim=idle&secs=1');
  const r = await page.evaluate(async () => {
    const { TissueScene } = await import('/src/tissue.js');
    const where = { x: 37.6, y: 9.2, eL: [1, 0], mL: [0, -1] };
    const sum = (t) => { let n = 0, h = 0; t.scene.traverse((o) => { const p = o.geometry?.attributes.position; if (p) { n += p.count; for (let i = 0; i < p.count; i += 997) h += p.getX(i) + p.getY(i) * 2 + p.getZ(i) * 3; } }); return [n, h]; };
    const a = new TissueScene(), b = new TissueScene();
    a.build(where);
    let steps = 0;
    for (const g = b.buildSteps(where); !g.next().done;) steps++;
    return { a: sum(a), b: sum(b), steps, ready: b.ready };
  });
  expect(r.ready).toBe(true);
  expect(r.steps).toBeGreaterThan(100);
  expect(r.b).toEqual(r.a);
});

test('a hora do dia abre e fecha os estômatos, muda o amido e para a fotossíntese', async ({ page }) => {
  const errors = watchErrors(page);
  const r = await runSim(page, 'sim=stoma&secs=26');
  expect(r.L, r.log).toBeLessThan(-3.9);
  await expect(page.locator('#panelBody h2')).toHaveText('Estômato, visto de dentro da folha');
  const at = (h) => page.evaluate(async (hh) => {
    const { PORE } = await import('/src/day.js');
    const z = window.__lemonLeaf;
    const el = document.getElementById('dayHour'); el.value = hh; el.dispatchEvent(new Event('input'));
    return { pore: PORE.value, starch: z.chl.starch[0].mesh.scale.x, night: z.chl.night, gas: z.tissue.night, tint: !document.getElementById('tint').hidden, text: document.getElementById('dayText').textContent };
  }, h);
  const morning = await at(10), noon = await at(13), dusk = await at(17.9), night = await at(23), dawn = await at(5.9);
  expect(morning.pore).toBeGreaterThan(0.9);
  expect(noon.pore).toBeLessThan(morning.pore - 0.2);      // a depressão do meio-dia
  expect(night.pore).toBeLessThan(0.1);
  expect(dusk.starch).toBeGreaterThan(morning.starch);
  expect(morning.starch).toBeGreaterThan(dawn.starch);
  expect([morning.night, morning.gas, morning.tint]).toEqual([false, false, false]);
  expect([night.night, night.gas, night.tint]).toEqual([true, true, true]);
  expect(night.text).toContain('23:00 · noite');
  expect(errors).toEqual([]);
});

test('a nervura abre com xilema e floema, e dela se volta para a célula', async ({ page, context }) => {
  const errors = watchErrors(page);
  const r = await runSim(page, 'sim=vein&secs=20');
  expect(r.key, r.log).toBe('lamina');
  const v = await page.evaluate(() => {
    const z = window.__lemonLeaf, t = z.tissue, f = t.flow, types = new Set(t.pickables.map((o) => o.userData.type));
    const mean = (k) => { const a = f.points.geometry.attributes.position, L = f.L.map((p, i) => [p, i]).filter(([p]) => !p.side && p.water === k && Math.abs(p.ph - 0.5) < 0.3); return () => L.reduce((s, [, i]) => s + a.getX(i), 0) / L.length; };
    f.water = f.sugar = 0; f.update(0, 1, 1);
    const w = mean(true), s = mean(false), w0 = w(), s0 = s();
    f.update(0.5, 1, 1);
    z.setHour(20);
    return { vein: t.vein, types: [...types], water: w() - w0, sugar: s() - s0, url: z.viewLink() };
  });
  expect(v.vein).toBe(true);
  for (const k of ['xylem', 'sieve', 'companion', 'parenchyma', 'sheath']) expect(v.types, k).toContain(k);
  expect(v.water).toBeGreaterThan(0);                      // da nervura central para a margem
  expect(v.sugar).toBeLessThan(0);                         // no sentido contrário
  await expect(page.locator('#panelBody h2')).toHaveText('Nervura aberta: xilema e floema');
  // o link guarda a nervura e a hora
  await page.goto('about:blank');                          // the first view stops drawing (software WebGL)
  const p2 = await context.newPage();
  await p2.goto(v.url.replace(/\?[^#]*/, '?debug&sim=idle&secs=12'));
  await p2.waitForFunction(() => window.__simDone, null, { timeout: 200_000 });
  expect(await p2.evaluate(() => [window.__lemonLeaf.tissue.vein, window.__lemonLeaf.day.h])).toEqual([true, 20]);
  await p2.close();
  const c = await runSim(page, 'sim=vein&secs=20&then=4');
  expect(c.L, c.log).toBeLessThan(-4);
  expect(await page.evaluate(() => [window.__lemonLeaf.tissue.vein, !!window.__lemonLeaf.tissue.focal])).toEqual([false, true]);
  expect(errors).toEqual([]);
});

test('celular deitado: painéis não se sobrepõem; toque duplo e pinça aproximam', async ({ browser, browserName }) => {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 360 }, hasTouch: true, ...(browserName === 'firefox' ? {} : { isMobile: true }) });
  await semAnalytics(ctx);
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto('/');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  const boxes = await page.evaluate(() => ['top', 'levels', 'panel', 'leafCtl', 'dayCtl', 'hud'].map((id) => {
    const r = document.getElementById(id).getBoundingClientRect();
    return { id, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
  }));
  for (const b of boxes) { expect(b.x0, b.id).toBeGreaterThanOrEqual(-1); expect(b.x1, b.id).toBeLessThanOrEqual(801); expect(b.y1, b.id).toBeLessThanOrEqual(361); }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    expect(Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 2 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 2, `${a.id} × ${b.id}`).toBe(false);
  }
  const touch = (list) => page.evaluate((L) => {
    const c = document.getElementById('view'); c.setPointerCapture = () => {};
    // todos criados antes: a hora de cada toque é a do dedo, mesmo que o primeiro demore a ser tratado
    const evs = L.map(([type, id, x, y]) => new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, button: type === 'pointermove' ? -1 : 0, bubbles: true }));
    for (const e of evs) { c.dispatchEvent(e); if (e.type === 'pointerup') { const t = performance.now(); while (performance.now() - t < 400); } }   // um aparelho lento
  }, list);
  const L = () => page.evaluate(() => window.__lemonLeaf.view.L);
  const l0 = await L();
  await touch([['pointerdown', 1, 400, 200], ['pointerup', 1, 400, 200], ['pointerdown', 1, 404, 202], ['pointerup', 1, 404, 202]]);
  await page.waitForFunction((l) => window.__lemonLeaf.view.L < l - 0.4, l0, { timeout: 60_000 });
  await page.waitForFunction(() => { const v = window.__lemonLeaf.view.L, p = window.__p; window.__p = v; return p !== undefined && Math.abs(v - p) < 1e-5; }, null, { polling: 300, timeout: 60_000 });
  const l1 = await L();
  await touch([['pointerdown', 1, 380, 200], ['pointerdown', 2, 420, 200], ['pointermove', 1, 340, 200], ['pointermove', 2, 460, 200], ['pointerup', 1, 340, 200], ['pointerup', 2, 460, 200]]);
  await page.waitForFunction((l) => window.__lemonLeaf.view.L < l - 0.3, l1, { timeout: 60_000 });
  expect(errors).toEqual([]);
  await ctx.close();
});

test('ciclo de Calvin: a conta dos carbonos fecha, o Esc fecha a janela e à noite ele para', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=level&to=6&secs=30');
  const r = await page.evaluate(async () => {
    const { calvinAt } = await import('/src/calvin.js');
    const a = Array.from({ length: 200 }, (_, i) => calvinAt(i / 200));
    return { carbons: [...new Set(a.map((s) => s.carbons))], end: [a[199].atp, a[199].nadph, a[199].out], first: a[0].ring.length, last: a[199].ring.length };
  });
  expect(r).toEqual({ carbons: [18], end: [9, 6, 1], first: 3, last: 3 });
  await page.evaluate(() => { window.__lemonLeaf.chl.auto = false; window.__lemonLeaf.chl.tau = -1; });
  await page.click('#calvinBtn');
  await expect(page.locator('#calvin')).toBeVisible();
  await page.click('#calvin [data-k="1"]');
  await expect(page.locator('#calvin [data-k="1"]')).toHaveClass(/on/);
  await page.locator('#calvinClose').press('ArrowLeft');
  await page.keyboard.press('Escape');
  await expect(page.locator('#calvin')).toBeHidden();
  await page.evaluate(() => window.__lemonLeaf.setHour(23));
  await page.click('#calvinBtn');
  await expect(page.locator('#calvinCount')).toContainText('o ciclo está parado');
  await page.click('#calvinPlay');
  expect(await page.evaluate(() => window.__lemonLeaf.day.h)).toBe(10);
  await expect(page.locator('#calvinCount')).toContainText('Nesta rodada');
  expect(errors).toEqual([]);
});

test('com o corte ligado, os rótulos passam para a parte que sobrou', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  const at = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.lbl')].map((e) => [e.textContent, +e.style.opacity > 0.5 ? parseFloat(e.style.transform.slice(10)) : null])));
  const blade = ['Margem', 'Nervura central', 'Lâmina foliar'];
  await expect.poll(async () => (await at()).Margem ?? null).not.toBeNull();
  const whole = await at();
  for (const k of blade) expect(whole[k], k).not.toBeNull();
  await page.selectOption('#clipAxis', 'tra');
  await expect.poll(async () => (await at()).Margem, { timeout: 30_000 }).toBeLessThan(whole.Margem - 20);
  const half = await at();
  for (const k of blade) { expect(half[k], k).not.toBeNull(); expect(half[k], k).toBeLessThan(whole[k] - 20); }
  // sem lâmina nenhuma, não sobra rótulo dela
  await page.locator('#clipPos').evaluate((e) => { e.value = -1; e.dispatchEvent(new Event('input')); });
  await expect.poll(async () => (await at()).Margem, { timeout: 30_000 }).toBeNull();
  const none = await at();
  for (const k of blade) expect(none[k], k).toBeNull();
  expect(none.Ramo).not.toBeNull();
  expect(errors).toEqual([]);
});

test('a face de baixo: o zoom para num estômato, que abre e fecha, e dela se volta para a célula', async ({ page, context }) => {
  const errors = watchErrors(page);
  const r = await runSim(page, 'sim=under&secs=16');
  expect(r.L, r.log).toBeCloseTo(-4.05, 1);
  expect(r.key).toBeNull();                                // por baixo o bloco de tecido não se abre
  await expect(page.locator('#panelBody h2')).toHaveText('Estômato, visto de fora');
  const v = await page.evaluate(async () => {
    const u = await import('/src/under.js'), z = window.__lemonLeaf, [x, y] = u.lowerLeaf(z.view.T), gas = () => z.leaf.gas.points.visible;
    const near = u.stomataNear(x, y, 0.5).length, open = gas();
    z.setHour(1);
    const until = performance.now() + 20000;
    while (gas() && performance.now() < until) await new Promise((f) => setTimeout(f, 100));
    const shut = gas(); z.setHour(10);
    return { off: u.stomataNear(x, y, 0.1)[0].d, near, open, shut, under: z.view.frame.under, url: z.viewLink() };
  });
  expect(v.off).toBeLessThan(0.002);                       // o estômato está no centro
  expect([v.under, v.open, v.shut]).toEqual([true, true, false]);
  // Por mm², bem abaixo dos 400/mm² medidos: o disco de 0,5 mm atravessa várias aréolas, e não há estômatos
  // sobre as nervuras. A faixa caiu de 270-430 para 200-360 quando as aréolas passaram de 5,7
  // para 16 por mm² (medida em folha de limoeiro) e as nervuras miúdas passaram a tomar mais superfície:
  // a densidade realizada foi de ~327 para ~279 por mm². Se mudar o tamanho das aréolas, reveja estes limites.
  expect(v.near / (Math.PI * 0.25)).toBeGreaterThan(200);
  expect(v.near / (Math.PI * 0.25)).toBeLessThan(360);
  await page.goto('about:blank');
  const p2 = await context.newPage();
  await p2.goto(v.url.replace(/\?[^#]*/, '?debug&sim=idle&secs=6'));
  await p2.waitForFunction(() => window.__simDone, null, { timeout: 200_000 });
  const b = await p2.evaluate(() => [window.__lemonLeaf.view.L, window.__lemonLeaf.view.frame?.under]);
  expect(b[0]).toBeCloseTo(-4.05, 1); expect(b[1]).toBe(true);
  await p2.close();
  const c = await runSim(page, 'sim=under&secs=16&then=4');
  expect(c.L, c.log).toBeLessThan(-4);
  expect([c.key, await page.evaluate(() => window.__lemonLeaf.view.frame.under)]).toEqual(['lamina', false]);
  expect(errors).toEqual([]);
});

test('a glândula de óleo se abre, com epitélio e óleo, e o link volta a ela', async ({ page, context }) => {
  const errors = watchErrors(page);
  const r = await runSim(page, 'sim=gland&secs=20');
  expect(r.key, r.log).toBe('lamina');
  await expect(page.locator('#panelBody h2')).toHaveText('Glândula de óleo, aberta');
  const v = await page.evaluate(() => { const z = window.__lemonLeaf, t = z.tissue; return { gland: t.gland, types: [...new Set(t.pickables.map((o) => o.userData.type))], url: z.viewLink() }; });
  expect(v.gland).toBe(true);
  for (const k of ['epithelium', 'oil', 'spongy']) expect(v.types, k).toContain(k);
  await page.goto('about:blank');
  const p2 = await context.newPage();
  await p2.goto(v.url.replace(/\?[^#]*/, '?debug&sim=idle&secs=12'));
  await p2.waitForFunction(() => window.__simDone, null, { timeout: 200_000 });
  expect(await p2.evaluate(() => window.__lemonLeaf.tissue.gland)).toBe(true);
  await p2.close();
  const c = await runSim(page, 'sim=gland&secs=20&then=4');
  expect(c.L, c.log).toBeLessThan(-4);
  expect(await page.evaluate(() => [window.__lemonLeaf.tissue.gland, !!window.__lemonLeaf.tissue.focal])).toEqual([false, true]);
  expect(errors).toEqual([]);
});

test('os nomes das nervuras: cada tipo tem o seu, e o painel o explica', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?debug');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  const r = await page.evaluate(async () => {
    const { leafModel, partAt, VEIN_KINDS, halfWidth } = await import('/src/leafmodel.js');
    const { PARTS } = await import('/src/info.js');
    const out = {};
    for (const v of leafModel().veins) {
      const p = v.pts[v.pts.length >> 1], o = out[v.kind] ||= { n: 0, named: 0, title: PARTS[v.kind]?.title, out: 0 };
      const at = partAt(p[0], p[1])?.part;
      if (at === 'gland') continue;                       // há uma glândula em cima deste ponto
      o.n++; if (at === v.kind) o.named++;
      o.out += Math.abs(p[1]) / halfWidth(p[0]);          // 0 na nervura central, 1 na margem
    }
    return { kinds: VEIN_KINDS, out };
  });
  expect(Object.keys(r.out).sort()).toEqual([...r.kinds].sort());
  for (const k of r.kinds) {
    expect(r.out[k].title, k).toMatch(/^Nervura/);
    expect(r.out[k].named / r.out[k].n, k).toBeGreaterThan(0.9);
  }
  expect(new Set(r.kinds.map((k) => r.out[k].title)).size).toBe(r.kinds.length);
  expect(r.out.intramarginal.out / r.out.intramarginal.n).toBeGreaterThan(0.85);      // a intramarginal corre junto à margem
  expect(r.out.intersecondary.out / r.out.intersecondary.n).toBeLessThan(0.7);        // a intersecundária se perde na lâmina
  expect(errors).toEqual([]);
});

test('terminações livres: quantas a folha de limoeiro tem, e no lugar em que a lâmina as desenha', async ({ page }) => {
  await page.goto('/?debug');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  const r = await page.evaluate(async () => {
    const { freeEndings, minorVein } = await import('/src/leafmodel.js');
    const F = freeEndings(30, 6, 45, 14);
    const off = F.map((s) => Math.max(...[0.3, 0.7].map((t) => minorVein(s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t).d)));
    return { mm2: F.length / (15 * 8), off: Math.max(...off) };
  });
  expect(r.mm2).toBeGreaterThan(14);                      // 16 a 19 por mm² (Gupta e Singh 2019)
  expect(r.mm2).toBeLessThan(20);
  expect(r.off).toBeLessThan(0.002);                      // mm
});

test('a epiderme e a parede da glândula usam as mesmas medidas na lâmina, no corte e no bloco', async ({ page }) => {
  await page.goto('/?debug');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  const r = await page.evaluate(async () => {
    const m = await import('/src/leafmodel.js'), src = async (f) => (await fetch('/src/' + f)).text();
    return { cell: m.GLAND_CELL, sheath: m.SHEATH, lining: m.LINING, files: await Promise.all(['leaf.js', 'section.js', 'tissue.js', 'cellshaders.js', 'gland.js'].map(src)) };
  });
  const [leaf, section, tissue, cells, gland] = r.files;
  expect(r.lining).toBeCloseTo(2 * r.sheath, 6);          // três camadas de bainha e três de epitélio
  expect(r.sheath).toBeCloseTo(3 * r.cell, 6);
  for (const [name, s] of Object.entries({ leaf, section, tissue })) expect(s, name).toContain('EPI_CELL');
  for (const [name, s] of Object.entries({ section, cells, gland })) expect(s, name).toContain('LINING');
});

test('a conta de prótons da fotossíntese: 12 entram no lúmen e os mesmos 12 saem', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=level&to=6&secs=26');
  const n = await page.evaluate(() => {
    const c = window.__lemonLeaf.chl, at = {};
    c.auto = false; c.fire();
    for (let i = 0, t = 1e4; i < 14 * 60 && c.tau >= 0; i++) {
      c.update(1 / 60, t += 1 / 60, 1);
      for (const s of [1, 4.5, 6.5, 12]) if (at[s] === undefined && c.tau >= s) at[s] = c.parts.h.count;
    }
    return at;
  });
  expect(n[4.5] - n[1]).toBe(4);                          // da água
  expect(n[6.5] - n[1]).toBe(12);                         // e 8 no citocromo b6f
  expect(n[12]).toBe(n[1]);                               // e todos saíram pela ATP sintase
  expect(errors).toEqual([]);
});

test('no tilacoide, a vista se abre para as últimas etapas e volta', async ({ page }) => {
  const errors = watchErrors(page);
  const r = await runSim(page, 'sim=tour&secs=110');
  const L = await page.evaluate(() => {                   // o recuo mais aberto depois de a vista chegar ao tilacoide
    const L = window.__TRACE.map((p) => p[1]), first = L.findIndex((x) => x < -6.95);
    return { max: Math.max(...L.slice(first)), min: Math.min(...L.slice(first)) };
  });
  expect(L.max, r.log).toBeGreaterThan(-6.9);
  expect(L.max, r.log).toBeLessThan(-6.05);
  expect(errors).toEqual([]);
});

test('fotorrespiração: de 10 carbonos, 9 voltam e 1 sai como CO₂', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=level&to=5&secs=28');
  const r = await page.evaluate(async () => {
    const { photorespAt } = await import('/src/photoresp.js');
    const a = Array.from({ length: 200 }, (_, i) => photorespAt(i / 200)), z = a[199];
    return { carbons: [...new Set(a.map((s) => s.carbons))], lost: z.co2, pga: [...z.main, ...z.kept].map((m) => m.c + '+' + m.p), phases: [...new Set(a.map((s) => s.phase))] };
  });
  expect(r).toEqual({ carbons: [10], lost: 1, pga: ['3+1', '3+1', '3+1'], phases: [0, 1, 2, 3] });
  await page.click('#respBtn');
  await expect(page.locator('#photoresp')).toBeVisible();
  await page.click('#photoresp [data-k="2"]');
  await expect(page.locator('#photoresp [data-k="2"]')).toHaveClass(/on/);
  await page.click('#photorespClose');
  await page.evaluate(() => window.__lemonLeaf.setHour(23));
  await page.click('#respBtn');
  await expect(page.locator('#photorespCount')).toContainText('a fotorrespiração para');
  expect(errors).toEqual([]);
});

test('as nervuras e glândulas desenhadas na lâmina estão onde o modelo as põe', async ({ page }) => {
  await page.goto('/?debug');
  await page.waitForFunction(() => window.appReady, null, { timeout: 120_000 });
  const r = await page.evaluate(async () => {
    const { leafModel, LB, WH } = await import('/src/leafmodel.js');
    const t = window.__lemonLeaf.leaf.veinTex, c = t.image, g = c.getContext('2d');
    // a amostra que o shader faria em leafUV (v cresce com y); os limites são os de leaf.js,
    // tirados do modelo para o teste não quebrar quando a folha mudar de tamanho
    const green = (q) => { const v = (q.y + WH + 1) / (2 * WH + 2), row = t.flipY ? 1 - v : v; return g.getImageData((q.x + 1) / (LB + 2) * c.width | 0, row * c.height | 0, 1, 1).data[1]; };
    const G = leafModel().glands.filter((q) => q.side > 0).slice(0, 400);
    return G.filter((q) => green(q) > 120).length / G.length;
  });
  expect(r).toBeGreaterThan(0.95);
});

test('o painel do cloroplasto abre no começo, e a lista segue o ciclo quando se ilumina', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=level&to=5');
  await expect(page.locator('#panel h2')).toHaveText('Cloroplasto');
  expect(await page.evaluate(() => document.getElementById('panel').scrollTop)).toBe(0);
  await page.locator('#fireBtn').click();
  await page.waitForFunction(() => document.getElementById('panel').scrollTop > 0 && document.querySelector('#panel .steps li.on'), null, { timeout: 60_000 });
  expect(errors).toEqual([]);
});

test('em volta do cloroplasto ficam os outros cloroplastos da mesma célula, no lugar deles', async ({ page }) => {
  await runSim(page, 'sim=level&to=5');
  const r = await page.evaluate(() => {
    const { chl, tissue } = window.__lemonLeaf, c = chl.cytosol, f = tissue.focal, me = f.chl[tissue.diveIndex], m = c.mesh, e = m.instanceMatrix.array;
    let worst = 0;
    for (let i = 0; i < m.count; i++) {                       // de volta para o bloco: cada um coincide com um da célula
      const p = me.pos.clone().set(e[i * 16 + 12], e[i * 16 + 13], e[i * 16 + 14]).multiplyScalar(1e-3).applyQuaternion(me.quat).add(me.pos);
      worst = Math.max(worst, Math.min(...f.chl.filter((q) => q !== me).map((q) => q.pos.distanceTo(p))));
    }
    return { n: m.count, worst, shown: c.group.visible };
  });
  expect(r.n).toBeGreaterThan(5);
  expect(r.worst).toBeLessThan(0.01);
  expect(r.shown).toBe(true);
});

test('os cloroplastos do fundo vão para as paredes com o sol forte e voltam com luz fraca', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=level&to=4');
  const r = await page.evaluate(() => {
    const { tissue: t, setHour } = window.__lemonLeaf, e = t.movingMesh.instanceMatrix.array;
    const off = () => Math.max(...t.moving.map((m, i) => Math.hypot(e[i * 16 + 12] - m.lie.x, e[i * 16 + 13] - m.lie.y, e[i * 16 + 14] - m.lie.z)));
    const onWall = () => Math.max(...t.moving.map((m, i) => Math.hypot(e[i * 16 + 12] - m.wall.x, e[i * 16 + 13] - m.wall.y, e[i * 16 + 14] - m.wall.z)));
    setHour(6.5); const dawn = { k: t.avoid, off: off() };
    setHour(12); const noon = { k: t.avoid, wall: onWall() };
    setHour(23); const night = { k: t.avoid, off: off() };
    return { n: t.moving.length, dawn, noon, night };
  });
  expect(r.n).toBeGreaterThan(20);
  expect(r.dawn.k).toBe(0); expect(r.dawn.off).toBeLessThan(1e-4);
  expect(r.noon.k).toBe(1); expect(r.noon.wall).toBeLessThan(1e-4);
  expect(r.night.k).toBe(0); expect(r.night.off).toBeLessThan(1e-4);
  expect(errors).toEqual([]);
});

test('folha com greening: amido, floema entupido e companheiras mortas; o link a guarda e dela se volta', async ({ page, context }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=vein&secs=20');
  const read = () => page.evaluate(() => {
    const { tissue: t, day, setHour } = window.__lemonLeaf, box = [];
    const seen = (type) => t.pickables.filter((o) => o.userData.type === type && o.visible).length;
    const f = t.flow; f.sugar = 0; t.animate = true; t.lastTime = 0; t.update(0.1);
    for (const h of [6, 18]) { setHour(h); box.push(window.__lemonLeaf.day.starch); }
    setHour(day.h);
    return { callose: seen('callose'), bacteria: seen('bacterium'), mito: seen('mitochondrion'), sugar: f.sugar, dawn: box[0], dusk: box[1] };
  });
  const well = await read();
  expect(well.callose + well.bacteria).toBe(0);
  await page.locator('#panel [data-sick="1"]').click();
  await expect(page.locator('#panel .card.sick h3')).toHaveText('Folha com greening (HLB)');
  const sick = await read();
  expect(sick.callose).toBe(1); expect(sick.bacteria).toBe(1);
  expect(sick.mito).toBeLessThan(well.mito);               // as das companheiras mortas somem
  expect(sick.sugar).toBeLessThan(well.sugar * 0.3);
  expect((sick.dawn + sick.dusk) / (well.dawn + well.dusk)).toBeCloseTo(3.1, 1);     // Fan et al. 2010
  expect(sick.dawn).toBeGreaterThan(well.dusk);            // cheia mesmo depois da noite
  await expect(page.locator('#dayText')).toContainText('~3× o normal');
  const at = await page.evaluate(() => { const z = window.__lemonLeaf; return { url: z.viewLink(), yaw: z.view.yaw, pitch: z.view.pitch }; });
  await page.locator('#panel [data-sick="0"]').click();
  expect(await read()).toEqual(well);
  // o link guarda a doença e o giro da vista
  await page.goto('about:blank');
  const p2 = await context.newPage();
  await p2.goto(at.url.replace(/\?[^#]*/, '?debug&sim=idle&secs=12'));
  await p2.waitForFunction(() => window.__simDone, null, { timeout: 200_000 });
  const b = await p2.evaluate(() => { const z = window.__lemonLeaf; return { on: document.getElementById('hlb').checked, vein: z.tissue.vein, yaw: z.view.yaw, pitch: z.view.pitch, callose: z.tissue.pickables.some((o) => o.userData.type === 'callose' && o.visible) }; });
  expect([b.on, b.vein, b.callose]).toEqual([true, true, true]);
  expect(b.yaw).toBeCloseTo(at.yaw, 3); expect(b.pitch).toBeCloseTo(at.pitch, 3);
  expect(errors).toEqual([]);
});

test('o nível da lâmina tem o seu próprio texto, e dele se vê a folha contra a luz', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'sim=level&to=1');
  await expect(page.locator('#panel h2')).toHaveText('Nervuras e glândulas');
  await page.locator('#lightBtn').click();
  await expect(page.locator('#lightBtn')).toHaveText('Voltar à luz natural');
  await expect(page.locator('input[name=color][value=backlit]')).toBeChecked();
  await page.locator('input[name=color][value=natural]').check();
  await expect(page.locator('#lightBtn')).toHaveText('Ver contra a luz');
  expect(errors).toEqual([]);
});

// palavras que só existem em português; nomes próprios, latim e títulos originais da bibliografia passam
const PT = /[ãõç]|\b(não|uma?|dos|das?|para|pelos?|pelas?|com|folha|célula|são|está|por|em|que|os|de)\b/i;
async function portugueseOnScreen(page) {
  const [texts, keys] = await page.evaluate(async () => {
    const { EN } = await import('/src/en.js');
    const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, (n) => (n.parentElement.closest('script, style, #langBtn') ? 2 : 1));
    while (w.nextNode()) if (w.currentNode.nodeValue.trim()) out.push(w.currentNode.nodeValue.trim());
    for (const a of ['title', 'aria-label', 'placeholder']) for (const e of document.querySelectorAll(`body [${a}]:not(#langBtn)`)) out.push(e.getAttribute(a));
    for (const o of document.querySelectorAll('datalist option')) out.push(o.value);
    return [out, Object.keys(EN).filter((k) => EN[k] !== k)];
  });
  return texts.filter((t) => keys.includes(t) || PT.test(t.replace(/https?:\S+|limão-(cravo|rosa|china)|São Paulo|Pesquisa Agropecuária Brasileira|Respostas da fotossíntese de três espécies de citros a fatores ambientais|Rossi, M\. F\. de M\.|iniciar\.\w+/g, '')));
}

for (const [where, queries] of [
  ['nos níveis', ['sim=idle&secs=1', ...[1, 2, 3, 4, 5, 6].map((i) => 'sim=level&to=' + i)]],
  ['na nervura, na glândula e nos estômatos', ['sim=vein', 'sim=gland', 'sim=stoma', 'sim=under&to=-1.0', 'sim=under&to=-4.2']],
]) for (const q of queries) test(`em inglês não sobra texto em português, ${where} (${q})`, async ({ page }) => {
  // um teste por vista: no CI, com o WebGL por software, todas as vistas num teste só passavam do limite de tempo
  const errors = watchErrors(page);
  const r = await runSim(page, 'lang=en&' + q);
  expect(r.loadError, q).toBeNull();
  for (const h of [2, 6, 9, 13, 16, 18.3]) {
    await page.evaluate((v) => window.__lemonLeaf.setHour(v), h);
    await page.waitForTimeout(150);
    expect(await portugueseOnScreen(page), q + ' ' + h).toEqual([]);
  }
  expect(await page.evaluate(() => [...window.__untranslated]), q).toEqual([]);
  expect(errors).toEqual([]);
});

test('em inglês: todas as tabelas, os esquemas e as fontes; trocar de idioma mantém a vista', async ({ page }) => {
  const errors = watchErrors(page);
  await runSim(page, 'lang=en&sim=level&to=5');
  const left = await page.evaluate(async () => {
    const [i, t, c, d, s] = await Promise.all(['info', 'tissue', 'chloro', 'day', 'section'].map((m) => import(`/src/${m}.js`)));
    return JSON.stringify([i.SPECIES, i.PARTS, i.LAYER_TEXT, t.CELL_TYPES, c.STEPS, d.PHASES, s.LAYERS]).match(/[^"]*[ãõç][^"]*/g);
  });
  expect((left || []).filter((t) => !/limão-/.test(t))).toEqual([]);
  for (const [b, title] of [['#calvinBtn', 'Calvin cycle'], ['#respBtn', 'Photorespiration']]) {
    await page.locator(b).click();
    await expect(page.locator('h2', { hasText: title }).first()).toBeVisible();
    expect(await portugueseOnScreen(page)).toEqual([]);
    await page.keyboard.press('Escape');
  }
  await page.locator('#srcBtn').click();
  await expect(page.locator('#sources h3').first()).toHaveText('Data sources');
  await page.keyboard.press('Escape');
  for (const [sim, title] of [['spongy', 'Spongy cell, opened'], ['guard', 'Guard cells, opened']]) {
    await runSim(page, 'lang=en&secs=22&sim=' + sim);
    await expect(page.locator('#panelBody h2')).toHaveText(title);
    expect(await portugueseOnScreen(page)).toEqual([]);
  }
  await runSim(page, 'lang=en&sim=level&to=5');

  // o botão do idioma recarrega a página na mesma vista (sem a simulação no endereço)
  const L0 = await page.evaluate(() => { history.replaceState(null, '', '/?debug&lang=en'); return window.__lemonLeaf.view.L; });
  await page.locator('#langBtn').click();
  await page.waitForURL(/lang=pt/);
  await page.waitForFunction((L) => window.appReady && Math.abs(window.__lemonLeaf.view.L - L) < 0.05 && window.__lemonLeaf.frozen?.key, L0, { timeout: 120_000 });
  expect(await page.evaluate(() => document.documentElement.lang + ' ' + document.querySelector('#langBtn').textContent)).toBe('pt-BR English');
  expect(errors).toEqual([]);
});

test('no nível mais alto há uma folha só, e o ramo não some de perto', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/?debug');
  await page.waitForFunction(() => window.appReady || window.loadErrorShown, null, { timeout: 120_000 });
  // a lâmina é a única malha com coordenadas de folha; o pecíolo também aparece uma vez só
  const n = await page.evaluate(() => {
    const { leaf } = window.__lemonLeaf, pet = leaf.meshes.find((m) => m.userData.part === 'petiole').geometry;
    let blades = 0, petioles = 0;
    leaf.scene.traverse((o) => { if (o.geometry?.attributes.leafxy) blades++; if (o.geometry === pet) petioles++; });
    return { blades, petioles };
  });
  expect(n).toEqual({ blades: 1, petioles: 1 });
  const twig = () => page.evaluate(() => window.__lemonLeaf.leaf.meshes.find((m) => m.userData.part === 'twig').visible);
  for (const [T, seen] of [['-55.4,-9.4,-1.5', true], ['0,0,10', false]]) {
    await page.goto('about:blank');
    await page.goto(`/?debug#T=${T}&o=0.55,0.95&n=0,1,0&L=-2.1`);
    await page.waitForFunction(() => window.appReady && Math.abs(window.__lemonLeaf.view.L + 2.1) < 0.05, null, { timeout: 120_000 });
    await expect.poll(twig, { timeout: 30_000 }).toBe(seen);
  }
  expect(errors).toEqual([]);
});

test('a busca leva à parte e a explica; em inglês, aceita os nomes nos dois idiomas', async ({ page }) => {
  await runSim(page, 'lang=en&sim=idle&secs=1');
  for (const [q, title] of [['thorn', 'Axillary thorn'], ['articulacao', 'Articulation'], ['nervura central', 'Midrib']]) {
    await page.locator('#search').fill(q);
    await page.locator('#search').press('Enter');
    await expect(page.locator('#panel h2')).toHaveText(title, { timeout: 60_000 });
  }
  // o mesmo termo outra vez, depois de sair dali: o texto não mudou, e o Enter tem de buscar assim mesmo
  await page.locator('#homeBtn').click();
  await page.waitForFunction(() => window.__lemonLeaf.view.L > -1, null, { timeout: 60_000 });
  await expect(page.locator('#panel h2')).toContainText('Rangpur lime', { timeout: 60_000 });       // e o painel volta a falar da folha inteira
  await page.locator('#search').press('Enter');
  await page.waitForFunction(() => window.__lemonLeaf.view.L < -1.5, null, { timeout: 60_000 });
});

test('corte da folha com greening: o cartão aparece, e o contorno da nervura central é redondo', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#T=0,0,0&L=-2.4&o=1.5708,0.1&n=0,1,0&corte=tra,0&hlb=1');
  await page.waitForFunction(() => window.appReady && window.__lemonLeaf.section.applied, null, { timeout: 120_000 });
  await expect(page.locator('#panelBody h2')).toHaveText('Corte da folha', { timeout: 30_000 });
  await expect(page.locator('#panel .card.sick')).toContainText('No corte, o verde amarela');
  // ângulo entre os segmentos da borda de baixo, dentro da nervura (sem o ombro, onde ela encontra a lâmina)
  const bend = await page.evaluate(() => {
    const g = window.__lemonLeaf.section.mesh.geometry.attributes, pts = [];
    for (let i = 1; i < g.position.count; i += 2) if (Math.abs(g.aMidU.getX(i)) < 0.95) pts.push([g.position.getZ(i), g.position.getY(i)]);
    let most = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), b = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
      most = Math.max(most, Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))));
    }
    return { n: pts.length, deg: most * 180 / Math.PI };
  });
  expect(bend.n).toBeGreaterThan(20);
  expect(bend.deg).toBeLessThan(15);
  await page.locator('#panel [data-sick="0"]').click();
  await expect(page.locator('#panel .card.sick')).toHaveCount(0);
  await expect(page.locator('#panel [data-sick="1"]')).toBeVisible();
  expect(errors).toEqual([]);
});

for (const [axis, name, hash, side] of [['tra', 'transversal', 'T=0,2.0,-9&L=-1.4&o=1.5708,0.3&corte=tra,0', 'x'], ['lon', 'longitudinal', 'T=-21.4,-1.4,0&L=-1.4&o=0,0.3&corte=lon,0', 'z']]) {
  test('corte ' + name + ': o zoom entra na face até as células, e a posição acompanha', async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 920, height: 580 });          // menos pontos: aqui é o processador que desenha
    await page.goto('/#' + hash);
    await page.waitForFunction(() => window.appReady && window.__lemonLeaf.section.applied, null, { timeout: 120_000 });
    const state = () => page.evaluate(() => {
      const A = window.__lemonLeaf, c = A.section.classify(A.view.T), p = A.leaf.clipPlane;
      return { L: A.view.L, T: A.view.T.toArray(), off: Math.abs(p.distanceToPoint(A.view.T)), inside: !!c?.inside, sec: A.section.mesh.visible, block: !!A.frozen };
    });
    const { width, height } = page.viewportSize();
    await page.evaluate(([x, y]) => { for (let i = 0; i < 26; i++) document.getElementById('view').dispatchEvent(new WheelEvent('wheel', { deltaY: -120, clientX: x, clientY: y, cancelable: true })); }, [width / 2, height / 2]);
    await page.mouse.move(width / 2, height / 2);
    await expect.poll(async () => (await state()).L, { timeout: 90_000 }).toBeLessThan(-4.2);
    const near = await state();
    expect(near).toMatchObject({ inside: true, sec: true, block: false });      // antes: o corte sumia a ~1,5 mm de campo
    expect(near.off).toBeLessThan(2e-3);
    // arrastar com o botão direito anda ao longo da face, sem sair dela
    await page.mouse.down({ button: 'right' });
    await page.mouse.move(width / 2 - 200, height / 2, { steps: 4 });
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(500);
    const moved = await state(), dist = Math.hypot(...moved.T.map((v, i) => v - near.T[i]));
    expect(dist).toBeGreaterThan(0.005);
    expect(moved).toMatchObject({ inside: true, sec: true, block: false });
    // o controle deslizante continua à mão, e leva a vista junto, à mesma escala
    await expect(page.locator('#clipPos')).toBeVisible();
    await expect(page.locator('#twig')).toBeHidden();
    await page.locator('#clipPos').evaluate((e) => { e.value = 0.1; e.dispatchEvent(new Event('input')); });
    await page.waitForTimeout(500);
    const slid = await state();
    expect(Math.abs(slid.T[side === 'x' ? 0 : 2] - moved.T[side === 'x' ? 0 : 2])).toBeGreaterThan(1.5);
    expect(slid).toMatchObject({ inside: true, sec: true, block: false });
    expect(slid.off).toBeLessThan(2e-3);
    expect(slid.L).toBeLessThan(-4.2);
    await expect(page.locator('#panelBody h2')).toHaveText('Corte da folha');
    expect(errors).toEqual([]);
  });
}

test('no corte, a vista parada não escorrega, mesmo longe do meio da lâmina', async ({ page }) => {
  // antes: 4,4 mm em 12 s no corte longitudinal, com um campo de 0,63 mm
  for (const [T, o, n, axis] of [['-21.4,-1.4,0', '0,0.1', '0,1,0', 'lon'], ['0,1.75,-8.2', '1.5708,0.1', '0,0.967,0.255', 'tra']]) {
    await runSim(page, `sim=idle&secs=8#T=${T}&L=-3.2&o=${o}&n=${n}&corte=${axis},0`);
    const [a, b] = await page.evaluate(() => [window.__TRACE[60], window.__TRACE.at(-1)]);
    expect(b[1]).toBeCloseTo(-3.2, 2);
    expect(Math.hypot(b[2] - a[2], b[3] - a[3], b[4] - a[4]), axis).toBeLessThan(0.005);
    await page.goto('about:blank');
  }
});

test('com o corte ligado, os níveis ainda vão ao tecido, e ligar o corte de perto leva a vista até ele', async ({ page }) => {
  await page.setViewportSize({ width: 920, height: 580 });
  await runSim(page, 'sim=level&to=3&secs=16#T=0,1.8,-8.2&L=-3.2&o=1.5708,0.1&n=0,0.967,0.255&corte=tra,0');
  const get = () => page.evaluate(() => ({ key: window.__lemonLeaf.frozen?.key ?? null, L: window.__lemonLeaf.view.L, sec: window.__lemonLeaf.section.mesh.visible }));
  expect(await get()).toMatchObject({ key: 'lamina', sec: false });
  await page.locator('#clipAxis').evaluate((e) => { e.value = 'lon'; e.dispatchEvent(new Event('change')); });
  await expect.poll(async () => { const s = await get(); return s.key === null && s.sec && s.L < -2.35; }, { timeout: 120_000 }).toBe(true);
  await expect(page.locator('#panelBody h2')).toHaveText('Corte da folha', { timeout: 60_000 });
});
