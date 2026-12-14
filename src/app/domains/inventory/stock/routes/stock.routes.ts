import { Routes } from '@angular/router';

import { StockStore } from '../store/stock-store';

/** Rutas de la feature stock (existencias). StockStore en la ruta (ámbito RUTA). */
export const STOCK_ROUTES: Routes = [
  {
    path: '',
    providers: [StockStore],
    loadComponent: () => import('../components/containers/list/stock-list-container'),
    title: 'Existencias',
  },
];
