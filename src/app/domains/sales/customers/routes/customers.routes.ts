import { Routes } from '@angular/router';

import { unsavedChangesGuard } from '@core/guards/unsaved-changes.guard';
import { CustomersStore } from '../store/customers-store';

/**
 * Rutas de la feature customers. El store vive en la ruta PADRE (ámbito RUTA):
 * al volver del formulario, el listado conserva página, orden y búsqueda.
 * ⚠ 'new' va ANTES que ':id/edit'.
 */
export const CUSTOMERS_ROUTES: Routes = [
  {
    path: '',
    providers: [CustomersStore],
    children: [
      {
        path: '',
        loadComponent: () => import('../components/containers/list/customer-list-container'),
        title: 'Clientes',
      },
      {
        path: 'new',
        loadComponent: () => import('../components/containers/form/customer-form-container'),
        canDeactivate: [unsavedChangesGuard],
        title: 'Nuevo cliente',
      },
      {
        path: ':id/edit',
        loadComponent: () => import('../components/containers/form/customer-form-container'),
        canDeactivate: [unsavedChangesGuard],
        title: 'Editar cliente',
      },
    ],
  },
];
