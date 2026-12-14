import { Observable } from 'rxjs';

import { Page } from '../models/page.model';
import { PageQuery } from '../models/page.query.model';

/** Contrato que necesita withPagedEntities(). Cualquier API de recurso lo puede cumplir. */
export interface ApiService<T, TInput> {
  list(query: PageQuery): Observable<Page<T>>;
  getById(id: string): Observable<T>;
  create(input: TInput): Observable<T>;
  update(id: string, input: TInput): Observable<T>;
  delete(id: string): Observable<void>;
}
