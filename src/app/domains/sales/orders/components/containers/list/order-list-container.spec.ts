import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { MOCK_CONFIG } from '@core/mock/api/constants/constants';
import { ORDERS } from '@core/mock/api/data/order.data';
import { PRODUCTS } from '@core/mock/api/data/product.data';
import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import { OrdersStore } from '../../../store/orders-store';
import OrderListContainer from './order-list-container';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Integración: listado de pedidos + OrdersStore.cancel() + API simulada */
describe('OrderListContainer', () => {
  let calls: string[];
  let confirmAnswer: boolean;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    calls = [];
    confirmAnswer = true;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        provideRouter([]),
        OrdersStore,
        {
          provide: AlertService,
          useValue: {
            confirm: async (o: { title: string }) => (
              calls.push('confirm:' + o.title),
              confirmAnswer
            ),
            success: async (m: string) => void calls.push('success:' + m),
            error: async (m: string) => void calls.push('error:' + m),
            info: async () => undefined,
          },
        },
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(OrderListContainer);
    await wait(450);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const row = (number: string) =>
      [...el.querySelectorAll('tbody tr')].find((tr) => tr.textContent!.includes(number))!;
    return { fixture, el, row };
  }

  it('lists the newest orders first', async () => {
    const { el } = await render();
    const numbers = [...el.querySelectorAll('tbody tr td:first-child')].map((td) =>
      td.textContent!.trim(),
    );
    expect(numbers).toHaveLength(5);
    expect(numbers[0] > numbers[4]).toBe(true); // PED-0015 … PED-0011
  });

  it('cancels an order after confirming: shows "Anulado" and the stock comes back', async () => {
    const { fixture, row } = await render();
    const order = ORDERS.find((o) => o.state === 'confirmed' && row(o.number))!;
    const line = order.lines[0];
    const stockBefore = PRODUCTS.find((p) => p.id === line.productId)!.stock;

    row(order.number)
      .querySelector<HTMLButtonElement>(`[aria-label="Anular ${order.number}"]`)!
      .click();
    await wait(450);
    await fixture.whenStable();

    expect(calls).toEqual([
      `confirm:¿Anular ${order.number}?`,
      `success:Pedido ${order.number} anulado`,
    ]);
    expect(row(order.number).textContent).toContain('Anulado');
    expect(PRODUCTS.find((p) => p.id === line.productId)!.stock).toBe(stockBefore + line.quantity);
  });

  it('does nothing if the user does not confirm', async () => {
    confirmAnswer = false;
    const { fixture, row } = await render();
    const order = ORDERS.find((o) => o.state === 'confirmed' && row(o.number))!;
    row(order.number)
      .querySelector<HTMLButtonElement>(`[aria-label="Anular ${order.number}"]`)!
      .click();
    await wait(450);
    await fixture.whenStable();
    expect(order.state).toBe('confirmed');
    expect(calls).toHaveLength(1);
  });

  it('opens the order detail', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const { el } = await render();
    el.querySelector<HTMLButtonElement>('tbody tr td:first-child button')!.click();
    expect(navigate).toHaveBeenCalledWith(['/sales/orders', expect.stringMatching(/^o\d+$/)]);
  });
});
