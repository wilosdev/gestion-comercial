import { Sort } from '../models/sort.model';

/** Clic en una columna: si ya es la activa invierte el sentido; si no, empieza ascendente. */
export function toggleSort(current: Sort, key: string): Sort {
  return current.key === key
    ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' }
    : { key, dir: 'asc' };
}
