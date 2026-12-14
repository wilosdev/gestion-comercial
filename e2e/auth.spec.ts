import { expect, login, test } from './fixtures';

test.describe('Acceso al panel', () => {
  test('sin sesión, el panel redirige al login', async ({ page }) => {
    await page.goto('/sales/orders');
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.getByRole('heading', { name: 'Gestión Comercial' })).toBeVisible();
  });

  test('valida el formulario de login', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByLabel('Correo electrónico').fill('no-es-correo');
    await page.getByLabel('Contraseña').fill('123');
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await expect(page.locator('#email-error')).toBeVisible();
    await expect(page.locator('#password-error')).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('con sesión llega al Dashboard con datos reales', async ({ page }) => {
    await login(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Usuario Demo');
    await expect(page.locator('app-stat-card')).toHaveCount(4);
    await expect(page.locator('app-stat-card').first()).toContainText('Ventas (30 días)');
    await expect(page.locator('app-recent-orders a')).toHaveCount(5);
  });
});
