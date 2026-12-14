import { Routes } from '@angular/router';

import { unsavedChangesGuard } from '@core/guards/unsaved-changes.guard';
import { MovementsStore } from '../store/movements-store';

/** Rutas de la feature movements (kardex). MovementsStore en la ruta PADRE. */
export const MOVEMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [MovementsStore],
    children: [
      {
        path: '',
        loadComponent: () => import('../components/containers/list/movement-list-container'),
        title: 'Movimientos',
      },
      {
        path: 'new',
        loadComponent: () => import('../components/containers/form/movement-form-container'),
        canDeactivate: [unsavedChangesGuard],
        title: 'Registrar movimiento',
      },
    ],
  },
];
