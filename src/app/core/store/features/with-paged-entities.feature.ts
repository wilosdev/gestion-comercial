import { ProviderToken, computed, inject } from '@angular/core';
import {
  patchState,
  signalStoreFeature,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { removeEntity, setAllEntities, withEntities } from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import {
  EMPTY,
  Observable,
  catchError,
  defer,
  finalize,
  pipe,
  switchMap,
  tap,
  throwError,
} from 'rxjs';

import { errorMessage, toggleSort, totalPages } from '../../api/functions';
import { PageQuery } from '../../api/models/page.query.model';
import { Sort } from '../../api/models/sort.model';
import { ApiService } from '../../api/service/api.service';
import {
  setError,
  setLoaded,
  setLoading,
  setSaving,
  withRequestStatus,
} from './with-request-status.feature';

/** Lo que el servidor decide: la consulta enviada y el total de registros. */
export interface PagedState {
  query: PageQuery;
  total: number;
}

/**
 * Feature reutilizable para listados paginados + CRUD sobre cualquier ApiService.
 * Reemplaza a la clase abstracta GenericStore: composición en vez de herencia.
 *
 *  - withEntities<T>()       → entities(), ids(), entityMap()
 *  - withRequestStatus()     → loading(), saving(), error(), busy()
 *  - withState<PagedState>() → query(), total()
 *  - withComputed()          → pageCount()
 *  - withMethods()           → load · reload · setPage · setPageSize · sortBy · search · setFilter · CRUD
 *  - withHooks({ onInit })   → carga al crear el store y recarga sola cuando cambia query
 *
 * Uso (una línea por store):
 *   export const ProductsStore = signalStore(
 *     withPagedEntities<Product, ProductInput>(ProductService, { sort: { key: 'name', dir: 'asc' } }),
 *   );
 */
export function withPagedEntities<T extends { id: string }, TInput>(
  apiToken: ProviderToken<ApiService<T, TInput>>,
  initial: { sort: Sort; pageSize?: number },
) {
  const pageSize = initial.pageSize ?? 10;

  return signalStoreFeature(
    withEntities<T>(),
    withRequestStatus(),
    withState<PagedState>({
      query: { page: 1, pageSize, sort: initial.sort, q: '', filters: {} },
      total: 0,
    }),
    withComputed(({ total, query }) => ({
      pageCount: computed(() => totalPages(total(), query().pageSize)),
    })),
    withMethods((store, api = inject(apiToken)) => {
      /**
       * Pide una página. Dos formas de llamarlo:
       *  - con un signal  → load(store.query):  se suscribe y recarga cada vez que cambia
       *  - con un valor   → load(store.query()): pide una vez (es reload())
       * switchMap cancela la anterior. Adiós requestId: loading solo se apaga en next o
       * error, y una petición cancelada por switchMap no toca el estado.
       */
      const load = rxMethod<PageQuery>(
        pipe(
          tap(() => patchState(store, setLoading())),
          switchMap((query) =>
            // defer: un error síncrono de list() también llega a catchError.
            defer(() => api.list(query)).pipe(
              tap({
                next: (page) =>
                  patchState(store, setAllEntities(page.items), { total: page.total }, setLoaded()),
                error: (err: unknown) =>
                  patchState(store, setError(errorMessage(err, 'No se pudo cargar la lista.'))),
              }),
              // El error ya está en el estado: EMPTY mantiene vivo el flujo de load.
              catchError(() => EMPTY),
            ),
          ),
        ),
      );

      const reload = () => load(store.query());

      /** Inmutable: copia la consulta con los cambios. onInit vigila query y recarga solo. */
      const patchQuery = (patch: Partial<PageQuery>) =>
        patchState(store, (state) => ({ query: { ...state.query, ...patch } }));

      /** Ejecuta la escritura, marca saving y recarga la página actual al terminar bien. */
      const save = <R>(request: Observable<R>): Observable<R> =>
        defer(() => {
          patchState(store, setSaving(true));
          return request.pipe(
            tap(() => reload()),
            finalize(() => patchState(store, setSaving(false))),
          );
        });

      return {
        load,
        reload,
        setPage: (page: number) =>
          patchQuery({ page: Math.min(Math.max(1, page), store.pageCount()) }),
        setPageSize: (size: number) => patchQuery({ pageSize: size, page: 1 }),
        sortBy: (key: string) => patchQuery({ sort: toggleSort(store.query().sort, key), page: 1 }),
        search(q: string): void {
          if (typeof q !== 'string' || q === store.query().q) {
            return;
          }
          patchQuery({ q, page: 1 });
        },
        /** Filtro por campo (p. ej. category). Valor vacío = quitar filtro. Vuelve a la página 1. */
        setFilter(key: string, value: string): void {
          const filters = { ...store.query().filters };
          if ((filters[key] ?? '') === value) {
            return;
          }
          if (value) {
            filters[key] = value;
          } else {
            delete filters[key];
          }
          patchQuery({ filters, page: 1 });
        },

        // --- CRUD ---
        getById: (id: string): Observable<T> => api.getById(id),
        create: (input: TInput): Observable<T> => save(api.create(input)),
        update: (id: string, input: TInput): Observable<T> => save(api.update(id, input)),

        /**
         * Borrado OPTIMISTA con reversión:
         *  1. snapshot   2. quita la fila al instante (total - 1)   3. DELETE
         *  ✓ 204 → recarga para confirmar con el servidor
         *  ✗ error (p. ej. 409) → restaura el snapshot y el error sube al container
         */
        remove: (id: string): Observable<void> =>
          defer(() => {
            const snapshot = { entities: store.entities(), total: store.total() };
            patchState(store, removeEntity(id), { total: snapshot.total - 1 }, setSaving(true));

            return api.delete(id).pipe(
              tap(() => {
                // Último elemento de la página: retrocede una (el cambio de query recarga solo).
                if (snapshot.entities.length === 1 && store.query().page > 1) {
                  patchQuery({ page: store.query().page - 1 });
                } else {
                  reload();
                }
              }),
              catchError((err: unknown) => {
                patchState(store, setAllEntities(snapshot.entities), { total: snapshot.total });
                return throwError(() => err);
              }),
              finalize(() => patchState(store, setSaving(false))),
            );
          }),
      };
    }),
    withHooks({
      onInit(store) {
        // Se pasa el SIGNAL query, no su valor: rxMethod lo vigila y recarga en cada cambio.
        store.load(store.query);
      },
    }),
  );
}
