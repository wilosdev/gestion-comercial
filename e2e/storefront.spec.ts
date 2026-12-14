import { expect, test } from './fixtures';

test.describe('Tienda pública con JavaScript desactivado (lo que ve Google)', () => {
  test.use({ javaScriptEnabled: false });

  test('el listado y los filtros funcionan solo con el HTML del servidor', async ({ page }) => {
    await page.goto('/tienda');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nuestros productos');
    await expect(page.locator('app-storefront-card')).toHaveCount(20);

    await page
      .getByRole('navigation', { name: 'Categorías' })
      .getByRole('link', { name: 'Lácteos' })
      .click();
    await expect(page).toHaveURL(/categoria=L%C3%A1cteos/);
    await expect(page.locator('app-storefront-card')).toHaveCount(3);
  });

  test('la ficha llega completa, con su título y datos para Google', async ({ page }) => {
    await page.goto('/tienda/arroz-extra-5-kg');
    await expect(page).toHaveTitle('Arroz extra 5 kg · Gestión Comercial');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Arroz extra 5 kg');
    // Datos estructurados (JSON-LD): se leen con textContent porque un <script> no se "ve"
    const jsonLd = JSON.parse((await page.locator('#seo-jsonld').textContent()) ?? '{}');
    expect(jsonLd).toMatchObject({
      '@type': 'Product',
      offers: { price: '5.75', priceCurrency: 'USD' },
    });
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  });

  test('el panel privado NO se renderiza en el servidor', async ({ page }) => {
    await page.goto('/sales/orders');
    await expect(page.locator('app-root')).toBeEmpty();
  });
});

test.describe('Tienda pública con JavaScript', () => {
  test('la foto se sirve en WebP responsivo y con prioridad', async ({ page }) => {
    await page.goto('/tienda/arroz-extra-5-kg');
    const img = page.getByRole('img', { name: 'Arroz extra 5 kg' });
    await expect(img).toHaveAttribute(
      'srcset',
      /arroz-extra-5-kg-400\.webp 400w, .*-800\.webp 800w/,
    );
    await expect(img).toHaveAttribute('fetchpriority', 'high');
    await expect
      .poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0);
  });

  test('navegar entre productos no recarga la página (la app ya está hidratada)', async ({
    page,
  }) => {
    await page.goto('/tienda');
    await page.waitForLoadState('networkidle'); // JS descargado: la app ya tomó el control
    // Marca en la ventana: si el documento se recargara, la marca desaparecería
    await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1));

    await page.locator('app-storefront-card a').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aceite de girasol 1 L');
    expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1);
  });

  test('un producto inexistente responde 404', async ({ page }) => {
    const response = await page.goto('/tienda/no-existe');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Producto no encontrado' })).toBeVisible();
  });
});
