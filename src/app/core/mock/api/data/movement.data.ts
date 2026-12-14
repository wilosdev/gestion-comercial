import { MovementDto } from '../models/movement.dto';
import { ORDERS } from './order.data';
import { PRODUCTS } from './product.data';

/**
 * Kardex inicial, coherente con los datos de ejemplo:
 *   stock inicial (hace 60 días) = stock actual + lo vendido en pedidos CONFIRMADOS,
 *   luego una salida por cada línea de cada pedido y, si se anuló, su reingreso.
 * Así, para cada producto, el último `stockAfter` coincide con su stock actual.
 */
const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

function seed(): MovementDto[] {
  let seq = 0;
  const id = () => `m${++seq}`;
  const sold = new Map<string, number>();
  for (const order of ORDERS.filter((o) => o.state === 'confirmed')) {
    for (const line of order.lines) {
      sold.set(line.productId, (sold.get(line.productId) ?? 0) + line.quantity);
    }
  }

  const running = new Map<string, number>();
  const rows: MovementDto[] = PRODUCTS.map((p) => {
    const initial = p.stock + (sold.get(p.id) ?? 0);
    running.set(p.id, initial);
    return {
      id: id(),
      date: new Date(Date.now() - SIXTY_DAYS_MS).toISOString(),
      type: 'initial',
      productId: p.id,
      sku: p.sku,
      productName: p.name,
      quantity: initial,
      stockAfter: initial,
      reason: 'Inventario inicial',
      reference: '',
    };
  });

  for (const order of ORDERS) {
    for (const line of order.lines) {
      const after = (running.get(line.productId) ?? 0) - line.quantity;
      running.set(line.productId, after);
      rows.push({
        id: id(),
        date: order.date,
        type: 'sale',
        productId: line.productId,
        sku: line.sku,
        productName: line.name,
        quantity: line.quantity,
        stockAfter: after,
        reason: `Venta a ${order.customerName}`,
        reference: order.number,
      });
    }
    if (order.state === 'cancelled') {
      for (const line of order.lines) {
        const after = (running.get(line.productId) ?? 0) + line.quantity;
        running.set(line.productId, after);
        rows.push({
          id: id(),
          date: new Date(new Date(order.date).getTime() + TWO_HOURS_MS).toISOString(),
          type: 'sale-cancel',
          productId: line.productId,
          sku: line.sku,
          productName: line.name,
          quantity: line.quantity,
          stockAfter: after,
          reason: 'Anulación de pedido',
          reference: order.number,
        });
      }
    }
  }
  return rows;
}

export const MOVEMENTS: MovementDto[] = seed();
