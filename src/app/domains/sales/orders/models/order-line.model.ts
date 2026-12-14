/** Línea de un pedido guardado. Precio y nombre quedan "congelados" al momento de la venta. */
export interface OrderLine {
  productId: string;
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}
