import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Cómo se entrega cada ruta (se evalúan en orden, la primera que coincide gana):
 *
 *  Server     → el servidor arma el HTML en CADA petición. Para la tienda: precios y
 *               disponibilidad cambian, y Google recibe la página completa.
 *  Prerender  → el HTML se genera UNA vez al hacer `ng build` (página estática).
 *               El login no tiene datos: es la opción más rápida.
 *  Client     → el servidor entrega la app vacía y el navegador la arma (CSR).
 *               El panel es privado: la sesión vive en el navegador, el servidor no la
 *               conoce y Google no debe indexarlo.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'tienda', renderMode: RenderMode.Server },
  { path: 'tienda/:slug', renderMode: RenderMode.Server },
  { path: 'auth/login', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
