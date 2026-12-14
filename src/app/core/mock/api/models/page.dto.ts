/** Respuesta paginada que devuelve la API: { items, total, page, pageSize }. */
export interface PageDto<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
