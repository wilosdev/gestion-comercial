import { Page } from '../models/page.model';

/** Página vacía: estado inicial de un listado antes de la primera respuesta. */
export function emptyPage<T>(pageSize: number): Page<T> {
  return { items: [], total: 0, page: 1, pageSize };
}
