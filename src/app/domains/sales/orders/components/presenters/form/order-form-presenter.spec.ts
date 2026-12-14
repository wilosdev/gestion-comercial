import { TestBed } from '@angular/core/testing';

import { OrderInput } from '../../../models/order-input.model';
import { OrderCustomer, OrderProduct } from '../../../models/order-product.model';
import { OrderFormPresenter } from './order-form-presenter';

const CUSTOMERS: OrderCustomer[] = [{ id: 'c1', name: 'Comercial Andina', ruc: '1790012345001' }];
const PRODUCTS: OrderProduct[] = [
  { id: 'p1', sku: 'CAF-001', name: 'Café', price: 6.5, stock: 5 },
  { id: 'p2', sku: 'AZU-100', name: 'Azúcar', price: 2.8, stock: 100 },
  { id: 'p3', sku: 'JAB-510', name: 'Jabón', price: 2.1, stock: 0 },
];

/** Presenter sin store ni HTTP: líneas dinámicas, totales y validaciones */
describe('OrderFormPresenter', () => {
  async function setup() {
    const fixture = TestBed.createComponent(OrderFormPresenter);
    fixture.componentRef.setInput('customers', CUSTOMERS);
    fixture.componentRef.setInput('products', PRODUCTS);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const saved: OrderInput[] = [];
    fixture.componentInstance.save.subscribe((v) => saved.push(v));

    const select = async (id: string, value: string) => {
      const s = el.querySelector<HTMLSelectElement>(`#${id}`)!;
      s.value = value;
      s.dispatchEvent(new Event('change'));
      s.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const type = async (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const click = async (selector: string) => {
      el.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    const text = (testId: string) =>
      el.querySelector(`[data-testid="${testId}"]`)!.textContent!.trim();
    const lineCount = () => el.querySelectorAll('.line').length;
    return { fixture, el, saved, select, type, click, text, lineCount };
  }

  it('starts with one empty line and does not emit when invalid', async () => {
    const { el, saved, click, lineCount } = await setup();
    expect(lineCount()).toBe(1);
    await click('button[type="submit"]');
    expect(saved).toEqual([]);
    expect(el.textContent).toContain('Elige un cliente.');
    expect(el.textContent).toContain('Elige un producto.');
  });

  it('adds and removes lines and recalculates totals in real time', async () => {
    const { select, type, click, text, lineCount } = await setup();
    await select('product-0', 'p1');
    await type('quantity-0', '2'); // 13.00
    expect(text('subtotal')).toBe('$13.00');

    await click('button:not([type="submit"])'); // + Agregar producto (primer botón)
    expect(lineCount()).toBe(2);
    await select('product-1', 'p2');
    await type('quantity-1', '10'); // 28.00

    expect(text('subtotal')).toBe('$41.00');
    expect(text('tax')).toBe('$6.15');
    expect(text('total')).toBe('$47.15');

    await click('[aria-label="Quitar línea 1"]');
    expect(lineCount()).toBe(1);
    expect(text('total')).toBe('$32.20');
  });

  it('shows the stock error per line and blocks the submit', async () => {
    const { el, saved, select, type, click } = await setup();
    await select('customer', 'c1');
    await select('product-0', 'p1');
    await type('quantity-0', '6');
    expect(el.textContent).toContain('Solo hay 5 en stock.');

    await click('button[type="submit"]');
    expect(saved).toEqual([]);
  });

  it('disables out-of-stock products and the ones already chosen in other lines', async () => {
    const { el, select, click } = await setup();
    await select('product-0', 'p1');
    await click('button:not([type="submit"])');
    const options = el.querySelectorAll<HTMLOptionElement>('#product-1 option');
    const disabled = (id: string) => [...options].find((o) => o.value === id)!.disabled;
    expect(disabled('p1')).toBe(true); // ya elegido en la línea 1
    expect(disabled('p2')).toBe(false);
    expect(disabled('p3')).toBe(true); // sin stock
  });

  it('requires at least one line', async () => {
    const { el, saved, select, click } = await setup();
    await select('customer', 'c1');
    await click('[aria-label="Quitar línea 1"]');
    await click('button[type="submit"]');
    expect(saved).toEqual([]);
    expect(el.textContent).toContain('Agrega al menos un producto al pedido.');
  });

  it('emits a clean OrderInput when valid', async () => {
    const { saved, select, type, click } = await setup();
    await select('customer', 'c1');
    await select('product-0', 'p2');
    await type('quantity-0', '3');
    await type('notes', '  entregar temprano  ');
    await click('button[type="submit"]');
    expect(saved).toEqual([
      { customerId: 'c1', lines: [{ productId: 'p2', quantity: 3 }], notes: 'entregar temprano' },
    ]);
  });
});
