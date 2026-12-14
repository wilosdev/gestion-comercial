import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, map, shareReplay, tap, throwError } from 'rxjs';

import { API_URL } from '../config/api-url';
import { retryTransient } from '../functions/retry-transient.function';
import { toQueryParams } from '../functions/to-query-params.function';
import { Page } from '../models/page.model';
import { PageQuery } from '../models/page.query.model';
import { ApiService } from './api.service';

interface CacheEntry<T> {
  expiresAt: number;
  page$: Observable<Page<T>>;
}

/**
 * Implementación HTTP genérica para un recurso REST: /api/<resource>.
 * Cada feature la extiende indicando solo el recurso:
 *
 *   @Injectable({ providedIn: 'root' })
 *   export class ProductService extends HttpApiService<Product, ProductInput> {
 *     constructor() { super('products'); }
 *   }
 *
 * list() cachea cada página durante `cacheTtlMs` (30 s):
 *   list(query) → clave = JSON de los query params → ¿hit vigente? → sí: page$ cacheado
 *                                                                  → no: http.get + retry + shareReplay
 *  - Los errores NO se cachean: catchError borra la clave y relanza.
 *  - Escribir invalida: create, update y delete limpian la caché al terminar bien.
 */
export abstract class HttpApiService<T, TInput> implements ApiService<T, TInput> {
  protected readonly http = inject(HttpClient);
  protected readonly url: string;
  /** Vida de cada página en caché. 0 = sin caché. */
  protected readonly cacheTtlMs: number = 30_000;
  private readonly cache = new Map<string, CacheEntry<T>>();

  protected constructor(resource: string) {
    this.url = `${inject(API_URL)}/${resource}`;
  }

  list(query: PageQuery): Observable<Page<T>> {
    const params = toQueryParams(query);
    const key = JSON.stringify(params);

    const hit = this.cache.get(key);
    if (hit && hit.expiresAt > Date.now()) {
      return hit.page$;
    }

    const page$ = this.http.get<Page<T>>(this.url, { params }).pipe(
      retryTransient(),
      catchError((err: unknown) => {
        this.cache.delete(key); // los errores no se cachean
        return throwError(() => err);
      }),
      // refCount: si el store cancela (switchMap), la petición HTTP también se cancela
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    if (this.cacheTtlMs > 0) {
      this.cache.set(key, { expiresAt: Date.now() + this.cacheTtlMs, page$ });
    }
    return page$;
  }

  /** Todos los registros ordenados (para combos). Usar solo con catálogos pequeños. */
  listAll(sortKey: string): Observable<T[]> {
    return this.list({
      page: 1,
      pageSize: 1000,
      sort: { key: sortKey, dir: 'asc' },
      q: '',
      filters: {},
    }).pipe(map((page) => page.items));
  }

  getById(id: string): Observable<T> {
    return this.http.get<T>(`${this.url}/${id}`).pipe(retryTransient());
  }

  // Escrituras: sin retry (no son idempotentes) e invalidan la caché al terminar bien.
  create(input: TInput): Observable<T> {
    return this.http.post<T>(this.url, input).pipe(tap(() => this.invalidateCache()));
  }

  update(id: string, input: TInput): Observable<T> {
    return this.http.put<T>(`${this.url}/${id}`, input).pipe(tap(() => this.invalidateCache()));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(tap(() => this.invalidateCache()));
  }

  invalidateCache(): void {
    this.cache.clear();
  }
}
