import { PRODUCTS } from '../data/product.data';
import { fail } from '../functions/fail.function';
import { ok } from '../functions/ok.function';
import { Handler } from './handler';

/**
 * /categories
 *   GET → string[] con las categorías existentes, sin repetir y en orden alfabético.
 * Alimenta el combo de categorías del listado de productos.
 */
export const categoriesHandler: Handler = (req, id) => {
  if (req.method !== 'GET' || id) {
    return fail(req, 405, 'Método no permitido');
  }
  const categories = [...new Set(PRODUCTS.map((p) => p.category))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  );
  return ok(categories);
};
