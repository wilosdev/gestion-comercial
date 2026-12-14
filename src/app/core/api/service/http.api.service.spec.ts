import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { lastValueFrom } from 'rxjs';

import { PageQuery } from '../models/page.query.model';
import { HttpApiService } from './http.api.service';

interface Item {
  id: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
class ItemService extends HttpApiService<Item, Omit<Item, 'id'>> {
  constructor() {
    super('items');
  }
}

const QUERY: PageQuery = {
  page: 1,
  pageSize: 5,
  sort: { key: 'name', dir: 'asc' },
  q: '',
  filters: {},
};
const PAGE = { items: [{ id: '1', name: 'A' }], total: 1, page: 1, pageSize: 5 };

/**
 * Se usa lastValueFrom (espera a que la petición complete), igual que el switchMap del store.
 * Con firstValueFrom el suscriptor se va antes del "complete" y shareReplay({ refCount: true })
 * reinicia la entrada: eso es justo lo que permite cancelar peticiones abandonadas.
 */
describe('HttpApiService (caché con TTL)', () => {
  let service: ItemService;
  let http: HttpTestingController;
  let now: number;

  beforeEach(() => {
    now = 1_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ItemService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks(); // devolver Date.now real a las demás pruebas
  });

  it('a repeated query comes from the cache (one single request)', async () => {
    const first = lastValueFrom(service.list(QUERY));
    http.expectOne((r) => r.url === '/api/items').flush(PAGE);
    await expect(first).resolves.toEqual(PAGE);

    await expect(lastValueFrom(service.list(QUERY))).resolves.toEqual(PAGE);
    http.expectNone('/api/items'); // sin petición
  });

  it('a different query (page 2) is a different cache key', async () => {
    const first = lastValueFrom(service.list(QUERY));
    http.expectOne((r) => r.params.get('page') === '1').flush(PAGE);
    await first;

    const second = lastValueFrom(service.list({ ...QUERY, page: 2 }));
    http.expectOne((r) => r.params.get('page') === '2').flush({ ...PAGE, page: 2 });
    await expect(second).resolves.toMatchObject({ page: 2 });
  });

  it('after 30 s the entry expires and the server is asked again', async () => {
    const first = lastValueFrom(service.list(QUERY));
    http.expectOne('/api/items?page=1&pageSize=5&sort=name&dir=asc').flush(PAGE);
    await first;

    now += 30_001;
    const again = lastValueFrom(service.list(QUERY));
    http.expectOne('/api/items?page=1&pageSize=5&sort=name&dir=asc').flush(PAGE);
    await again;
  });

  it('errors are not cached: the next query goes back to the server', async () => {
    const failed = lastValueFrom(service.list(QUERY));
    http
      .expectOne((r) => r.url === '/api/items')
      .flush({ message: 'x' }, { status: 404, statusText: 'Not Found' });
    await expect(failed).rejects.toMatchObject({ status: 404 });

    const retry = lastValueFrom(service.list(QUERY));
    http.expectOne((r) => r.url === '/api/items').flush(PAGE);
    await expect(retry).resolves.toEqual(PAGE);
  });

  it('writing invalidates the cache', async () => {
    const first = lastValueFrom(service.list(QUERY));
    http.expectOne((r) => r.url === '/api/items').flush(PAGE);
    await first;

    const removed = lastValueFrom(service.delete('1'));
    http.expectOne({ method: 'DELETE', url: '/api/items/1' }).flush(null);
    await removed;

    const afterWrite = lastValueFrom(service.list(QUERY));
    http.expectOne((r) => r.url === '/api/items').flush({ ...PAGE, items: [], total: 0 });
    await expect(afterWrite).resolves.toMatchObject({ total: 0 });
  });
});
