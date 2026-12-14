import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { MOCK_CONFIG } from './constants/constants';
import { ORDERS } from './data/order.data';
import { PRODUCTS } from './data/product.data';
import { mockApiInterceptor } from './interceptor/mock-api.interceptor';
import { OrderDto } from './models/order.dto';
import { PageDto } from './models/page.dto';

const stockOf = (id: string) => PRODUCTS.find((p) => p.id === id)!.stock;

describe('mock /orders', () => {
  let http: HttpClient;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
    });
    http = TestBed.inject(HttpClient);
  });

  it('GET lists and searches by customer name', async () => {
    const page = await firstValueFrom(
      http.get<PageDto<OrderDto>>('/api/orders', { params: { q: 'ejido', page: 1, pageSize: 10 } }),
    );
    expect(page.items.map((o) => o.number)).toContain('PED-0010');
    expect(page.items.every((o) => o.customerName.includes('Ejido'))).toBe(true);
  });

  it('POST computes totals server side, decrements stock and DELETE restores it', async () => {
    const before = { p3: stockOf('p3'), p9: stockOf('p9') };
    // Precios actuales (otras pruebas pueden haber editado productos: el estado del mock es compartido)
    const price = (id: string) => PRODUCTS.find((p) => p.id === id)!.price;
    const subtotal = Math.round((price('p3') * 2 + price('p9') * 4) * 100) / 100;
    const tax = Math.round(subtotal * 15) / 100;
    const order = await firstValueFrom(
      http.post<OrderDto>('/api/orders', {
        customerId: 'c4',
        lines: [
          { productId: 'p3', quantity: 2 },
          { productId: 'p9', quantity: 4 },
        ],
        notes: '  urgente ',
      }),
    );

    expect(order).toMatchObject({
      state: 'confirmed',
      customerName: 'Panadería La Espiga',
      itemsCount: 6,
      subtotal,
      tax,
      total: Math.round((subtotal + tax) * 100) / 100,
      notes: 'urgente',
    });
    expect(order.number).toMatch(/^PED-\d{4}$/);
    expect(stockOf('p3')).toBe(before.p3 - 2);
    expect(stockOf('p9')).toBe(before.p9 - 4);

    await firstValueFrom(http.delete(`/api/orders/${order.id}`));
    expect(stockOf('p3')).toBe(before.p3);
    expect(stockOf('p9')).toBe(before.p9);
    expect(ORDERS.find((o) => o.id === order.id)!.state).toBe('cancelled');

    // Anular dos veces → 409
    await expect(firstValueFrom(http.delete(`/api/orders/${order.id}`))).rejects.toMatchObject({
      status: 409,
    });
  });

  it('POST returns 409 when stock is not enough and does not touch any stock', async () => {
    const before = { p3: stockOf('p3'), p17: stockOf('p17') };
    const count = ORDERS.length;
    await expect(
      firstValueFrom(
        http.post('/api/orders', {
          customerId: 'c1',
          lines: [
            { productId: 'p3', quantity: 1 },
            { productId: 'p17', quantity: before.p17 + 1 },
          ],
        }),
      ),
    ).rejects.toMatchObject({ status: 409 });
    expect(stockOf('p3')).toBe(before.p3);
    expect(stockOf('p17')).toBe(before.p17);
    expect(ORDERS.length).toBe(count);
  });

  it('POST validates customer and lines', async () => {
    await expect(
      firstValueFrom(http.post('/api/orders', { customerId: 'nope', lines: [] })),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      firstValueFrom(http.post('/api/orders', { customerId: 'c1', lines: [] })),
    ).rejects.toMatchObject({ status: 400 });
  });
});
