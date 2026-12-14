/** Lo mínimo de un producto para elegirlo en un movimiento. */
export interface MovementProduct {
  id: string;
  sku: string;
  name: string;
  stock: number;
}
