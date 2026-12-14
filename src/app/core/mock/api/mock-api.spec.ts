import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { MOCK_CONFIG } from './constants/constants';
import { PageDto } from './models/page.dto';
import { ProductDto } from './models/product.dto';
import { queryRows } from './functions/query.rows.function';
import { mockApiInterceptor } from './interceptor/mock-api.interceptor';

describe('queryRows', () => {
  const rows = [
    { name: 'Café', price: 3 },
    { name: 'arroz', price: 1 },
    { name: 'Azúcar', price: 2 },
  ];

  it('searches without accents, sorts and paginates', () => {
    const params = new HttpParams({ fromObject: { q: 'cafe' } });
    expect(queryRows(rows, params, ['name']).items).toEqual([{ name: 'Café', price: 3 }]);

    const sorted = new HttpParams({
      fromObject: { sort: 'price', dir: 'desc', page: '1', pageSize: '2' },
    });
    const page = queryRows(rows, sorted, ['name']);
    expect(page.items.map((r) => r.price)).toEqual([3, 2]);
    expect(page.total).toBe(3);
  });
});

describe('mockApiInterceptor', () => {
  let http: HttpClient;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0; // pruebas deterministas
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockApiInterceptor]))],
    });
    http = TestBed.inject(HttpClient);
  });

  it('GET /products returns a page', async () => {
    const page = await firstValueFrom(
      http.get<PageDto<ProductDto>>('/api/products', { params: { page: 1, pageSize: 5 } }),
    );
    expect(page.items.length).toBe(5);
    expect(page.total).toBeGreaterThan(5);
  });

  it('GET /products/:id returns 404 when it does not exist', async () => {
    await expect(firstValueFrom(http.get('/api/products/nope'))).rejects.toMatchObject({
      status: 404,
      error: { message: 'Producto no encontrado' },
    });
  });

  it('POST /products returns 409 when the SKU already exists', async () => {
    const duplicated = {
      state: 'active',
      sku: 'caf-001',
      name: 'Otro',
      category: 'X',
      price: 1,
      stock: 1,
    };
    await expect(firstValueFrom(http.post('/api/products', duplicated))).rejects.toMatchObject({
      status: 409,
    });
  });

  it('POST /customers returns 409 when the RUC already exists', async () => {
    const duplicated = {
      state: 'active',
      ruc: '1790012345001',
      name: 'X',
      email: 'x@x.ec',
      address: '-',
    };
    await expect(firstValueFrom(http.post('/api/customers', duplicated))).rejects.toMatchObject({
      status: 409,
    });
  });

  it('answers 404 "Mock sin ruta" for unknown resources', async () => {
    await expect(firstValueFrom(http.get('/api/invoices'))).rejects.toMatchObject({
      status: 404,
      error: { message: 'Mock sin ruta: GET /invoices' },
    });
  });

  it('GET /products responds 503 according to failRate (demo de retry)', async () => {
    MOCK_CONFIG.failRate = 1;
    await expect(firstValueFrom(http.get('/api/products'))).rejects.toMatchObject({ status: 503 });
  });

  it('GET /products?category= filters on the server side', async () => {
    const page = await firstValueFrom(
      http.get<PageDto<ProductDto>>('/api/products', {
        params: { category: 'Lácteos', pageSize: 50 },
      }),
    );
    expect(page.total).toBe(3);
    expect(page.items.every((p) => p.category === 'Lácteos')).toBe(true);
  });

  it('GET /categories returns the unique categories sorted', async () => {
    await expect(firstValueFrom(http.get('/api/categories'))).resolves.toEqual([
      'Abarrotes',
      'Bebidas',
      'Lácteos',
      'Limpieza',
    ]);
  });

  it('DELETE a product with stock > 100 is rejected with 409', async () => {
    await expect(firstValueFrom(http.delete('/api/products/p13'))).rejects.toMatchObject({
      status: 409,
    });
  });
});
