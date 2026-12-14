import { Product } from './product.model';

/** Datos para crear o actualizar un producto (sin id). */
export type ProductInput = Omit<Product, 'id'>;
