import { signalStore } from '@ngrx/signals';

import { withPagedEntities } from '@core/store/features/with-paged-entities.feature';
import { StockItem } from '../models/stock-item.model';
import { StockService } from '../services/stock.service';

/**
 * Existencias paginadas. Orden inicial: menos stock primero (lo urgente arriba).
 * Filtro de nivel con setFilter('stock', 'out' | 'low' | 'ok'). Ámbito: RUTA.
 */
export const StockStore = signalStore(
  withPagedEntities<StockItem, never>(StockService, {
    sort: { key: 'stock', dir: 'asc' },
    pageSize: 10,
  }),
);
