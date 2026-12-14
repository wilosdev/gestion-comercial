import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { MOCK_CONFIG } from '@core/mock/api/constants/constants';
import { ORDERS } from '@core/mock/api/data/order.data';
import { PRODUCTS } from '@core/mock/api/data/product.data';
import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import { OrdersStore } from '../../../store/orders-store';
import OrderFormContainer from './order-form-container';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const spyNavigate = () => vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

/** Integración: container + presenter + store + API simulada (stock real del mock) */
describe('OrderFormContainer', () => {
  let calls: string[];
  let navigate: ReturnType<typeof spyNavigate>;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    calls = [];
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        provideRouter([]),
        OrdersStore,
        {
          provide: AlertService,
          useValue: {
            success: async (m: string) => void calls.push('success:' + m),
            error: async (m: string) => void calls.push('error:' + m),
            info: async () => undefined,
            confirm: async () => true,
          },
        },
      ],
    });
    navigate = spyNavigate();
  });

  async function render() {
    const fixture = TestBed.createComponent(OrderFormContainer);
    await wait(450);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const set = async (id: string, value: string, event: 'change' | 'input') => {
      const field = el.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)!;
      field.value = value;
      field.dispatchEvent(new Event(event));
      field.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const submit = async () => {
      el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
      await wait(450);
      await fixture.whenStable();
    };
    return { fixture, el, set, submit };
  }

  it('loads customers and products, registers the order and opens its detail', async () => {
    const { el, set, submit } = await render();
    expect(el.querySelectorAll('#customer option').length).toBeGreaterThan(5);
    const stock = PRODUCTS.find((p) => p.id === 'p12')!.stock;

    await set('customer', 'c5', 'change');
    await set('product-0', 'p12', 'change');
    await set('quantity-0', '5', 'input');
    await submit();

    const created = ORDERS.at(-1)!;
    expect(created).toMatchObject({ customerId: 'c5', itemsCount: 5, subtotal: 3 });
    expect(PRODUCTS.find((p) => p.id === 'p12')!.stock).toBe(stock - 5);
    expect(calls).toEqual([`success:Pedido ${created.number} registrado`]);
    expect(navigate).toHaveBeenCalledWith(['/sales/orders', created.id]);
  });

  it('shows the 409 from the server when someone else sold the stock first', async () => {
    const { fixture, el, set, submit } = await render();
    await set('customer', 'c1', 'change');
    await set('product-0', 'p20', 'change');
    await set('quantity-0', '2', 'input');

    // Otro usuario vende mientras tanto: en el servidor solo queda 1
    const product = PRODUCTS.find((p) => p.id === 'p20')!;
    const original = product.stock;
    product.stock = 1;
    try {
      await submit();
      expect(el.querySelector('[role="alert"]')?.textContent).toContain('Stock insuficiente');
      expect(navigate).not.toHaveBeenCalled();

      // Recargó los productos: la línea ya muestra el stock real
      await wait(450);
      await fixture.whenStable();
      expect(el.textContent).toContain('Solo hay 1 en stock.');
    } finally {
      product.stock = original;
    }
  });

  it('tracks unsaved changes for the guard', async () => {
    const { fixture, set } = await render();
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
    await set('customer', 'c2', 'change');
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });
});
