import { SortDir } from './sortdir.model';

/** Columna por la que se ordena y en qué sentido. */
export interface Sort {
  key: string;
  dir: SortDir;
}
