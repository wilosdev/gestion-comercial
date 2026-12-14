import { Routes } from '@angular/router';

/**
 * Rutas del dominio inventory:
 *   /inventory/stock       existencias y valor del inventario
 *   /inventory/movements   kardex (entradas, ajustes, ventas y anulaciones)
 */
export const INVENTORY_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'stock' },
  {
    path: 'stock',
    loadChildren: () => import('./stock/routes/stock.routes').then((m) => m.STOCK_ROUTES),
  },
  {
    path: 'movements',
    loadChildren: () =>
      import('./movements/routes/movements.routes').then((m) => m.MOVEMENTS_ROUTES),
  },
];
