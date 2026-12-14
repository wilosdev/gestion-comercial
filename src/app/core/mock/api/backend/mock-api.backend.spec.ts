import { FetchBackend, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { filter, firstValueFrom, of } from 'rxjs';

import { MockApiBackend } from './mock-api.backend';

describe('MockApiBackend', () => {
  let network: ReturnType<typeof spyNetwork>;
  /** Lo que no es /api va a FetchBackend (la red): se espía para no salir a internet */
  const spyNetwork = () =>
    vi
      .spyOn(FetchBackend.prototype, 'handle')
      .mockReturnValue(of(new HttpResponse({ status: 200, body: 'red' })));

  beforeEach(() => {
    network = spyNetwork();
    TestBed.configureTestingModule({ providers: [MockApiBackend] });
  });

  afterEach(() => vi.restoreAllMocks());

  const send = (url: string) =>
    firstValueFrom(
      TestBed.inject(MockApiBackend)
        .handle(new HttpRequest('GET', url))
        .pipe(filter((e): e is HttpResponse<unknown> => e instanceof HttpResponse)),
    );

  it('answers /api with the mock, also when the server made the URL absolute (SSR)', async () => {
    const relative = await send('/api/storefront/products/cafe-molido-500-g');
    const absolute = await send('http://localhost:4000/api/storefront/products/cafe-molido-500-g');
    expect(relative.status).toBe(200);
    expect(absolute.body).toEqual(relative.body);
    expect(network).not.toHaveBeenCalled();
  });

  it('lets any other request go to the network', async () => {
    const res = await send('/assets/logo.svg');
    expect(res.body).toBe('red');
    expect(network).toHaveBeenCalledOnce();
  });
});
