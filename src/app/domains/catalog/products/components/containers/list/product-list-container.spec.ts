import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { MOCK_CONFIG } from '@core/mock/api/constants/constants';
import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import { ProductsStore } from '../../../store/products-store';
import ProductListContainer from './product-list-container';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** AlertService falso: no abre ventanas, solo registra lo que se pidió */
class FakeAlert {
  answer = true;
  calls: string[] = [];
  confirm = async () => {
    this.calls.push('confirm');
    return this.answer;
  };
  success = async (msg: string) => void this.calls.push('success:' + msg);
  info = async (msg: string) => void this.calls.push('info:' + msg);
  error = async () => void this.calls.push('error');
}

/** Integración: container + store + presenters + API simulada (core/mock) */
describe('ProductListContainer', () => {
  let alert: FakeAlert;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0; // sin 503 aleatorios en las pruebas
    alert = new FakeAlert();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        provideRouter([]),
        ProductsStore,
        { provide: AlertService, useValue: alert },
      ],
    });
  });

  async function render() {
    const fixture = TestBed.createComponent(ProductListContainer);
    await wait(450);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('loads the first page sorted by name (5 per page) in table view', async () => {
    const { el } = await render();
    const names = Array.from(el.querySelectorAll('tbody tr td:nth-child(2)')).map((td) =>
      td.textContent?.trim(),
    );
    expect(names.length).toBe(5);
    expect(names).toEqual([...names].sort((a, b) => a!.localeCompare(b!, 'es')));
    const total = TestBed.inject(ProductsStore).total();
    expect(el.textContent).toContain(`${total} productos en catálogo`);
  });

  it('switches to cards keeping a single paginator', async () => {
    const { fixture, el } = await render();
    el.querySelector<HTMLButtonElement>('button[aria-pressed="false"]')?.click();
    await fixture.whenStable();

    expect(el.querySelectorAll('app-product-card').length).toBe(5);
    expect(el.querySelector('table')).toBeNull();
    expect(el.querySelectorAll('app-paginator').length).toBe(1);
  });

  it('does not delete when the user cancels the confirmation', async () => {
    alert.answer = false;
    const { el } = await render();
    const before = TestBed.inject(ProductsStore).total();
    el.querySelector<HTMLButtonElement>('[aria-label^="Eliminar"]')?.click();
    await wait(450);

    expect(alert.calls).toEqual(['confirm']);
    expect(TestBed.inject(ProductsStore).total()).toBe(before);
  });

  it('deletes after confirming and shows a success toast', async () => {
    const { el } = await render();
    const before = TestBed.inject(ProductsStore).total();
    // El primero de la lista (orden por nombre) tiene stock <= 100
    el.querySelector<HTMLButtonElement>('[aria-label^="Eliminar"]')?.click();
    await wait(900);

    expect(alert.calls).toEqual(['confirm', 'success:Producto eliminado']);
    expect(TestBed.inject(ProductsStore).total()).toBe(before - 1);
  });

  it('optimistic delete: the row disappears at once and comes back with the 409', async () => {
    const { fixture, el } = await render();
    const store = TestBed.inject(ProductsStore);
    store.search('agua'); // Agua mineral 1.5 L: 150 unidades → el servidor responde 409
    await wait(450);
    await fixture.whenStable();
    expect(store.entities().map((p) => p.name)).toEqual(['Agua mineral 1.5 L']);

    el.querySelector<HTMLButtonElement>('[aria-label="Eliminar Agua mineral 1.5 L"]')?.click();
    await wait(20);
    expect(store.entities()).toEqual([]); // desaparece al instante

    await wait(450);
    expect(store.entities().map((p) => p.name)).toEqual(['Agua mineral 1.5 L']); // vuelve
    expect(alert.calls).toEqual(['confirm', 'error']);
  });

  it('filters by category from the combo and goes back to page 1', async () => {
    const { fixture, el } = await render();
    const store = TestBed.inject(ProductsStore);
    store.setPage(2);
    await wait(450);

    const select = el.querySelector<HTMLSelectElement>(
      'select[aria-label="Filtrar por categoría"]',
    )!;
    await fixture.whenStable();
    select.value = 'Lácteos';
    select.dispatchEvent(new Event('change'));
    await wait(450);

    expect(store.query()).toMatchObject({ page: 1, filters: { category: 'Lácteos' } });
    expect(store.entities().every((p) => p.category === 'Lácteos')).toBe(true);
  });
});
