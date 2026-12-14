import { PageQuery } from '../models/page.query.model';

/**
 * Convierte la consulta en parámetros de URL:
 * ?page=1&pageSize=10&sort=name&dir=asc&q=…&category=…
 * La búsqueda y los filtros vacíos no se envían.
 */
export function toQueryParams(query: PageQuery): Record<string, string> {
  const params: Record<string, string> = {
    page: String(query.page),
    pageSize: String(query.pageSize),
    sort: query.sort.key,
    dir: query.sort.dir,
  };
  if (query.q.trim()) {
    params['q'] = query.q.trim();
  }
  for (const [key, value] of Object.entries(query.filters ?? {})) {
    if (value) {
      params[key] = value;
    }
  }
  return params;
}
