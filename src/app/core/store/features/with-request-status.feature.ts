import { computed } from '@angular/core';
import { signalStoreFeature, withComputed, withState } from '@ngrx/signals';

/** Estado de las peticiones: lo comparten todos los stores de listado + CRUD. */
export interface RequestStatusState {
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialRequestStatus: RequestStatusState = { loading: false, saving: false, error: null };

/** Feature reutilizable: agrega loading, saving, error y busy a cualquier store. */
export function withRequestStatus() {
  return signalStoreFeature(
    withState(initialRequestStatus),
    withComputed(({ loading, saving }) => ({
      busy: computed(() => loading() || saving()),
    })),
  );
}

// Updaters con nombre: funciones puras que devuelven un trozo del estado para patchState().
export const setLoading = (): Partial<RequestStatusState> => ({ loading: true, error: null });
export const setLoaded = (): Partial<RequestStatusState> => ({ loading: false });
export const setError = (error: string): Partial<RequestStatusState> => ({ loading: false, error });
export const setSaving = (saving: boolean): Partial<RequestStatusState> => ({ saving });
