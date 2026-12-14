import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { slugify } from './functions/slugify.function';
import { mockApiInterceptor } from './interceptor/mock-api.interceptor';
import { StorefrontDetailDto, StorefrontProductDto } from './models/storefront.dto';

describe('mock /storefront (API pública)', () => {
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
    });
    http = TestBed.inject(HttpClient);
  });

  it('slugify builds readable URLs without accents', () => {
    expect(slugify('Café molido 500 g')).toBe('cafe-molido-500-g');
    expect(slugify('  Té verde x 25 sobres! ')).toBe('te-verde-x-25-sobres');
  });

  it('lists public products without internal id or exact stock', async () => {
    const items = await firstValueFrom(
      http.get<StorefrontProductDto[]>('/api/storefront/products'),
    );
    expect(items.length).toBeGreaterThan(10);
    const cafe = items.find((p) => p.slug === 'cafe-molido-500-g')!;
    expect(Object.keys(cafe).sort()).toEqual([
      'availability',
      'category',
      'image',
      'name',
      'price',
      'sku',
      'slug',
    ]);
    expect(['in-stock', 'low-stock', 'out-of-stock']).toContain(cafe.availability);
    // Foto solo si existe el archivo; si no, null (la tienda muestra iniciales)
    expect(cafe.image).toBeNull();
    expect(items.find((p) => p.slug === 'arroz-extra-5-kg')!.image).toBe('arroz-extra-5-kg');
  });

  it('returns the detail with related products of the same category', async () => {
    const d = await firstValueFrom(
      http.get<StorefrontDetailDto>('/api/storefront/products/cafe-molido-500-g'),
    );
    expect(d.product.name).toBe('Café molido 500 g');
    expect(d.related.length).toBeGreaterThan(0);
    expect(d.related.every((p) => p.category === 'Bebidas' && p.slug !== d.product.slug)).toBe(
      true,
    );
  });

  it('answers 404 for an unknown slug', async () => {
    await expect(
      firstValueFrom(http.get('/api/storefront/products/no-existe')),
    ).rejects.toMatchObject({
      status: 404,
    });
  });
});
