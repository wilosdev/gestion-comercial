import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods } from '@ngrx/signals';
import { updateEntity } from '@ngrx/signals/entities';
import { Observable, defer, finalize, tap } from 'rxjs';

import { setSaving } from '@core/store/features/with-request-status.feature';
import { withPagedEntities } from '@core/store/features/with-paged-entities.feature';
import { OrderInput } from '../models/order-input.model';
import { Order } from '../models/order.model';
import { OrderService } from '../services/order.service';

/**
 * Estado del listado de pedidos con NgRx SignalStore (la misma feature que productos y clientes).
 * Ámbito: RUTA (ORDERS_ROUTES). Orden inicial: los más recientes primero.
 */
export const OrdersStore = signalStore(
  withPagedEntities<Order, OrderInput>(OrderService, {
    sort: { key: 'date', dir: 'desc' },
    pageSize: 5,
  }),
  withComputed(({ entities }) => ({
    /** Total vendido en la página visible (solo pedidos confirmados) */
    pageRevenue: computed(() =>
      entities()
        .filter((o) => o.state === 'confirmed')
        .reduce((sum, o) => sum + o.total, 0),
    ),
  })),
  withMethods((store, api = inject(OrderService)) => ({
    /**
     * ANULA un pedido (DELETE en el servidor, que repone el stock).
     * No es optimista como remove(): la fila se queda y cambia a "Anulado" solo si el servidor acepta.
     */
    cancel(id: string): Observable<void> {
      return defer(() => {
        patchState(store, setSaving(true));
        return api.delete(id).pipe(
          tap(() => {
            patchState(store, updateEntity({ id, changes: { state: 'cancelled' as const } }));
            store.reload(); // por si hay un filtro de estado activo
          }),
          finalize(() => patchState(store, setSaving(false))),
        );
      });
    },
  })),
);
