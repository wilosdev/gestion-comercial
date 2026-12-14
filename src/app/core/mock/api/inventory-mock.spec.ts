import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { MOCK_CONFIG } from './constants/constants';
import { MOVEMENTS } from './data/movement.data';
import { PRODUCTS } from './data/product.data';
import { mockApiInterceptor } from './interceptor/mock-api.interceptor';
import { InventorySummaryDto, MovementDto } from './models/movement.dto';
import { OrderDto } from './models/order.dto';
import { PageDto } from './models/page.dto';
import { ProductDto } from './models/product.dto';

const product = (id: string) => PRODUCTS.find((p) => p.id === id)!;
const lastMovement = () => MOVEMENTS.at(-1)!;

describe('mock /inventory', () => {
  let http: HttpClient;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
    });
    http = TestBed.inject(HttpClient);
  });

  it('seed kardex ends at the current stock of every product', () => {
    // Para productos que ninguna otra prueba toca todavía, el último saldo = stock actual
    for (const id of ['p2', 'p7', 'p14']) {
      const last = MOVEMENTS.filter((m) => m.productId === id).at(-1)!;
      expect(last.stockAfter).toBe(product(id).stock);
    }
  });

  it('POST purchase adds stock and writes the kardex', async () => {
    const before = product('p7').stock;
    const m = await firstValueFrom(
      http.post<MovementDto>('/api/inventory/movements', {
        productId: 'p7',
        type: 'purchase',
        quantity: 20,
        reason: 'Compra a proveedor',
        reference: 'FAC-123',
      }),
    );
    expect(m).toMatchObject({
      type: 'purchase',
      quantity: 20,
      stockAfter: before + 20,
      reference: 'FAC-123',
    });
    expect(product('p7').stock).toBe(before + 20);
  });

  it('POST adjust-out returns 409 if it would leave negative stock', async () => {
    const stock = product('p14').stock;
    await expect(
      firstValueFrom(
        http.post('/api/inventory/movements', {
          productId: 'p14',
          type: 'adjust-out',
          quantity: stock + 1,
          reason: 'Merma',
        }),
      ),
    ).rejects.toMatchObject({ status: 409 });
    expect(product('p14').stock).toBe(stock);
  });

  it('POST rejects sale movements typed by hand (they come from orders)', async () => {
    await expect(
      firstValueFrom(
        http.post('/api/inventory/movements', {
          productId: 'p1',
          type: 'sale',
          quantity: 1,
          reason: 'x',
        }),
      ),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('orders write sale and sale-cancel movements', async () => {
    const order = await firstValueFrom(
      http.post<OrderDto>('/api/orders', {
        customerId: 'c6',
        lines: [{ productId: 'p11', quantity: 3 }],
      }),
    );
    expect(lastMovement()).toMatchObject({
      type: 'sale',
      productId: 'p11',
      quantity: 3,
      reference: order.number,
    });

    await firstValueFrom(http.delete(`/api/orders/${order.id}`));
    expect(lastMovement()).toMatchObject({ type: 'sale-cancel', productId: 'p11', quantity: 3 });
  });

  it('GET movements filters by product and type', async () => {
    const page = await firstValueFrom(
      http.get<PageDto<MovementDto>>('/api/inventory/movements', {
        params: { productId: 'p13', type: 'sale', page: 1, pageSize: 50 },
      }),
    );
    expect(page.items.length).toBeGreaterThan(0);
    expect(page.items.every((m) => m.productId === 'p13' && m.type === 'sale')).toBe(true);
  });

  it('summary counts value, low stock and out of stock', async () => {
    const s = await firstValueFrom(http.get<InventorySummaryDto>('/api/inventory/summary'));
    const active = PRODUCTS.filter((p) => p.state !== 'inactive');
    expect(s.products).toBe(active.length);
    expect(s.units).toBe(active.reduce((sum, p) => sum + p.stock, 0));
    expect(s.lowStock).toBe(active.filter((p) => p.stock > 0 && p.stock < 10).length);
  });

  it('products accept ?stock=low', async () => {
    const page = await firstValueFrom(
      http.get<PageDto<ProductDto>>('/api/products', {
        params: { stock: 'low', page: 1, pageSize: 50 },
      }),
    );
    expect(page.items.length).toBeGreaterThan(0);
    expect(page.items.every((p) => p.stock > 0 && p.stock < 10)).toBe(true);
  });

  it('editing the stock of a product leaves an adjustment in the kardex', async () => {
    const p = product('p20');
    await firstValueFrom(http.put('/api/products/p20', { ...p, stock: p.stock - 2 }));
    expect(lastMovement()).toMatchObject({ productId: 'p20', type: 'adjust-out', quantity: 2 });
  });

  it('a customer with orders cannot be deleted', async () => {
    await expect(firstValueFrom(http.delete('/api/customers/c1'))).rejects.toMatchObject({
      status: 409,
    });
  });
});
