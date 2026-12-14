/** Producto tal como viaja por la API (JSON). */
export interface ProductDto {
  id: string;
  state: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  /** Nombre base de la foto en /images/products (sin tamaño ni extensión). Opcional. */
  image?: string;
}
