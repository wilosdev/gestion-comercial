import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';

/**
 * RUC de Ecuador (13 dígitos):
 *  - dígitos 1-2: provincia 01 a 24, o 30 (ecuatorianos en el exterior)
 *  - dígito 3: 0-5 persona natural · 6 entidad pública · 9 sociedad privada
 *  - termina en 001 (establecimiento principal)
 * No calcula el dígito verificador: el SRI es la fuente final.
 */
export function isValidRuc(value: string): boolean {
  if (!/^\d{13}$/.test(value)) {
    return false;
  }
  const province = Number(value.slice(0, 2));
  const third = Number(value[2]);
  return (
    ((province >= 1 && province <= 24) || province === 30) &&
    (third <= 6 || third === 9) &&
    value.endsWith('001')
  );
}

/** Formato de RUC. Vacío lo deja pasar: de eso se encarga Validators.required. */
export const rucFormat: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  if (!value) {
    return null;
  }
  if (!/^\d+$/.test(value)) {
    return { rucDigits: true };
  }
  if (value.length !== 13) {
    return { rucLength: { actual: value.length } };
  }
  return isValidRuc(value) ? null : { rucFormat: true };
};

/** Función que responde si un RUC ya está en uso (la entrega el container). */
export type RucCheck = (ruc: string) => Observable<boolean>;

/**
 * Validador ASÍNCRONO: ¿el RUC ya está registrado?
 * Espera `debounceMs` sin cambios; si la consulta falla no bloquea (el servidor responde 409).
 */
export function rucAvailable(check: RucCheck, debounceMs = 400): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const ruc = String(control.value ?? '').trim();
    if (!isValidRuc(ruc)) {
      return of(null);
    }
    return timer(debounceMs).pipe(
      switchMap(() => check(ruc)),
      map((taken) => (taken ? { rucTaken: true } : null)),
      catchError(() => of(null)),
    );
  };
}
