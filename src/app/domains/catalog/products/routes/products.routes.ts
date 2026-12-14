import { Routes } from '@angular/router';

import { unsavedChangesGuard } from '@core/guards/unsaved-changes.guard';
import { ProductsStore } from '../store/products-store';

/**
 * Rutas de la feature products.
 * El store se provee en la ruta PADRE (ámbito RUTA): lo comparten el listado, el detalle
 * y el formulario, así al volver se conserva la página, el orden y el filtro.
 *
 * ⚠ Orden: 'new' va ANTES que ':id'; si no, «Nuevo producto» se leería como un id.
 */
export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    providers: [ProductsStore],
    children: [
      {
        path: '',
        loadComponent: () => import('../components/containers/list/product-list-container'),
        data: { preload: true }, // el listado: se precarga (el formulario y el detalle no)
        title: 'Productos',
      },
      {
        path: 'new',
        loadComponent: () => import('../components/containers/form/product-form-container'),
        canDeactivate: [unsavedChangesGuard],
        title: 'Nuevo producto',
      },
      {
        path: ':id',
        loadComponent: () => import('../components/containers/detail/product-detail-container'),
        title: 'Detalle de producto',
      },
      {
        path: ':id/edit',
        loadComponent: () => import('../components/containers/form/product-form-container'),
        canDeactivate: [unsavedChangesGuard],
        title: 'Editar producto',
      },
    ],
  },
];
