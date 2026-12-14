import { BaseModel } from '@core/models/base.model';

export type MovementType =
  'initial' | 'purchase' | 'adjust-in' | 'adjust-out' | 'sale' | 'sale-cancel';

/** Una línea del kardex. `quantity` siempre positiva: el signo lo da el tipo. */
export interface Movement extends BaseModel {
  /** ISO 8601 */
  date: string;
  type: MovementType;
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  stockAfter: number;
  reason: string;
  /** Documento de origen (p. ej. PED-0004, factura del proveedor) */
  reference: string;
}
