import { Routes } from '@angular/router';

/** Rutas del dominio catalog: cada feature se carga de forma diferida. */
export const CATALOG_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  {
    path: 'products',
    data: { preload: true },
    loadChildren: () => import('./products/routes/products.routes').then((m) => m.PRODUCTS_ROUTES),
  },
];
