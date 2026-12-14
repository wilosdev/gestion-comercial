import { FetchBackend, HttpBackend, HttpEvent, HttpRequest } from '@angular/common/http';
import { Injectable, Provider, inject } from '@angular/core';
import { Observable, from, switchMap } from 'rxjs';

import { API_URL } from '../../../api/config/api-url';

/**
 * La API simulada como BACKEND de HttpClient (el último eslabón, donde normalmente
 * estaría `fetch`). Las peticiones a /api las responde el mock; el resto van a la red.
 *
 * ¿Por qué backend y no interceptor? Por SSR: la caché de transferencia HTTP
 * (provideClientHydration) es un interceptor que Angular coloca DESPUÉS de los nuestros.
 * Si el mock fuera un interceptor, respondería antes y esa caché nunca vería la respuesta:
 * el servidor no la guardaría y el navegador volvería a pedir los productos.
 * Como backend, la cadena queda igual que con un servidor real:
 *
 *   errorInterceptor → caché de transferencia → MockApiBackend (o FetchBackend)
 *
 * Los handlers y datos se cargan con import() la primera vez (no van en main.js).
 */
@Injectable()
export class MockApiBackend extends FetchBackend {
  // Extiende FetchBackend: lo que no es /api va a la red con fetch (y Angular, en SSR,
  // reconoce que la app usa fetch).
  private readonly apiUrl = inject(API_URL);

  override handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    // En el servidor, Angular convierte las URL relativas en absolutas antes de llegar
    // aquí ("/api/x" → "http://localhost:4000/api/x"): se compara solo la ruta.
    const url = this.apiUrl.startsWith('/') ? req.url.replace(/^https?:\/\/[^/]+/, '') : req.url;
    if (!url.startsWith(this.apiUrl)) {
      return super.handle(req);
    }
    const path = url.slice(this.apiUrl.length).split('?')[0];
    return from(import('../interceptor/mock-api.router')).pipe(
      switchMap(({ handleMockRequest }) => handleMockRequest(req, path)),
    );
  }
}

/** Reemplaza el backend de HttpClient por la API simulada. Va DESPUÉS de provideHttpClient(). */
export function provideMockApi(): Provider[] {
  return [MockApiBackend, { provide: HttpBackend, useExisting: MockApiBackend }];
}
