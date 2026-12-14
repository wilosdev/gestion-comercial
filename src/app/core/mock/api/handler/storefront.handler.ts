import { LOW_STOCK } from '../constants/constants';
import { PRODUCTS } from '../data/product.data';
import { fail } from '../functions/fail.function';
import { ok } from '../functions/ok.function';
import { slugify } from '../functions/slugify.function';
import { ProductDto } from '../models/product.dto';
import {
  AvailabilityDto,
  StorefrontDetailDto,
  StorefrontProductDto,
} from '../models/storefront.dto';
import { Handler } from './handler';

const RELATED_LIMIT = 4;

function availability(stock: number): AvailabilityDto {
  return stock <= 0 ? 'out-of-stock' : stock < LOW_STOCK ? 'low-stock' : 'in-stock';
}

/** Proyección pública: sin id interno, sin stock exacto. */
function toPublic(p: ProductDto): StorefrontProductDto {
  const slug = slugify(p.name);
  return {
    slug,
    sku: p.sku,
    name: p.name,
    category: p.category,
    price: p.price,
    availability: availability(p.stock),
    image: p.image ?? null,
  };
}

const visible = () =>
  PRODUCTS.filter((p) => p.state !== 'inactive')
    .map(toPublic)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

/**
 * /storefront/products   — API PÚBLICA de la tienda (no requiere sesión)
 *   GET        → StorefrontProductDto[] de los productos activos, ?category= opcional
 *   GET :slug  → { product, related } o 404
 * Es un "backend para el frontend" público: expone solo lo que un visitante debe ver.
 * Nunca responde 503 aleatorio: una página que indexa Google no debe fallar al azar.
 */
export const storefrontHandler: Handler = (req, slug) => {
  if (req.method !== 'GET') {
    return fail(req, 405, 'Método no permitido');
  }
  const all = visible();
  if (!slug) {
    const category = req.params.get('category');
    return ok(category ? all.filter((p) => p.category === category) : all);
  }
  const product = all.find((p) => p.slug === slug);
  if (!product) {
    return fail(req, 404, 'Producto no encontrado');
  }
  const detail: StorefrontDetailDto = {
    product,
    related: all
      .filter((p) => p.category === product.category && p.slug !== slug)
      .slice(0, RELATED_LIMIT),
  };
  return ok(detail);
};
