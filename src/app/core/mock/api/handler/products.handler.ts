import { LOW_STOCK, MOCK_CONFIG } from '../constants/constants';
import { PRODUCTS } from '../data/product.data';
import { fail } from '../functions/fail.function';
import { nextId } from '../functions/next-id.function';
import { ok } from '../functions/ok.function';
import { queryRows } from '../functions/query.rows.function';
import { recordMovement } from '../functions/record-movement.function';
import { ProductDto } from '../models/product.dto';
import { Handler } from './handler';

/** Más de esta cantidad en stock = "Stock comprometido": no se deja borrar (demo de reversión). */
const COMMITTED_STOCK = 100;

/**
 * /products
 *   GET     → página con q, sort, dir, page, pageSize, ?category= y ?stock=out|low|ok
 *             (filtros antes de buscar)
 *             · 503 aleatorio según MOCK_CONFIG.failRate (Configuración → «Simular fallos de red»)
 *   GET :id → un producto o 404
 *   POST    → 201 · 409 si el SKU ya existe · el stock inicial queda en el kardex
 *   PUT :id → reemplaza · 409 si el SKU es de otro producto · si cambia el stock, se anota un ajuste
 *   DELETE  → 204 sin cuerpo · 409 si stock > 100 (demo de borrado optimista con reversión)
 */
export const productsHandler: Handler = (req, id) => {
  const body = req.body as Omit<ProductDto, 'id'>;
  const index = id ? PRODUCTS.findIndex((p) => p.id === id) : -1;
  if (id && index < 0) {
    return fail(req, 404, 'Producto no encontrado');
  }

  const skuTaken = (sku: string) =>
    PRODUCTS.some((p) => p.sku.toUpperCase() === sku.toUpperCase() && p.id !== id);

  switch (req.method) {
    case 'GET': {
      if (id) {
        return ok(PRODUCTS[index]);
      }
      if (Math.random() < MOCK_CONFIG.failRate) {
        return fail(req, 503, 'Servicio no disponible');
      }
      const category = req.params.get('category');
      const stock = req.params.get('stock');
      const level = (n: number) => (n <= 0 ? 'out' : n < LOW_STOCK ? 'low' : 'ok');
      const rows = PRODUCTS.filter(
        (p) => (!category || p.category === category) && (!stock || level(p.stock) === stock),
      );
      return ok(queryRows(rows, req.params, ['sku', 'name', 'category']));
    }
    case 'POST': {
      if (skuTaken(body.sku)) {
        return fail(req, 409, `Ya existe un producto con SKU ${body.sku}`);
      }
      const created: ProductDto = { ...body, stock: 0, id: nextId('p') };
      PRODUCTS.push(created);
      if (body.stock > 0) {
        recordMovement(created, 'initial', body.stock, 'Stock inicial');
      }
      return ok(created, 201);
    }
    case 'PUT': {
      if (!id) {
        break;
      }
      if (skuTaken(body.sku)) {
        return fail(req, 409, `Ya existe un producto con SKU ${body.sku}`);
      }
      const diff = body.stock - PRODUCTS[index].stock;
      PRODUCTS[index] = { ...body, stock: PRODUCTS[index].stock, id };
      if (diff !== 0) {
        recordMovement(
          PRODUCTS[index],
          diff > 0 ? 'adjust-in' : 'adjust-out',
          Math.abs(diff),
          'Ajuste desde la ficha del producto',
        );
      }
      return ok(PRODUCTS[index]);
    }
    case 'DELETE': {
      if (!id) {
        break;
      }
      // Rechazo determinista para la demo
      if (PRODUCTS[index].stock > COMMITTED_STOCK) {
        return fail(
          req,
          409,
          `Stock comprometido: "${PRODUCTS[index].name}" tiene ${PRODUCTS[index].stock} unidades.`,
        );
      }
      PRODUCTS.splice(index, 1);
      return ok(null, 204);
    }
  }
  return fail(req, 405, 'Método no permitido');
};
