import { HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Handler } from '../handler/handler';

/**
 * Compara la ruta con /base o /base/:id y llama al handler con el id.
 * Devuelve null si la ruta no es de este recurso (para encadenar con ??).
 */
export function route(
  req: HttpRequest<unknown>,
  path: string,
  base: string,
  handler: Handler,
): Observable<HttpResponse<unknown>> | null {
  if (path === base) {
    return handler(req, null);
  }
  const match = new RegExp(`^${base}/([\\w-]+)$`).exec(path);
  return match ? handler(req, match[1]) : null;
}
