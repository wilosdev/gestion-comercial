import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Devuelve el stock disponible de un producto (undefined si aún no se conoce). */
export type StockLookup = (productId: string) => number | undefined;

/**
 * Validador de GRUPO para una línea { productId, quantity }:
 * la cantidad no puede superar el stock del producto elegido.
 * Es de grupo porque depende de DOS campos a la vez.
 */
export function stockAvailable(getStock: StockLookup): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const productId = group.get('productId')?.value as string;
    const quantity = Number(group.get('quantity')?.value);
    if (!productId || !quantity) {
      return null;
    }
    const available = getStock(productId);
    return available !== undefined && quantity > available ? { stock: { available } } : null;
  };
}

/** Validador del FormArray: el pedido necesita al menos `min` líneas. */
export function minLines(min = 1): ValidatorFn {
  return (array: AbstractControl): ValidationErrors | null =>
    (array as FormArray).length >= min ? null : { minLines: { min } };
}

/** Validador del FormArray: el mismo producto no puede repetirse en dos líneas. */
export const uniqueProducts: ValidatorFn = (array: AbstractControl): ValidationErrors | null => {
  const ids = (array as FormArray).controls
    .map((line) => line.get('productId')?.value as string)
    .filter(Boolean);
  const duplicated = ids.filter((id, i) => ids.indexOf(id) !== i);
  return duplicated.length ? { duplicatedProducts: [...new Set(duplicated)] } : null;
};
