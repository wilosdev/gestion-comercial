/** Disponibilidad pública: la tienda no muestra el stock exacto. */
export type Availability = 'in-stock' | 'low-stock' | 'out-of-stock';

/** Producto tal como lo ve un visitante (GET /api/storefront/products). */
export interface StorefrontProduct {
  /** Identificador en la URL: /tienda/cafe-molido-500-g */
  slug: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  availability: Availability;
  /** Nombre base de la foto, p. ej. "arroz-extra-5-kg" (null = sin foto) */
  image: string | null;
}

export interface StorefrontDetail {
  product: StorefrontProduct;
  related: StorefrontProduct[];
}
