import { Routes } from '@angular/router';

import { unsavedChangesGuard } from '@core/guards/unsaved-changes.guard';
import { OrdersStore } from '../store/orders-store';

/**
 * Rutas de la feature orders. OrdersStore en la ruta PADRE (ámbito RUTA).
 * ⚠ 'new' va ANTES que ':id'.
 */
export const ORDERS_ROUTES: Routes = [
  {
    path: '',
    providers: [OrdersStore],
    children: [
      {
        path: '',
        loadComponent: () => import('../components/containers/list/order-list-container'),
        data: { preload: true },
        title: 'Pedidos',
      },
      {
        path: 'new',
        loadComponent: () => import('../components/containers/form/order-form-container'),
        canDeactivate: [unsavedChangesGuard],
        title: 'Nuevo pedido',
      },
      {
        path: ':id',
        loadComponent: () => import('../components/containers/detail/order-detail-container'),
        title: 'Pedido',
      },
    ],
  },
];
