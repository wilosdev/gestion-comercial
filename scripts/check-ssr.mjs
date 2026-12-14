// Comprueba el SSR sobre el build de producción, como lo vería Google.
// Uso: npm run build && npm run test:ssr
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = process.env.PORT ?? '4123';
const BASE = `http://localhost:${PORT}`;
const server = spawn('node', ['dist/gestion-comercial/server/server.mjs'], {
  env: { ...process.env, PORT },
  stdio: ['ignore', 'pipe', 'inherit'],
});

let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? '✔' : '✘'} ${label}`);
  if (!ok) failures++;
};
const get = async (path) => {
  const res = await fetch(BASE + path);
  return { status: res.status, html: await res.text() };
};
const meta = (html, name) => html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1];

try {
  // Esperar a que el servidor escuche
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(BASE + '/robots.txt');
      break;
    } catch {
      await sleep(200);
    }
  }

  const store = await get('/tienda');
  check(store.status === 200, '/tienda responde 200');
  check(store.html.includes('Café molido 500 g'), '/tienda trae los productos en el HTML (SSR)');
  check(meta(store.html, 'robots') === 'index, follow', '/tienda es indexable');
  check(store.html.includes('"@type":"ItemList"'), '/tienda incluye JSON-LD ItemList');
  check(store.html.includes('id="ng-state"'), '/tienda incluye el estado para hidratar (transfer cache)');

  const product = await get('/tienda/cafe-molido-500-g');
  check(product.status === 200, '/tienda/cafe-molido-500-g responde 200');
  check(/<title>Café molido 500 g · Gestión Comercial<\/title>/.test(product.html), 'ficha con <title> propio');
  check((meta(product.html, 'description') ?? '').includes('$6.50'), 'ficha con meta description propia');
  check(product.html.includes('"priceCurrency":"USD"'), 'ficha con JSON-LD Product en USD');
  check(product.html.includes('rel="canonical"'), 'ficha con canonical');

  const missing = await get('/tienda/no-existe');
  check(missing.status === 404, 'producto inexistente responde 404');
  check(meta(missing.html, 'robots') === 'noindex, nofollow', '404 no indexable');

  const panel = await get('/sales/orders');
  check(panel.html.includes('<app-root></app-root>'), '/sales/orders NO se renderiza en el servidor (CSR)');
  check(meta(panel.html, 'robots') === 'noindex, nofollow', 'panel privado no indexable');

  const login = await get('/auth/login');
  check(login.html.includes('Iniciar sesión'), '/auth/login prerenderizado');
} catch (error) {
  console.error(error);
  failures++;
} finally {
  server.kill();
}

console.log(failures ? `\n${failures} comprobación(es) fallaron` : '\nSSR OK');
process.exit(failures ? 1 : 0);
