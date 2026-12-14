import { Routes } from '@angular/router';

/** Dominio dashboard: resumen del negocio con datos reales (pedidos e inventario). */
export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./overview/components/containers/overview/dashboard-container'),
    title: 'Dashboard',
  },
];
