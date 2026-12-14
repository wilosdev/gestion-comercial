import { HttpResponse } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';

import { MOCK_CONFIG } from '../constants/constants';

/** Respuesta exitosa simulada (200 por defecto) con latencia de red. */
export function ok<T>(body: T, status = 200): Observable<HttpResponse<T>> {
  return of(new HttpResponse({ status, body })).pipe(delay(MOCK_CONFIG.latencyMs));
}
