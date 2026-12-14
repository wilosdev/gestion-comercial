import { CUSTOMERS } from '../data/customer.data';
import { ORDERS } from '../data/order.data';
import { PRODUCTS } from '../data/product.data';
import { fail } from '../functions/fail.function';
import { nextId } from '../functions/next-id.function';
import { ok } from '../functions/ok.function';
import { queryRows } from '../functions/query.rows.function';
import { recordMovement } from '../functions/record-movement.function';
import { OrderDto, OrderInputDto, OrderLineDto } from '../models/order.dto';
import { Handler } from './handler';

/** IVA de Ecuador. El servidor calcula los totales: el cliente solo los muestra. */
const IVA_RATE = 0.15;
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * /orders
 *   GET     → página con q (número o cliente), sort, dir, page, pageSize y ?state=
 *   GET :id → un pedido o 404
 *   POST    → 201 · descuenta stock · 404 si el cliente o un producto no existe
 *             · 409 si no alcanza el stock de algún producto (no descuenta nada)
 *   DELETE  → 204 · ANULA el pedido y repone el stock · 409 si ya estaba anulado
 */
export const ordersHandler: Handler = (req, id) => {
  const index = id ? ORDERS.findIndex((o) => o.id === id) : -1;
  if (id && index < 0) {
    return fail(req, 404, 'Pedido no encontrado');
  }

  switch (req.method) {
    case 'GET': {
      if (id) {
        return ok(ORDERS[index]);
      }
      const state = req.params.get('state');
      const rows = state ? ORDERS.filter((o) => o.state === state) : ORDERS;
      return ok(queryRows(rows, req.params, ['number', 'customerName']));
    }

    case 'POST': {
      const input = req.body as OrderInputDto;
      const customer = CUSTOMERS.find((c) => c.id === input?.customerId);
      if (!customer) {
        return fail(req, 404, 'Cliente no encontrado');
      }
      if (!input.lines?.length) {
        return fail(req, 400, 'El pedido debe tener al menos un producto');
      }

      // 1) Validar TODO antes de tocar el stock (si una línea falla, no se descuenta nada)
      const lines: OrderLineDto[] = [];
      for (const line of input.lines) {
        const product = PRODUCTS.find((p) => p.id === line.productId);
        if (!product) {
          return fail(req, 404, `Producto no encontrado: ${line.productId}`);
        }
        if (!Number.isInteger(line.quantity) || line.quantity < 1) {
          return fail(req, 400, `Cantidad no válida para ${product.name}`);
        }
        const requested = input.lines
          .filter((l) => l.productId === line.productId)
          .reduce((sum, l) => sum + l.quantity, 0);
        if (requested > product.stock) {
          return fail(
            req,
            409,
            `Stock insuficiente para "${product.name}": pediste ${requested} y hay ${product.stock}.`,
          );
        }
        lines.push({
          productId: product.id,
          sku: product.sku,
          name: product.name,
          unitPrice: product.price,
          quantity: line.quantity,
          lineTotal: round2(product.price * line.quantity),
        });
      }

      // 2) Calcular y registrar; cada línea descuenta stock y queda en el kardex
      const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
      const tax = round2(subtotal * IVA_RATE);
      const order: OrderDto = {
        id: nextId('o'),
        state: 'confirmed',
        number: `PED-${String(ORDERS.length + 1).padStart(4, '0')}`,
        date: new Date().toISOString(),
        customerId: customer.id,
        customerName: customer.name,
        lines,
        itemsCount: lines.reduce((sum, l) => sum + l.quantity, 0),
        subtotal,
        tax,
        total: round2(subtotal + tax),
        notes: (input.notes ?? '').trim(),
      };
      ORDERS.push(order);
      for (const line of lines) {
        const product = PRODUCTS.find((p) => p.id === line.productId)!;
        recordMovement(product, 'sale', line.quantity, `Venta a ${customer.name}`, order.number);
      }
      return ok(order, 201);
    }

    case 'DELETE': {
      if (!id) {
        break;
      }
      const order = ORDERS[index];
      if (order.state === 'cancelled') {
        return fail(req, 409, `El pedido ${order.number} ya está anulado`);
      }
      // Anular: el pedido se conserva (historial) y el stock vuelve al inventario
      for (const line of order.lines) {
        const product = PRODUCTS.find((p) => p.id === line.productId);
        if (product) {
          recordMovement(
            product,
            'sale-cancel',
            line.quantity,
            'Anulación de pedido',
            order.number,
          );
        }
      }
      ORDERS[index] = { ...order, state: 'cancelled' };
      return ok(null, 204);
    }
  }
  return fail(req, 405, 'Método no permitido');
};
