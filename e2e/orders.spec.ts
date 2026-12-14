import { confirmDialog, expect, goTo, test } from './fixtures';

test.describe('Pedidos', () => {
  test('registrar un pedido descuenta el stock y queda en el kardex', async ({
    loggedIn: page,
  }) => {
    await goTo(page, '/sales/orders');
    await page.getByRole('button', { name: 'Nuevo pedido' }).click();
    await expect(page).toHaveURL(/\/sales\/orders\/new$/);

    await page.getByRole('combobox', { name: 'Cliente' }).selectOption('c1'); // Comercial Andina S.A.
    await page.getByRole('combobox', { name: 'Producto' }).selectOption('p2'); // Café en grano 1 kg · $12.90 · 8 en stock
    await page.getByRole('spinbutton', { name: 'Cantidad' }).fill('3');

    // Totales en tiempo real: 3 × 12.90 = 38.70 · IVA 15 % = 5.81
    await expect(page.getByTestId('subtotal')).toHaveText('$38.70');
    await expect(page.getByTestId('tax')).toHaveText('$5.81');
    await expect(page.getByTestId('total')).toHaveText('$44.51');

    await page.getByRole('button', { name: 'Registrar pedido' }).click();

    // Comprobante
    await expect(page).toHaveURL(/\/sales\/orders\/o\d+$/);
    await expect(page.getByRole('heading', { name: 'Pedido PED-0016 registrado' })).toBeVisible(); // aviso
    await expect(page.getByRole('heading', { name: 'PED-0016', exact: true })).toBeVisible(); // comprobante
    await expect(page.getByText('Comercial Andina S.A.')).toBeVisible();

    // Existencias: 8 − 3 = 5
    await goTo(page, '/inventory/stock');
    await page.getByRole('searchbox', { name: 'Buscar por SKU, nombre o categoría' }).fill('grano');
    const row = page.getByRole('row', { name: /Café en grano 1 kg/ });
    await expect(row).toContainText('5 u.');

    // Kardex del producto: la venta con su referencia
    await row.getByRole('button', { name: /Ver kardex/ }).click();
    const sale = page.getByRole('row', { name: /PED-0016/ });
    await expect(sale).toContainText('Venta');
    await expect(sale).toContainText('−3');
  });

  test('no deja pedir más de lo que hay en stock', async ({ loggedIn: page }) => {
    await goTo(page, '/sales/orders/new');
    await page.getByRole('combobox', { name: 'Cliente' }).selectOption('c1');
    await page.getByRole('combobox', { name: 'Producto' }).selectOption('p2'); // 8 en stock
    await page.getByRole('spinbutton', { name: 'Cantidad' }).fill('9');
    await page.getByRole('button', { name: 'Registrar pedido' }).click();

    await expect(page.getByText('Solo hay 8 en stock.')).toBeVisible();
    await expect(page).toHaveURL(/\/sales\/orders\/new$/);
  });

  test('anular un pedido devuelve el stock', async ({ loggedIn: page }) => {
    // PED-0015 (Panadería La Espiga) incluye 6 × Yogur natural 1 L; hay 27
    await goTo(page, '/sales/orders');
    await page.getByRole('button', { name: 'Anular PED-0015' }).click();
    await confirmDialog(page, 'Sí, anular');

    await expect(page.getByRole('row', { name: /PED-0015/ })).toContainText('Anulado');

    await goTo(page, '/inventory/stock');
    await page.getByRole('searchbox', { name: 'Buscar por SKU, nombre o categoría' }).fill('yogur');
    await expect(page.getByRole('row', { name: /Yogur natural 1 L/ })).toContainText('33 u.');
  });
});
