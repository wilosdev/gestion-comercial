import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { MOCK_CONFIG } from '@core/mock/api/constants/constants';
import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import ProductDetailContainer from './product-detail-container';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Consultas dependientes: id → product → related (con @defer on viewport) */
describe('ProductDetailContainer', () => {
  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    TestBed.configureTestingModule({
      // Manual: cada @defer se queda en su placeholder hasta que la prueba lo renderiza.
      // (jsdom no tiene IntersectionObserver, así que "on viewport" no se dispararía solo)
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        provideRouter([]),
        { provide: AlertService, useValue: { info: async () => undefined } },
      ],
    });
  });

  async function render(id: string) {
    const fixture = TestBed.createComponent(ProductDetailContainer);
    fixture.componentRef.setInput('id', id);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('loads the product and then its related products (same category, without itself)', async () => {
    const { fixture, el } = await render('p14'); // Queso fresco 500 g · Lácteos
    await wait(450); // product
    await fixture.whenStable();
    expect(el.querySelector('h1')?.textContent).toContain('Queso fresco 500 g');

    // Antes de llegar al viewport: solo el placeholder, sin pedir relacionados
    expect(el.querySelector('app-product-related-container')).toBeNull();
    const [related$] = await fixture.getDeferBlocks();
    await related$.render(DeferBlockState.Complete); // "el usuario bajó hasta la sección"

    await wait(450); // related
    await fixture.whenStable();
    const related = Array.from(el.querySelectorAll('app-product-card h3')).map((h) =>
      h.textContent?.trim(),
    );
    expect(related).toEqual(['Leche entera 1 L', 'Yogur natural 1 L']);
    // En el detalle las tarjetas relacionadas son de solo lectura
    expect(el.querySelector('app-product-card [aria-label^="Eliminar"]')).toBeNull();
  });

  it('chains everything again when the id changes', async () => {
    const { fixture, el } = await render('p14');
    await wait(950);

    fixture.componentRef.setInput('id', 'p16'); // Detergente 2 kg · Limpieza
    await wait(950);
    await fixture.whenStable();
    expect(el.querySelector('h1')?.textContent).toContain('Detergente 2 kg');
    expect(el.textContent).toContain('Más productos de Limpieza');
  });

  it('shows the 404 message and does not ask for related products', async () => {
    const { fixture, el } = await render('nope');
    await wait(450);
    await fixture.whenStable();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Producto no encontrado');
    expect(el.textContent).not.toContain('Más productos de');
  });
});
