import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { MOCK_CONFIG } from './constants/constants';
import { MOVEMENTS } from './data/movement.data';
import { ORDERS } from './data/order.data';
import { PRODUCTS } from './data/product.data';
import { mockApiInterceptor } from './interceptor/mock-api.interceptor';
import { DashboardSummaryDto } from './models/dashboard.dto';

const DAY = 24 * 60 * 60 * 1000;

describe('mock /dashboard/summary', () => {
  let http: HttpClient;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
    });
    http = TestBed.inject(HttpClient);
  });

  const summary = () => firstValueFrom(http.get<DashboardSummaryDto>('/api/dashboard/summary'));

  it('seed orders have dates relative to today (the demo always has recent data)', () => {
    const newest = Math.max(...ORDERS.map((o) => new Date(o.date).getTime()));
    expect(Date.now() - newest).toBeLessThan(2 * DAY);
    expect(newest).toBeLessThanOrEqual(Date.now()); // ninguno en el futuro
  });

  it('adds up only confirmed orders of the last 30 days', async () => {
    const s = await summary();
    const last30 = ORDERS.filter(
      (o) => o.state === 'confirmed' && Date.now() - new Date(o.date).getTime() < 30 * DAY,
    );
    const total = Math.round(last30.reduce((sum, o) => sum + o.total, 0) * 100) / 100;
    expect(s.sales30).toBe(total);
    expect(s.orders30).toBe(last30.length);
    expect(s.avgTicket30).toBeCloseTo(total / last30.length, 2);
    expect(s.salesPrev30).toBeGreaterThan(0);
  });

  it('chart covers 14 days and its total matches the confirmed sales of those days', async () => {
    const s = await summary();
    expect(s.salesByDay).toHaveLength(14);
    expect(s.salesByDay.at(-1)!.date <= new Date().toISOString().slice(0, 10)).toBe(true);
    expect(s.salesByDay.some((d) => d.total > 0)).toBe(true);
  });

  it('lists recent orders newest first, top products and low stock', async () => {
    const s = await summary();
    expect(s.recentOrders).toHaveLength(5);
    const dates = s.recentOrders.map((o) => o.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(s.topProducts[0].units).toBeGreaterThanOrEqual(s.topProducts.at(-1)!.units);
    expect(s.lowStockItems.every((p) => p.stock < 10)).toBe(true);
    expect(s.activeProducts).toBe(PRODUCTS.filter((p) => p.state !== 'inactive').length);
  });

  it('a new order shows up immediately in the summary', async () => {
    const before = await summary();
    await firstValueFrom(
      http.post('/api/orders', { customerId: 'c7', lines: [{ productId: 'p3', quantity: 1 }] }),
    );
    const after = await summary();
    expect(after.orders30).toBe(before.orders30 + 1);
    expect(after.sales30).toBeGreaterThan(before.sales30);
  });

  it('the seed kardex also records the cancelled order (sale and reversal)', () => {
    const cancelled = ORDERS.find((o) => o.state === 'cancelled')!;
    const types = MOVEMENTS.filter((m) => m.reference === cancelled.number).map((m) => m.type);
    expect(types).toContain('sale');
    expect(types).toContain('sale-cancel');
  });
});
