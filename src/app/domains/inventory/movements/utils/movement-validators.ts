import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import { MovementType } from '../models/movement.model';
import { stockAfter } from './movement-types';

/** Devuelve el stock actual de un producto (undefined si aún no se conoce). */
export type StockLookup = (productId: string) => number | undefined;

/**
 * Validador de GRUPO { productId, type, quantity }:
 * un movimiento de salida no puede dejar el stock en negativo.
 */
export function notBelowZero(getStock: StockLookup): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const productId = group.get('productId')?.value as string;
    const type = group.get('type')?.value as MovementType;
    const quantity = Number(group.get('quantity')?.value);
    const current = productId ? getStock(productId) : undefined;
    if (current === undefined || !quantity || !type) {
      return null;
    }
    return stockAfter(current, type, quantity) < 0 ? { belowZero: { available: current } } : null;
  };
}
