import { Page, expect, test as base } from '@playwright/test';

/**
 * Cada prueba abre una pestaña nueva, y la API simulada vive EN el navegador:
 * todas empiezan con los datos de fábrica (20 productos, 15 pedidos, 8 clientes)
 * y no se estorban entre sí, aunque corran en paralelo.
 *
 * Además, el modo demostración se fija sin fallos de red y sin latencia:
 * las pruebas deben ser deterministas (y rápidas).
 */
export const test = base.extend<{ loggedIn: Page }>({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      if (!localStorage.getItem('gc.mock-settings')) {
        localStorage.setItem('gc.mock-settings', JSON.stringify({ failRate: 0, latencyMs: 0 }));
      }
    });
    await use(page);
  },

  /** Página con sesión iniciada, en el Dashboard. */
  loggedIn: async ({ page }, use) => {
    await login(page);
    await use(page);
  },
});

export { expect };

export async function login(page: Page, email = 'ana.perez@correo.com'): Promise<void> {
  await page.goto('/auth/login');
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Contraseña').fill('123456');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

/**
 * Navega DENTRO de la app (sin recargar). Recargar la página cerraría la sesión,
 * porque en esta demo vive en memoria. Equivale a usar el menú lateral.
 */
export async function goTo(page: Page, path: string): Promise<void> {
  await page.evaluate((p) => {
    history.pushState(null, '', p);
    dispatchEvent(new PopStateEvent('popstate'));
  }, path);
  await expect(page).toHaveURL(new RegExp(path.replace(/[?]/g, '\\?') + '$'));
}

/** Confirma el diálogo de SweetAlert2 con el texto del botón indicado. */
export async function confirmDialog(page: Page, button: string): Promise<void> {
  await page.locator('.swal2-popup').getByRole('button', { name: button }).click();
}
