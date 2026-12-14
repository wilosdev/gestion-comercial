/**
 * Lo que el formulario de pedido necesita saber de un producto.
 * Es un tipo PROPIO de sales: no depende del modelo interno de catalog
 * (cualquier Product de catalog lo cumple, pero sales no lo importa).
 */
export interface OrderProduct {
  id: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
  state?: string;
}

/** Lo mínimo de un cliente para elegirlo en el pedido. */
export interface OrderCustomer {
  id: string;
  name: string;
  ruc: string;
  state?: string;
}
