import { Sort } from './sort.model';

/** Consulta paginada que se envía a la API. */
export interface PageQuery {
  /** Empieza en 1 */
  page: number;
  pageSize: number;
  sort: Sort;
  q: string;
  /** Filtros exactos del lado del servidor, p. ej. { category: 'Bebidas' } */
  filters: Record<string, string>;
}
