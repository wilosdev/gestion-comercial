import { defineConfig, devices } from '@playwright/test';

/** Puerto propio para no chocar con `npm start` (4200) ni `serve:ssr` (4000). */
const PORT = 4321;

/**
 * Pruebas E2E: un navegador REAL usa la app como una persona.
 * Antes de empezar, Playwright compila la app y levanta el servidor SSR (webServer).
 * Docs: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'], // en CI falla si alguien dejó un test.only
  retries: process.env['CI'] ? 1 : 0,
  workers: process.env['CI'] ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],

  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'es-EC',
    timezoneId: 'America/Guayaquil',
    // Si una prueba falla: captura, video y traza paso a paso (npx playwright show-trace)
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: process.env['PW_VIDEO'] === 'off' ? 'off' : 'retain-on-failure',
    // Solo si tu Chrome está en otro lugar (no hace falta normalmente)
    launchOptions: { executablePath: process.env['PW_CHROMIUM_PATH'] || undefined },
  },

  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    // La tienda pública también en un celular
    { name: 'celular', use: { ...devices['Pixel 7'] }, testMatch: /storefront\.spec\.ts/ },
  ],

  webServer: {
    command: 'npm run build && node dist/gestion-comercial/server/server.mjs',
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}/robots.txt`,
    reuseExistingServer: !process.env['CI'],
    timeout: 240_000,
    stdout: 'ignore',
  },
});
