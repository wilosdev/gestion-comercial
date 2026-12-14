import { HttpErrorResponse } from '@angular/common/http';
import { Observable, defer, firstValueFrom, throwError, of } from 'rxjs';

import {
  emptyPage,
  errorMessage,
  isTransientError,
  retryTransient,
  toQueryParams,
  toggleSort,
  totalPages,
} from './index';

describe('core/api functions', () => {
  it('toQueryParams builds the URL params, trims the search and adds filters', () => {
    expect(
      toQueryParams({
        page: 2,
        pageSize: 5,
        sort: { key: 'name', dir: 'desc' },
        q: '  cafe ',
        filters: { category: 'Bebidas' },
      }),
    ).toEqual({
      page: '2',
      pageSize: '5',
      sort: 'name',
      dir: 'desc',
      q: 'cafe',
      category: 'Bebidas',
    });
  });

  it('toQueryParams omits an empty search and empty filters', () => {
    const params = toQueryParams({
      page: 1,
      pageSize: 10,
      sort: { key: 'sku', dir: 'asc' },
      q: '   ',
      filters: { category: '' },
    });
    expect(params['q']).toBeUndefined();
    expect(params['category']).toBeUndefined();
  });

  it('toggleSort inverts the active column and starts other columns ascending', () => {
    expect(toggleSort({ key: 'name', dir: 'asc' }, 'name')).toEqual({ key: 'name', dir: 'desc' });
    expect(toggleSort({ key: 'name', dir: 'desc' }, 'name')).toEqual({ key: 'name', dir: 'asc' });
    expect(toggleSort({ key: 'name', dir: 'desc' }, 'price')).toEqual({ key: 'price', dir: 'asc' });
  });

  it('totalPages is at least 1', () => {
    expect(totalPages(0, 10)).toBe(1);
    expect(totalPages(11, 5)).toBe(3);
  });

  it('emptyPage starts on page 1 with no items', () => {
    expect(emptyPage(5)).toEqual({ items: [], total: 0, page: 1, pageSize: 5 });
  });

  it('errorMessage reads { error: { message } } or falls back', () => {
    expect(errorMessage({ error: { message: 'SKU duplicado' } })).toBe('SKU duplicado');
    expect(errorMessage(new Error('x'), 'Falló')).toBe('Falló');
  });
});

describe('retryTransient', () => {
  const httpError = (status: number) => new HttpErrorResponse({ status });

  /** Falla `failures` veces con `status` y luego responde 'ok'. Cuenta los intentos. */
  function flaky(status: number, failures: number) {
    let attempts = 0;
    const source$: Observable<string> = defer(() => {
      attempts++;
      return attempts <= failures ? throwError(() => httpError(status)) : of('ok');
    });
    return { source$, attempts: () => attempts };
  }

  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => undefined));

  it('isTransientError: only status 0 and 5xx', () => {
    expect(isTransientError(httpError(0))).toBe(true);
    expect(isTransientError(httpError(503))).toBe(true);
    expect(isTransientError(httpError(404))).toBe(false);
    expect(isTransientError(httpError(409))).toBe(false);
    expect(isTransientError(new Error('x'))).toBe(false);
  });

  it('retries a 503 and recovers', async () => {
    const { source$, attempts } = flaky(503, 2);
    await expect(firstValueFrom(source$.pipe(retryTransient(2, 1)))).resolves.toBe('ok');
    expect(attempts()).toBe(3);
  });

  it('gives up after the retries are exhausted', async () => {
    const { source$, attempts } = flaky(503, 10);
    await expect(firstValueFrom(source$.pipe(retryTransient(2, 1)))).rejects.toMatchObject({
      status: 503,
    });
    expect(attempts()).toBe(3);
  });

  it('does NOT retry a 409: fails immediately', async () => {
    const { source$, attempts } = flaky(409, 10);
    await expect(firstValueFrom(source$.pipe(retryTransient(2, 1)))).rejects.toMatchObject({
      status: 409,
    });
    expect(attempts()).toBe(1);
  });
});
