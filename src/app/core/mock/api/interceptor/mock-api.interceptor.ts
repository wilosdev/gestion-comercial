import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';

import { API_URL } from '../../../api/config/api-url';

/**
 * Versión INTERCEPTOR de la API simulada. La app usa MockApiBackend (ver backend/);
 * este interceptor se conserva para las pruebas: withInterceptors([mockApiInterceptor]).
 *
 * Simula la API REST en memoria. Responde solo a las URL que empiezan por API_URL;
 * el resto de peticiones pasan sin cambios.
 *
 * RENDIMIENTO: los handlers y los datos se cargan con import() la PRIMERA vez que hay
 * una petición a /api (el navegador lo descarga una vez y luego queda en memoria).
 * Resultado: el mock sale de main.js y la pantalla de login no lo descarga.
 * Las rutas disponibles están documentadas en mock-api.router.ts.
 */
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  const apiUrl = inject(API_URL);
  if (!req.url.startsWith(apiUrl)) {
    return next(req);
  }
  const path = req.url.slice(apiUrl.length);
  return from(import('./mock-api.router')).pipe(
    switchMap(({ handleMockRequest }) => handleMockRequest(req, path)),
  );
};
