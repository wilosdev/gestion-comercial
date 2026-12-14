import { Routes } from '@angular/router';

/** Rutas del dominio sales: cada feature se carga de forma diferida. */
export const SALES_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'orders' },
  {
    path: 'orders',
    data: { preload: true }, // la pantalla más usada: se precarga
    loadChildren: () => import('./orders/routes/orders.routes').then((m) => m.ORDERS_ROUTES),
  },
  {
    path: 'customers',
    loadChildren: () =>
      import('./customers/routes/customers.routes').then((m) => m.CUSTOMERS_ROUTES),
  },
];
