import { expect, goTo, test } from './fixtures';

test.describe('Inventario', () => {
  test('reponer desde el Dashboard registra la compra en el kardex', async ({ loggedIn: page }) => {
    // "Por reponer" en el Dashboard → formulario con el producto ya elegido
    await page.getByRole('link', { name: 'Reponer Jabón de tocador x 3' }).click();
    await expect(page).toHaveURL(/\/inventory\/movements\/new\?productId=p17$/);
    await expect(page.getByRole('combobox', { name: 'Producto' })).toHaveValue('p17');

    await page.getByLabel('Entrada por compra').check();
    await page.getByRole('spinbutton', { name: 'Cantidad' }).fill('20');
    await expect(page.getByTestId('preview')).toHaveText(/3\s*→\s*23/);
    await page.getByRole('textbox', { name: 'Motivo' }).fill('Compra a proveedor');
    await page.getByRole('button', { name: 'Registrar movimiento' }).click();

    // Kardex filtrado por el producto
    await expect(page).toHaveURL(/\/inventory\/movements\?productId=p17$/);
    const row = page.getByRole('row', { name: /Compra a proveedor/ });
    await expect(row).toContainText('+20');
    await expect(row).toContainText('23');
  });

  test('un ajuste negativo no puede dejar el stock bajo cero', async ({ loggedIn: page }) => {
    await goTo(page, '/inventory/movements/new?productId=p17'); // 3 en stock
    await page.getByLabel('Ajuste negativo').check();
    await page.getByRole('spinbutton', { name: 'Cantidad' }).fill('4');
    await page.getByRole('textbox', { name: 'Motivo' }).fill('Producto dañado');
    await page.getByRole('button', { name: 'Registrar movimiento' }).click();

    await expect(page.getByText('No puedes retirar más de lo que hay (3).')).toBeVisible();
    await expect(page).toHaveURL(/\/movements\/new/);
  });

  test('Existencias filtra por nivel de stock', async ({ loggedIn: page }) => {
    await goTo(page, '/inventory/stock');
    await page.getByRole('button', { name: 'Stock bajo' }).click();
    const rows = page.locator('tbody tr');
    await expect(rows).toHaveCount(5);
    for (const badge of await page.locator('tbody app-stock-badge').allInnerTexts()) {
      expect(Number.parseInt(badge, 10)).toBeLessThan(10);
    }
  });
});
