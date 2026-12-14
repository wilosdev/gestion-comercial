import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');
const startedAt = new Date();

/**
 * Hosts que este servidor acepta (protección SSRF de Angular). Se suman a los de
 * angular.json (localhost):
 *  - NG_ALLOWED_HOSTS: lista separada por comas (Docker, otro hosting…)
 *  - RENDER_EXTERNAL_HOSTNAME: Render la define sola (p. ej. gestion-comercial.onrender.com)
 */
const allowedHosts = [
  ...(process.env['NG_ALLOWED_HOSTS'] ?? '').split(','),
  process.env['RENDER_EXTERNAL_HOSTNAME'] ?? '',
]
  .map((host) => host.trim())
  .filter(Boolean);

const app = express();
const angularApp = new AngularNodeAppEngine(allowedHosts.length ? { allowedHosts } : undefined);

/**
 * GET /healthz — "¿está vivo y qué versión es?"
 * Lo usan Render (no publica una versión nueva hasta que responde 200), el HEALTHCHECK
 * de Docker y el job de CI. El commit permite saber exactamente qué código está publicado.
 */
app.get('/healthz', (_req, res) => {
  res.set('Cache-Control', 'no-store').json({
    status: 'ok',
    commit: process.env['RENDER_GIT_COMMIT'] ?? process.env['GIT_COMMIT'] ?? 'local',
    startedAt: startedAt.toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    node: process.version,
  });
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
