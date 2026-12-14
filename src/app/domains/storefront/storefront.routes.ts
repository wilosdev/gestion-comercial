import { Routes } from '@angular/router';

import { provideProductImageLoader } from './products/utils/product-image.loader';

/** Dominio storefront: la cara PÚBLICA del negocio (sin login, renderizada en el servidor). */
export const STOREFRONT_ROUTES: Routes = [
  {
    path: '',
    // Las fotos de la tienda se resuelven con este loader (solo en estas rutas)
    providers: [provideProductImageLoader()],
    loadChildren: () =>
      import('./products/routes/storefront-products.routes').then(
        (m) => m.STOREFRONT_PRODUCT_ROUTES,
      ),
  },
];
