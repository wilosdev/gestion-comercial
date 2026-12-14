import { signalStore } from '@ngrx/signals';

import { withPagedEntities } from '@core/store/features/with-paged-entities.feature';
import { MovementInput } from '../models/movement-input.model';
import { Movement } from '../models/movement.model';
import { MovementService } from '../services/movement.service';

/**
 * Kardex paginado: lo más reciente primero.
 * Filtros: setFilter('type', …) y setFilter('productId', …). Ámbito: RUTA.
 */
export const MovementsStore = signalStore(
  withPagedEntities<Movement, MovementInput>(MovementService, {
    sort: { key: 'date', dir: 'desc' },
    pageSize: 10,
  }),
);
