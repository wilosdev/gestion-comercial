import { Routes } from '@angular/router';

import { authGuard } from '@core/auth/auth.guard';

// Cada dominio expone su archivo *.routes.ts y se carga de forma diferida (lazy).
export const routes: Routes = [
  // Tienda PÚBLICA, con su propio layout y renderizada en el servidor (SSR).
  // Va ANTES que '': si no, el canMatch del panel redirigiría al login.
  {
    path: 'tienda',
    loadComponent: () =>
      import('@core/layout/public-shell/public-shell').then((m) => m.PublicShell),
    loadChildren: () =>
      import('@domains/storefront/storefront.routes').then((m) => m.STOREFRONT_ROUTES),
  },

  // Rutas públicas, sin layout
  {
    path: 'auth',
    loadChildren: () => import('@domains/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },

  // Rutas protegidas, dentro del layout (sidebar + navbar)
  {
    path: '',
    // Lazy también el layout: el login no descarga sidebar, navbar ni paleta.
    // canMatch corre ANTES de descargarlo: un usuario sin sesión nunca lo pide.
    loadComponent: () => import('@core/layout/shell/shell').then((m) => m.Shell),
    canMatch: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('@domains/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
      },
      {
        path: 'sales',
        data: { preload: true },
        loadChildren: () => import('@domains/sales/sales.routes').then((m) => m.SALES_ROUTES),
      },
      {
        path: 'inventory',
        loadChildren: () =>
          import('@domains/inventory/inventory.routes').then((m) => m.INVENTORY_ROUTES),
      },
      {
        path: 'catalog',
        data: { preload: true },
        loadChildren: () => import('@domains/catalog/catalog.routes').then((m) => m.CATALOG_ROUTES),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('@domains/settings/settings.routes').then((m) => m.SETTINGS_ROUTES),
      },
      {
        path: 'profile',
        loadChildren: () => import('@domains/auth/auth.routes').then((m) => m.PROFILE_ROUTES),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
