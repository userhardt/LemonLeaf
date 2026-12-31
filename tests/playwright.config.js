// Testes de navegador do Lemon Leaf. Sobem um servidor estático na pasta do projeto e abrem o
// aplicativo num Chromium sem janela, com WebGL por software (SwiftShader), como no GitHub Actions.
// Rodar: cd tests && npm install && npx playwright install chromium && npx playwright test
import { defineConfig } from '@playwright/test';

const PORT = 8098;
const NAVEGADOR = process.env.NAVEGADOR || 'chromium';             // ou firefox, webkit (o motor do Safari)

export default defineConfig({
  testDir: '.',
  timeout: process.env.CI ? 480_000 : 240_000,   // no GitHub Actions o WebGL por software é bem mais lento
  workers: 1,                          // um navegador por vez: cada teste monta a folha e as cenas
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    browserName: NAVEGADOR,
    baseURL: `http://127.0.0.1:${PORT}`,
    viewport: { width: 1280, height: 720 },
    launchOptions: NAVEGADOR === 'chromium' ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {},
  },
  webServer: {
    command: `node servidor.mjs ${PORT}`,               // servidor em Node (tests/servidor.mjs): não precisa de Python
    url: `http://127.0.0.1:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
