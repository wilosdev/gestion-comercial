import { FormControl, FormGroup } from '@angular/forms';

import { MOVEMENT_TYPES, stockAfter } from './movement-types';
import { notBelowZero } from './movement-validators';

describe('movement utils', () => {
  it('stockAfter applies the sign of each type', () => {
    expect(stockAfter(10, 'purchase', 5)).toBe(15);
    expect(stockAfter(10, 'adjust-out', 4)).toBe(6);
    expect(stockAfter(10, 'sale', 10)).toBe(0);
    expect(stockAfter(10, 'sale-cancel', 2)).toBe(12);
    expect(stockAfter(10, 'adjust-in', NaN)).toBe(10);
    expect(Object.keys(MOVEMENT_TYPES)).toHaveLength(6);
  });

  it('notBelowZero blocks an outbound movement larger than the stock', () => {
    const validate = notBelowZero((id) => (id === 'a' ? 3 : undefined));
    const group = (productId: string, type: string, quantity: number) =>
      new FormGroup({
        productId: new FormControl(productId),
        type: new FormControl(type),
        quantity: new FormControl(quantity),
      });
    expect(validate(group('a', 'adjust-out', 3))).toBeNull();
    expect(validate(group('a', 'adjust-out', 4))).toEqual({ belowZero: { available: 3 } });
    expect(validate(group('a', 'purchase', 400))).toBeNull();
    expect(validate(group('zzz', 'adjust-out', 400))).toBeNull();
  });
});
