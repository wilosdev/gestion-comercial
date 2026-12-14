import { Product } from './product.model';

/** Columna de la tabla de productos. */
export interface ProductColumn {
  key: keyof Product;
  label: string;
  /** Alinear a la derecha (números) */
  right?: boolean;
}
