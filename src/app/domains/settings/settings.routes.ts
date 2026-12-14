import { Routes } from '@angular/router';

/** Dominio settings: preferencias y modo demostración. */
export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./preferences/components/containers/settings/settings-container'),
    title: 'Configuración',
  },
];
