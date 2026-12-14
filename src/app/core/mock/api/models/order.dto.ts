/** Línea de pedido tal como la guarda el servidor (con precio y nombre congelados). */
export interface OrderLineDto {
  productId: string;
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

/** Pedido tal como viaja por la API (JSON). Los totales los calcula el servidor. */
export interface OrderDto {
  id: string;
  state: 'confirmed' | 'cancelled';
  number: string;
  /** ISO 8601 */
  date: string;
  customerId: string;
  customerName: string;
  lines: OrderLineDto[];
  itemsCount: number;
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
}

/** Lo que envía el formulario: el cliente y qué productos en qué cantidad. */
export interface OrderInputDto {
  customerId: string;
  lines: { productId: string; quantity: number }[];
  notes?: string;
}
