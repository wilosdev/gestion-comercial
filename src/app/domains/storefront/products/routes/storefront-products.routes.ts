import { Routes } from '@angular/router';

/**
 * Rutas PÚBLICAS de la tienda. `indexable: true` → SeoTitleStrategy no les pone "noindex".
 * Su modo de render (SSR) se define en app.routes.server.ts.
 */
export const STOREFRONT_PRODUCT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('../components/containers/list/storefront-list-container'),
    title: 'Tienda',
    data: { indexable: true },
  },
  {
    path: ':slug',
    loadComponent: () => import('../components/containers/detail/storefront-detail-container'),
    title: 'Producto',
    data: { indexable: true },
  },
];
