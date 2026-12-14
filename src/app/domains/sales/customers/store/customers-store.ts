import { inject } from '@angular/core';
import { signalStore, withMethods } from '@ngrx/signals';
import { Observable, map } from 'rxjs';

import { withPagedEntities } from '@core/store/features/with-paged-entities.feature';
import { CustomerInput } from '../models/customer-input.model';
import { Customer } from '../models/customer.model';
import { CustomerService } from '../services/customer.service';

/**
 * Estado del listado de clientes + CRUD con NgRx SignalStore.
 * Composición: la misma feature que ProductsStore, con CustomerService, en una línea.
 * Ámbito: RUTA (CUSTOMERS_ROUTES): lo comparten el listado y el formulario.
 */
export const CustomersStore = signalStore(
  withPagedEntities<Customer, CustomerInput>(CustomerService, {
    sort: { key: 'name', dir: 'asc' },
    pageSize: 5,
  }),
  withMethods((_store, api = inject(CustomerService)) => ({
    /** ¿Hay OTRO cliente con este RUC? `excludeId` = el cliente que se edita. */
    rucExists(ruc: string, excludeId?: string): Observable<boolean> {
      return api
        .list({ page: 1, pageSize: 20, sort: { key: 'ruc', dir: 'asc' }, q: ruc, filters: {} })
        .pipe(map((page) => page.items.some((c) => c.ruc === ruc && c.id !== excludeId)));
    },
  })),
);
