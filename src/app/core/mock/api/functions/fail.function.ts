import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { Observable, mergeMap, throwError, timer } from 'rxjs';

import { MOCK_CONFIG } from '../constants/constants';

/**
 * Error HTTP simulado con cuerpo { message } y latencia de red.
 * (delay() no retrasa errores, por eso se espera con timer() y luego se lanza.)
 */
export function fail(
  req: HttpRequest<unknown>,
  status: number,
  message: string,
): Observable<never> {
  const error = new HttpErrorResponse({ status, error: { message }, url: req.url });
  return timer(MOCK_CONFIG.latencyMs).pipe(mergeMap(() => throwError(() => error)));
}
