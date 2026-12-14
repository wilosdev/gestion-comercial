import { expect, goTo, test } from './fixtures';

test.describe('Configuración (modo demostración)', () => {
  test('la red lenta deja ver los estados de carga', async ({ loggedIn: page }) => {
    await goTo(page, '/settings');
    await expect(page.getByLabel(/Desactivados/)).toBeChecked();

    await page.getByLabel(/Lenta/).check();
    await expect(page.getByRole('status').filter({ hasText: 'Guardado' })).toBeVisible();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('gc.mock-settings')!));
    expect(saved).toMatchObject({ latencyMs: 1500 });

    await goTo(page, '/sales/customers');
    await expect(page.getByRole('status').filter({ hasText: 'Cargando' })).toBeVisible();
    await expect(page.getByRole('row', { name: /Comercial Andina/ })).toBeVisible({
      timeout: 5000,
    });
  });
});
