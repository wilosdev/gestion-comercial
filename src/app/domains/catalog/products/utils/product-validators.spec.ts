import { FormControl } from '@angular/forms';
import { Observable, firstValueFrom, of, throwError } from 'rxjs';

import { integer, maxDecimals, skuAvailable, skuFormat } from './product-validators';

describe('product validators', () => {
  const ctrl = (value: unknown) => new FormControl(value);

  it('skuFormat: 2-4 letters, dash, 3 digits (case insensitive); empty is left to required', () => {
    expect(skuFormat(ctrl('CAF-001'))).toBeNull();
    expect(skuFormat(ctrl('abcd-123'))).toBeNull();
    expect(skuFormat(ctrl(''))).toBeNull();
    expect(skuFormat(ctrl('CAF001'))).toEqual({ skuFormat: true });
    expect(skuFormat(ctrl('C-001'))).toEqual({ skuFormat: true });
    expect(skuFormat(ctrl('CAF-01'))).toEqual({ skuFormat: true });
  });

  it('integer: whole numbers only', () => {
    expect(integer(ctrl(12))).toBeNull();
    expect(integer(ctrl(null))).toBeNull();
    expect(integer(ctrl(1.5))).toEqual({ integer: true });
  });

  it('maxDecimals(2): prices with cents', () => {
    expect(maxDecimals(2)(ctrl(6.5))).toBeNull();
    expect(maxDecimals(2)(ctrl(6.25))).toBeNull();
    expect(maxDecimals(2)(ctrl(6.255))).toEqual({ maxDecimals: { digits: 2 } });
  });

  describe('skuAvailable (async)', () => {
    const run = (check: (sku: string) => Observable<boolean>, value: string) =>
      firstValueFrom(skuAvailable(check, 1)(ctrl(value)) as Observable<unknown>);

    it('returns skuTaken when the server says the SKU exists', async () => {
      await expect(run(() => of(true), 'CAF-001')).resolves.toEqual({ skuTaken: true });
    });

    it('returns null when the SKU is free', async () => {
      await expect(run(() => of(false), 'NEW-001')).resolves.toBeNull();
    });

    it('does not ask the server for an empty or malformed SKU', async () => {
      const check = vi.fn(() => of(true));
      await expect(run(check, 'mal')).resolves.toBeNull();
      expect(check).not.toHaveBeenCalled();
    });

    it('does not block the form if the check fails (the server validates again on save)', async () => {
      await expect(run(() => throwError(() => new Error('503')), 'CAF-001')).resolves.toBeNull();
    });
  });
});
