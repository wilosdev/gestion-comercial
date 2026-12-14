import { confirmDialog, expect, goTo, test } from './fixtures';

test.describe('Clientes', () => {
  test('crear un cliente y encontrarlo en el listado', async ({ loggedIn: page }) => {
    await goTo(page, '/sales/customers');
    await page.getByRole('button', { name: 'Nuevo cliente' }).click();
    await expect(page).toHaveURL(/\/sales\/customers\/new$/);

    await page.getByRole('textbox', { name: 'RUC', exact: true }).fill('1702345678001');
    await page.getByRole('textbox', { name: 'Razón social o nombre' }).fill('Ferretería El Clavo');
    await page.getByRole('textbox', { name: 'Correo', exact: true }).fill('ventas@elclavo.ec');
    await page.getByRole('textbox', { name: 'Dirección' }).fill('Av. Mariscal Sucre S12-40, Quito');
    await page.getByRole('button', { name: 'Crear cliente' }).click();

    await expect(page).toHaveURL(/\/sales\/customers$/);
    await page.getByRole('searchbox', { name: 'Buscar por RUC, nombre o correo' }).fill('clavo');
    await expect(page.getByRole('row', { name: /Ferretería El Clavo/ })).toContainText(
      '1702345678001',
    );
  });

  test('avisa si el RUC no es válido o ya está registrado', async ({ loggedIn: page }) => {
    await goTo(page, '/sales/customers/new');
    const ruc = page.getByRole('textbox', { name: 'RUC', exact: true });

    await ruc.fill('2512345678001');
    await ruc.blur();
    await expect(page.locator('#ruc-error')).toHaveText(/RUC no válido/);

    await ruc.fill('0991234567001'); // Distribuidora del Pacífico
    await ruc.blur();
    await expect(page.locator('#ruc-error')).toHaveText('Ya existe un cliente con este RUC.');
  });

  test('no deja eliminar un cliente con pedidos', async ({ loggedIn: page }) => {
    await goTo(page, '/sales/customers');
    await page.getByRole('button', { name: 'Eliminar Comercial Andina S.A.' }).click();
    await confirmDialog(page, 'Sí, eliminar');

    await expect(page.locator('.swal2-popup')).toContainText('tiene');
    await expect(page.locator('.swal2-popup')).toContainText('pedido');
  });
});
