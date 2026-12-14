/** Disponibilidad pública: la tienda NO expone el stock exacto. */
export type AvailabilityDto = 'in-stock' | 'low-stock' | 'out-of-stock';

/** Producto tal como lo ve un visitante de la tienda (proyección pública de ProductDto). */
export interface StorefrontProductDto {
  slug: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  availability: AvailabilityDto;
  /** Nombre base de la foto (null = sin foto: la tienda muestra las iniciales) */
  image: string | null;
}

/** Detalle: el producto + otros de la misma categoría. */
export interface StorefrontDetailDto {
  product: StorefrontProductDto;
  related: StorefrontProductDto[];
}
