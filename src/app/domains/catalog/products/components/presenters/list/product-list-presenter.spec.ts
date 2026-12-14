import { TestBed } from '@angular/core/testing';

import { Product } from '../../../models/product.model';
import { ProductCardPresenter } from '../card/product-card-presenter';
import { ProductListPresenter } from './product-list-presenter';

const PRODUCTS: Product[] = [
  {
    id: '1',
    state: 'active',
    sku: 'A-1',
    name: 'Café',
    category: 'Bebidas',
    price: 6.5,
    stock: 42,
  },
  {
    id: '2',
    state: 'active',
    sku: 'B-2',
    name: 'Arroz',
    category: 'Abarrotes',
    price: 5.75,
    stock: 5,
  },
];

/** Los presenters se prueban sin store ni HTTP: solo inputs y outputs */
describe('ProductListPresenter (tabla)', () => {
  async function setup() {
    const fixture = TestBed.createComponent(ProductListPresenter);
    fixture.componentRef.setInput('items', PRODUCTS);
    fixture.componentRef.setInput('sort', { key: 'name', dir: 'asc' });
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('renders one row per product', async () => {
    const { el } = await setup();
    const rows = el.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Café');
    expect(rows[0].textContent).toContain('$6.50');
  });

  it('emits remove, edit and sortChange (the container decides what to do)', async () => {
    const { fixture, el } = await setup();
    const removed: string[] = [];
    const edited: string[] = [];
    const sorted: string[] = [];
    fixture.componentInstance.remove.subscribe((p) => removed.push(p.name));
    fixture.componentInstance.edit.subscribe((p) => edited.push(p.name));
    fixture.componentInstance.sortChange.subscribe((k) => sorted.push(k));

    el.querySelector<HTMLButtonElement>('[aria-label="Eliminar Arroz"]')?.click();
    el.querySelector<HTMLButtonElement>('[aria-label="Editar Café"]')?.click();
    el.querySelector<HTMLButtonElement>('[aria-label="Ordenar por Precio"]')?.click();

    expect(removed).toEqual(['Arroz']);
    expect(edited).toEqual(['Café']);
    expect(sorted).toEqual(['price']);
  });
});

describe('ProductCardPresenter (tarjetas)', () => {
  it('renders one card per product and forwards remove', async () => {
    const fixture = TestBed.createComponent(ProductCardPresenter);
    fixture.componentRef.setInput('items', PRODUCTS);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('app-product-card').length).toBe(2);

    const removed: string[] = [];
    fixture.componentInstance.remove.subscribe((p) => removed.push(p.name));
    el.querySelector<HTMLButtonElement>('[aria-label="Eliminar Café"]')?.click();
    expect(removed).toEqual(['Café']);
  });
});
