import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { signalStore } from '@ngrx/signals';
import { Observable, of, throwError } from 'rxjs';

import { Page } from '../../api/models/page.model';
import { PageQuery } from '../../api/models/page.query.model';
import { ApiService } from '../../api/service/api.service';
import { withPagedEntities } from './with-paged-entities.feature';

interface Item {
  id: string;
  name: string;
}
type ItemInput = Omit<Item, 'id'>;

/** API falsa en memoria: 7 ítems, filtrados y paginados según la consulta (respuestas síncronas) */
@Injectable()
class FakeApi implements ApiService<Item, ItemInput> {
  data: Item[] = Array.from({ length: 7 }, (_, i) => ({
    id: String(i + 1),
    name: `Item ${i + 1}`,
  }));
  queries: PageQuery[] = [];
  fail = false;
  failDelete = false;
  /** Si está definido, el DELETE espera a que se llame a respondDelete() */
  pendingDelete?: () => void;
  slowDelete = false;

  list(query: PageQuery): Observable<Page<Item>> {
    this.queries.push(query);
    if (this.fail) {
      return throwError(() => ({ error: { message: 'Servidor caído' } }));
    }
    const filtered = this.data
      .filter((d) => d.name.toLowerCase().includes(query.q.toLowerCase()))
      .filter(
        (d) =>
          !query.filters['parity'] ||
          (Number(d.id) % 2 === 0 ? 'even' : 'odd') === query.filters['parity'],
      );
    const start = (query.page - 1) * query.pageSize;
    return of({
      items: filtered.slice(start, start + query.pageSize),
      total: filtered.length,
      page: query.page,
      pageSize: query.pageSize,
    });
  }
  getById(id: string): Observable<Item> {
    return of(this.data.find((d) => d.id === id) as Item);
  }
  create(input: ItemInput): Observable<Item> {
    const item = { id: String(this.data.length + 1), ...input };
    this.data.push(item);
    return of(item);
  }
  update(id: string, input: ItemInput): Observable<Item> {
    return of({ id, ...input });
  }
  delete(id: string): Observable<void> {
    const run = () =>
      this.failDelete
        ? throwError(() => ({ status: 409, error: { message: 'Stock comprometido' } }))
        : ((this.data = this.data.filter((d) => d.id !== id)), of(undefined));
    if (!this.slowDelete) {
      return run();
    }
    return new Observable<void>((sub) => {
      this.pendingDelete = () => run().subscribe(sub);
    });
  }
}

const TestStore = signalStore(
  withPagedEntities<Item, ItemInput>(FakeApi, { sort: { key: 'name', dir: 'asc' }, pageSize: 3 }),
);

describe('withPagedEntities (SignalStore)', () => {
  let store: InstanceType<typeof TestStore>;
  let api: FakeApi;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [FakeApi, TestStore] });
    api = TestBed.inject(FakeApi);
    store = TestBed.inject(TestStore);
    TestBed.tick(); // onInit → load(store.query)
  });

  /** Cambiar la query dispara el efecto de rxMethod: tick() lo ejecuta */
  const tick = () => TestBed.tick();

  it('loads the first page on init (withHooks onInit)', () => {
    expect(store.entities().map((i) => i.id)).toEqual(['1', '2', '3']);
    expect(store.ids()).toEqual(['1', '2', '3']);
    expect(store.entityMap()['2'].name).toBe('Item 2');
    expect(store.total()).toBe(7);
    expect(store.pageCount()).toBe(3);
    expect(store.loading()).toBe(false);
    expect(store.busy()).toBe(false);
  });

  it('reloads by itself when the query changes (rxMethod watches the signal)', () => {
    store.setPage(3);
    tick();
    expect(store.entities().map((i) => i.id)).toEqual(['7']);

    store.setPage(99); // se limita a la última página
    tick();
    expect(store.query().page).toBe(3);
  });

  it('search, sort and filter go back to page 1', () => {
    store.setPage(2);
    tick();
    store.search('item 1');
    tick();
    expect(store.query()).toMatchObject({ page: 1, q: 'item 1' });
    expect(store.total()).toBe(1);

    store.sortBy('name');
    tick();
    expect(api.queries.at(-1)?.sort).toEqual({ key: 'name', dir: 'desc' });

    store.search('');
    store.setFilter('parity', 'even');
    tick();
    expect(store.query()).toMatchObject({ page: 1, filters: { parity: 'even' } });
    expect(store.total()).toBe(3);

    store.setFilter('parity', '');
    tick();
    expect(store.query().filters).toEqual({});
  });

  it('the state is immutable: patchState always creates a new query object', () => {
    const before = store.query();
    store.setPageSize(5);
    expect(store.query()).not.toBe(before);
    expect(before.pageSize).toBe(3);
  });

  it('exposes a readable error and keeps load alive after a failure', () => {
    api.fail = true;
    store.reload();
    expect(store.error()).toBe('Servidor caído');
    expect(store.loading()).toBe(false);

    api.fail = false;
    store.setPage(2);
    tick();
    expect(store.error()).toBeNull();
    expect(store.entities().map((i) => i.id)).toEqual(['4', '5', '6']);
  });

  it('optimistic remove: the row disappears at once and comes back if the server rejects', () => {
    api.failDelete = true;
    api.slowDelete = true;
    const errors: unknown[] = [];

    store.remove('1').subscribe({ error: (e) => errors.push(e) });
    expect(store.ids()).toEqual(['2', '3']); // quitada al instante (removeEntity)
    expect(store.total()).toBe(6);
    expect(store.saving()).toBe(true);
    expect(store.busy()).toBe(true);

    api.pendingDelete?.(); // el servidor responde 409
    expect(store.ids()).toEqual(['1', '2', '3']); // reversión (setAllEntities)
    expect(store.total()).toBe(7);
    expect(store.saving()).toBe(false);
    expect(errors).toHaveLength(1);
  });

  it('remove confirms with the server and goes back one page when the page becomes empty', () => {
    store.setPage(3);
    tick();
    store.remove('7').subscribe();
    tick();
    expect(store.query().page).toBe(2);
    expect(store.total()).toBe(6);
  });

  it('create reloads the current page', () => {
    store.create({ name: 'Item 0' }).subscribe();
    expect(store.total()).toBe(8);
    expect(store.saving()).toBe(false);
  });
});
