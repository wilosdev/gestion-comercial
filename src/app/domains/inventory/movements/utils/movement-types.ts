import { ManualMovementType } from '../models/movement-input.model';
import { MovementType } from '../models/movement.model';

interface MovementTypeInfo {
  label: string;
  /** +1 entra al inventario · -1 sale */
  sign: 1 | -1;
}

/** Etiqueta y sentido de cada tipo de movimiento. */
export const MOVEMENT_TYPES: Record<MovementType, MovementTypeInfo> = {
  initial: { label: 'Stock inicial', sign: 1 },
  purchase: { label: 'Compra', sign: 1 },
  'adjust-in': { label: 'Ajuste +', sign: 1 },
  'adjust-out': { label: 'Ajuste −', sign: -1 },
  sale: { label: 'Venta', sign: -1 },
  'sale-cancel': { label: 'Anulación', sign: 1 },
};

/** Opciones del formulario, con una ayuda para elegir bien. */
export const MANUAL_TYPES: { value: ManualMovementType; label: string; hint: string }[] = [
  { value: 'purchase', label: 'Entrada por compra', hint: 'Llegó mercadería del proveedor.' },
  { value: 'adjust-in', label: 'Ajuste positivo', hint: 'El conteo físico dio más unidades.' },
  { value: 'adjust-out', label: 'Ajuste negativo', hint: 'Merma, daño, vencimiento o faltante.' },
];

/** Stock resultante: función pura que el formulario usa para la vista previa. */
export function stockAfter(current: number, type: MovementType, quantity: number): number {
  return current + MOVEMENT_TYPES[type].sign * Math.max(0, Math.trunc(quantity || 0));
}
