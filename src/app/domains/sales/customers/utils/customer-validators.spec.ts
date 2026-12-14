import { FormControl } from '@angular/forms';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';

import { isValidRuc, rucAvailable, rucFormat } from './customer-validators';

describe('customer validators', () => {
  it('isValidRuc checks length, province, third digit and 001 suffix', () => {
    expect(isValidRuc('1790012345001')).toBe(true); // Pichincha, sociedad
    expect(isValidRuc('3012345678001')).toBe(true); // exterior
    expect(isValidRuc('2512345678001')).toBe(false); // provincia 25 no existe
    expect(isValidRuc('1772345678001')).toBe(false); // tercer dígito 7
    expect(isValidRuc('1790012345002')).toBe(false); // no termina en 001
    expect(isValidRuc('179001234500')).toBe(false); // 12 dígitos
  });

  it('rucFormat gives a specific error for each problem', () => {
    const v = (value: string) => rucFormat(new FormControl(value));
    expect(v('')).toBeNull();
    expect(v('17900A2345001')).toEqual({ rucDigits: true });
    expect(v('17900123')).toEqual({ rucLength: { actual: 8 } });
    expect(v('2512345678001')).toEqual({ rucFormat: true });
    expect(v('0991234567001')).toBeNull();
  });

  it('rucAvailable asks the check only for well-formed RUCs and never blocks on errors', async () => {
    const run = (value: string, check: (ruc: string) => Observable<boolean>) =>
      firstValueFrom(rucAvailable(check, 0)(new FormControl(value)) as Observable<unknown>);
    const check = vi.fn(() => of(true));

    expect(await run('123', check)).toBeNull();
    expect(check).not.toHaveBeenCalled();
    expect(await run('1790012345001', check)).toEqual({ rucTaken: true });
    expect(await run('1790012345001', () => throwError(() => new Error('red')))).toBeNull();
  });
});
