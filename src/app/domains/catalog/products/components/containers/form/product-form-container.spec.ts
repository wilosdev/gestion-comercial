import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { AlertService } from '@core/alert/alert.service';
import { MOCK_CONFIG } from '@core/mock/api/constants/constants';
import { PRODUCTS } from '@core/mock/api/data/product.data';
import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import { ProductsStore } from '../../../store/products-store';
import ProductFormContainer from './product-form-container';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Espía router.navigate sin navegar de verdad */
const spyNavigate = () => vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

/** Integración: container + presenter + store + API simulada */
describe('ProductFormContainer', () => {
  let calls: string[];
  let navigate: ReturnType<typeof spyNavigate>;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    calls = [];
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        provideRouter([]),
        ProductsStore,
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

  async function render(id?: string) {
    const fixture = TestBed.createComponent(ProductFormContainer);
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    await wait(450);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const type = async (field: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#${field}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const submit = () => el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    return { fixture, el, type, submit };
  }

  it('creates a product, shows the toast and opens its detail', async () => {
    const { fixture, type, submit } = await render();
    const before = PRODUCTS.length;
    await type('sku', 'PAN-100');
    await type('name', 'Panela 1 kg');
    await type('category', 'Abarrotes');
    await type('price', '2.35');
    await type('stock', '40');
    await wait(900); // validador asíncrono del SKU (debounce + consulta)
    await fixture.whenStable();
    submit();
    await wait(450);

    expect(PRODUCTS.length).toBe(before + 1);
    const created = PRODUCTS.at(-1)!;
    expect(created).toMatchObject({ sku: 'PAN-100', name: 'Panela 1 kg', price: 2.35, stock: 40 });
    expect(calls).toEqual(['success:Producto creado']);
    expect(navigate).toHaveBeenCalledWith(['/catalog/products', created.id]);
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(false);
  });

  it('edit: loads the product and saves the changes', async () => {
    const { el, type, submit } = await render('p3');
    expect(el.querySelector<HTMLInputElement>('#sku')!.value).toBe('TE-010');

    await type('price', '3.5');
    submit();
    await wait(450);

    expect(PRODUCTS.find((p) => p.id === 'p3')?.price).toBe(3.5);
    expect(calls).toEqual(['success:Producto actualizado']);
    expect(navigate).toHaveBeenCalledWith(['/catalog/products', 'p3']);
  });

  it('a 409 from the server is shown on the SKU field and nothing navigates', async () => {
    // El validador asíncrono dice "libre" (p. ej. otro usuario creó el SKU recién):
    // el formulario se envía y es el SERVIDOR quien responde 409.
    TestBed.inject(ProductsStore).skuExists = () => of(false);
    const { fixture, el, type, submit } = await render('p4');
    await type('sku', 'CAF-001'); // SKU de p1
    await wait(900);
    await fixture.whenStable();

    submit();
    await wait(450);
    await fixture.whenStable();

    expect(el.querySelector('#sku-error')?.textContent?.trim()).toBe(
      'Ya existe un producto con SKU CAF-001',
    );
    expect(navigate).not.toHaveBeenCalled();
    expect(calls).toEqual([]);
    expect(fixture.componentInstance.hasUnsavedChanges()).toBe(true);
  });

  it('shows the 404 when the product to edit does not exist', async () => {
    const { el } = await render('nope');
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Producto no encontrado');
  });
});
