import { BaseModel } from '@core/models/base.model';
import { OrderLine } from './order-line.model';

export type OrderState = 'confirmed' | 'cancelled';

/** Pedido de venta. Número, fecha y totales los asigna el servidor. */
export interface Order extends BaseModel {
  state: OrderState;
  number: string;
  /** ISO 8601 */
  date: string;
  customerId: string;
  customerName: string;
  lines: OrderLine[];
  itemsCount: number;
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
}
