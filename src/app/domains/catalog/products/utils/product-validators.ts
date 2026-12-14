import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';

/** SKU: 2 a 4 letras, guion y 3 dígitos. Ej.: CAF-001, ARR-200 */
export const SKU_PATTERN = /^[A-Z]{2,4}-\d{3}$/i;

/** Formato de SKU. Vacío lo deja pasar: de eso se encarga Validators.required. */
export const skuFormat: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  return !value || SKU_PATTERN.test(value) ? null : { skuFormat: true };
};

/** Solo números enteros (p. ej. unidades en stock). */
export const integer: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;
  return value === null || value === '' || Number.isInteger(Number(value))
    ? null
    : { integer: true };
};

/** Máximo `digits` decimales (p. ej. precios con centavos). */
export function maxDecimals(digits: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === '') {
      return null;
    }
    const decimals = String(value).split('.')[1] ?? '';
    return decimals.length <= digits ? null : { maxDecimals: { digits } };
  };
}

/** Función que responde si un SKU ya está en uso (la entrega el container). */
export type SkuCheck = (sku: string) => Observable<boolean>;

/**
 * Validador ASÍNCRONO: consulta si el SKU ya existe mientras el usuario escribe.
 *  - Espera `debounceMs` sin cambios antes de preguntar (Angular cancela la consulta
 *    anterior en cada tecla, así que solo se hace una petición al dejar de escribir).
 *  - Si la consulta falla (red, 503…) no bloquea el formulario: el servidor
 *    volverá a validar al guardar y responderá 409 si hace falta.
 */
export function skuAvailable(check: SkuCheck, debounceMs = 400): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const sku = String(control.value ?? '').trim();
    if (!sku || !SKU_PATTERN.test(sku)) {
      return of(null);
    }
    return timer(debounceMs).pipe(
      switchMap(() => check(sku)),
      map((taken) => (taken ? { skuTaken: true } : null)),
      catchError(() => of(null)),
    );
  };
}
