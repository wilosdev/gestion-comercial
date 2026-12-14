import { HttpParams } from '@angular/common/http';

import { PageDto } from '../models/page.dto';

/** Quita tildes y pasa a minúsculas: "Lácteos" → "lacteos" */
const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/**
 * Aplica búsqueda, ordenamiento y paginación del lado del "servidor".
 * Parámetros: q, sort, dir (asc | desc), page (desde 1), pageSize.
 */
export function queryRows<T extends object>(
  rows: readonly T[],
  params: HttpParams,
  searchFields: readonly (keyof T)[],
): PageDto<T> {
  const q = normalize(params.get('q') ?? '');
  const sort = params.get('sort') as keyof T | null;
  const dir = params.get('dir') === 'desc' ? -1 : 1;
  const page = Math.max(1, Number(params.get('page') ?? 1));
  const pageSize = Math.min(1000, Math.max(1, Number(params.get('pageSize') ?? 10)));

  let result = q
    ? rows.filter((r) => searchFields.some((f) => normalize(String(r[f])).includes(q)))
    : [...rows];

  if (sort) {
    result = [...result].sort((a, b) => {
      const va = a[sort];
      const vb = b[sort];
      const cmp =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb), 'es', { sensitivity: 'base', numeric: true });
      return cmp * dir;
    });
  }

  const start = (page - 1) * pageSize;
  return { items: result.slice(start, start + pageSize), total: result.length, page, pageSize };
}
