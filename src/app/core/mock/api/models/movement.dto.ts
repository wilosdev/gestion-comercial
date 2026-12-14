/**
 * Tipos de movimiento de inventario (kardex):
 *   initial      stock inicial al crear el producto            (+)
 *   purchase     entrada por compra a proveedor                 (+)
 *   adjust-in    ajuste positivo (conteo físico, devolución)    (+)
 *   adjust-out   ajuste negativo (merma, daño, vencimiento)     (−)
 *   sale         salida por pedido de venta                     (−)
 *   sale-cancel  reingreso por pedido anulado                   (+)
 */
export type MovementType =
  'initial' | 'purchase' | 'adjust-in' | 'adjust-out' | 'sale' | 'sale-cancel';

/** Movimiento tal como viaja por la API. `quantity` siempre positiva; el signo lo da el tipo. */
export interface MovementDto {
  id: string;
  /** ISO 8601 */
  date: string;
  type: MovementType;
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  /** Stock del producto después del movimiento */
  stockAfter: number;
  reason: string;
  /** Documento que lo originó (p. ej. PED-0004) */
  reference: string;
}

/** Lo que se puede registrar a mano desde Inventario (ventas y anulaciones vienen de pedidos). */
export interface MovementInputDto {
  productId: string;
  type: 'purchase' | 'adjust-in' | 'adjust-out';
  quantity: number;
  reason: string;
  reference?: string;
}

/** Resumen para las tarjetas de Inventario. */
export interface InventorySummaryDto {
  products: number;
  units: number;
  /** Σ precio × stock */
  value: number;
  lowStock: number;
  outOfStock: number;
}

export const INBOUND_TYPES: readonly MovementType[] = [
  'initial',
  'purchase',
  'adjust-in',
  'sale-cancel',
];
