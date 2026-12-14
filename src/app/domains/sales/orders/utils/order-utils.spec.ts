import { FormArray, FormControl, FormGroup } from '@angular/forms';

import { OrderProduct } from '../models/order-product.model';
import { IVA_RATE, calculateTotals, round2 } from './order-calc';
import { minLines, stockAvailable, uniqueProducts } from './order-validators';

const products = new Map<string, OrderProduct>([
  ['a', { id: 'a', sku: 'AAA-001', name: 'A', price: 1.1, stock: 10 }],
  ['b', { id: 'b', sku: 'BBB-001', name: 'B', price: 2.35, stock: 0 }],
]);

const line = (productId: string, quantity: number | null) =>
  new FormGroup({ productId: new FormControl(productId), quantity: new FormControl(quantity) });

describe('calculateTotals', () => {
  it('computes line totals, subtotal, 15 % IVA and total rounded to cents', () => {
    const t = calculateTotals(
      [
        { productId: 'a', quantity: 3 },
        { productId: 'b', quantity: 2 },
      ],
      products,
    );
    expect(IVA_RATE).toBe(0.15);
    expect(t.lines.map((l) => l.lineTotal)).toEqual([3.3, 4.7]);
    expect(t.subtotal).toBe(8);
    expect(t.tax).toBe(1.2);
    expect(t.total).toBe(9.2);
    expect(t.itemsCount).toBe(5);
  });

  it('ignores incomplete lines (no product or empty quantity)', () => {
    const t = calculateTotals(
      [
        { productId: '', quantity: 5 },
        { productId: 'a', quantity: null },
      ],
      products,
    );
    expect(t).toMatchObject({ itemsCount: 0, subtotal: 0, tax: 0, total: 0 });
  });

  it('round2 avoids floating point noise', () => {
    expect(round2(0.1 + 0.2)).toBe(0.3);
    expect(round2(2.35 * 3)).toBe(7.05); // 7.050000000000001 sin redondeo
  });
});

describe('order validators', () => {
  const getStock = (id: string) => products.get(id)?.stock;

  it('stockAvailable flags a quantity above the stock of the chosen product', () => {
    const validate = stockAvailable(getStock);
    expect(validate(line('a', 10))).toBeNull();
    expect(validate(line('a', 11))).toEqual({ stock: { available: 10 } });
    expect(validate(line('b', 1))).toEqual({ stock: { available: 0 } });
    expect(validate(line('', 99))).toBeNull(); // aún sin producto: lo cubre required
    expect(validate(line('zzz', 99))).toBeNull(); // stock desconocido: no bloquea
  });

  it('minLines requires at least one line', () => {
    expect(minLines(1)(new FormArray<FormGroup>([]))).toEqual({ minLines: { min: 1 } });
    expect(minLines(1)(new FormArray([line('a', 1)]))).toBeNull();
  });

  it('uniqueProducts reports products repeated in several lines', () => {
    expect(uniqueProducts(new FormArray([line('a', 1), line('b', 1)]))).toBeNull();
    expect(uniqueProducts(new FormArray([line('a', 1), line('', 1), line('', 1)]))).toBeNull();
    expect(uniqueProducts(new FormArray([line('a', 1), line('b', 1), line('a', 2)]))).toEqual({
      duplicatedProducts: ['a'],
    });
  });
});
