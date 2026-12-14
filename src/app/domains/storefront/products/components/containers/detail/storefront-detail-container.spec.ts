import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { DOCUMENT, RESPONSE_INIT } from '@angular/core';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import { provideProductImageLoader } from '../../../utils/product-image.loader';
import StorefrontDetailContainer from './storefront-detail-container';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Lo mismo que hace el servidor: pedir el producto y escribir el <head> */
describe('StorefrontDetailContainer', () => {
  let response: ResponseInit;

  beforeEach(() => {
    response = { status: 200 };
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        provideRouter([]),
        { provide: RESPONSE_INIT, useValue: response }, // como en el servidor
        provideProductImageLoader(),
      ],
    });
  });

  async function render(slug: string) {
    const fixture = TestBed.createComponent(StorefrontDetailContainer);
    fixture.componentRef.setInput('slug', slug);
    await wait(450);
    await fixture.whenStable();
    return { el: fixture.nativeElement as HTMLElement, doc: TestBed.inject(DOCUMENT) };
  }

  it('renders the product and fills title, description and JSON-LD', async () => {
    const { el, doc } = await render('cafe-molido-500-g');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Café molido 500 g');
    expect(TestBed.inject(Title).getTitle()).toBe('Café molido 500 g · Gestión Comercial');
    expect(doc.head.querySelector('meta[name="description"]')?.getAttribute('content')).toContain(
      '$6.50',
    );
    const ld = JSON.parse(doc.getElementById('seo-jsonld')!.textContent!);
    expect(ld).toMatchObject({
      '@type': 'Product',
      sku: 'CAF-001',
      offers: { priceCurrency: 'USD' },
    });
    expect(response.status).toBe(200);
  });

  it('shows the product photo with a responsive srcset and shares it as og:image', async () => {
    const { el, doc } = await render('arroz-extra-5-kg');
    const img = el.querySelector<HTMLImageElement>('app-storefront-detail-presenter img')!;
    expect(img.getAttribute('src')).toBe('/images/products/arroz-extra-5-kg-800.webp');
    expect(img.getAttribute('srcset')).toBe(
      '/images/products/arroz-extra-5-kg-400.webp 400w, /images/products/arroz-extra-5-kg-800.webp 800w',
    );
    expect(img.getAttribute('alt')).toBe('Arroz extra 5 kg');
    expect(img.getAttribute('fetchpriority')).toBe('high'); // priority: imagen principal
    expect(doc.head.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
      `${location.origin}/images/products/arroz-extra-5-kg-800.webp`, // en el navegador: el origen de la página
    );
  });

  it('falls back to the initials when the product has no photo', async () => {
    const { el, doc } = await render('cafe-molido-500-g');
    expect(el.querySelector('app-storefront-detail-presenter img')).toBeNull();
    expect(doc.head.querySelector('meta[property="og:image"]')).toBeNull();
  });

  it('answers a real 404 and noindex when the product does not exist', async () => {
    const { el, doc } = await render('no-existe');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Producto no encontrado');
    expect(response.status).toBe(404);
    expect(doc.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow',
    );
  });
});
