import { LOW_STOCK } from '../constants/constants';
import { MOVEMENTS } from '../data/movement.data';
import { PRODUCTS } from '../data/product.data';
import { fail } from '../functions/fail.function';
import { ok } from '../functions/ok.function';
import { queryRows } from '../functions/query.rows.function';
import { recordMovement } from '../functions/record-movement.function';
import { InventorySummaryDto, MovementInputDto } from '../models/movement.dto';
import { Handler } from './handler';

const MANUAL_TYPES = ['purchase', 'adjust-in', 'adjust-out'];

/**
 * /inventory/movements   (kardex)
 *   GET     → página con q (producto, SKU, referencia), sort, dir, page, pageSize,
 *             ?type= y ?productId=
 *   GET :id → un movimiento o 404
 *   POST    → 201 · registra entrada o ajuste y actualiza el stock
 *             · 400 datos no válidos · 404 producto · 409 si un ajuste negativo deja stock < 0
 *   (PUT/DELETE → 405: el kardex no se edita; un error se corrige con otro movimiento)
 */
export const movementsHandler: Handler = (req, id) => {
  if (req.method === 'GET') {
    if (id) {
      const movement = MOVEMENTS.find((m) => m.id === id);
      return movement ? ok(movement) : fail(req, 404, 'Movimiento no encontrado');
    }
    const type = req.params.get('type');
    const productId = req.params.get('productId');
    const rows = MOVEMENTS.filter(
      (m) => (!type || m.type === type) && (!productId || m.productId === productId),
    );
    return ok(queryRows(rows, req.params, ['productName', 'sku', 'reference', 'reason']));
  }

  if (req.method === 'POST' && !id) {
    const input = req.body as MovementInputDto;
    if (!MANUAL_TYPES.includes(input?.type)) {
      return fail(req, 400, 'Tipo de movimiento no válido');
    }
    if (!Number.isInteger(input.quantity) || input.quantity < 1) {
      return fail(req, 400, 'La cantidad debe ser un entero mayor que 0');
    }
    if (!input.reason?.trim()) {
      return fail(req, 400, 'Indica el motivo del movimiento');
    }
    const product = PRODUCTS.find((p) => p.id === input.productId);
    if (!product) {
      return fail(req, 404, 'Producto no encontrado');
    }
    if (input.type === 'adjust-out' && input.quantity > product.stock) {
      return fail(
        req,
        409,
        `No puedes retirar ${input.quantity} de "${product.name}": solo hay ${product.stock}.`,
      );
    }
    const movement = recordMovement(
      product,
      input.type,
      input.quantity,
      input.reason.trim(),
      (input.reference ?? '').trim(),
    );
    return ok(movement, 201);
  }

  return fail(req, 405, 'Método no permitido');
};

/**
 * /inventory/summary
 *   GET → { products, units, value, lowStock, outOfStock } de los productos ACTIVOS
 */
export const inventorySummaryHandler: Handler = (req, id) => {
  if (req.method !== 'GET' || id) {
    return fail(req, 405, 'Método no permitido');
  }
  const active = PRODUCTS.filter((p) => p.state !== 'inactive');
  const summary: InventorySummaryDto = {
    products: active.length,
    units: active.reduce((sum, p) => sum + p.stock, 0),
    value: Math.round(active.reduce((sum, p) => sum + p.price * p.stock, 0) * 100) / 100,
    lowStock: active.filter((p) => p.stock > 0 && p.stock < LOW_STOCK).length,
    outOfStock: active.filter((p) => p.stock <= 0).length,
  };
  return ok(summary);
};
