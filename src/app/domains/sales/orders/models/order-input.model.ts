/** Lo que envía el formulario: cliente, productos con cantidad y notas. */
export interface OrderInput {
  customerId: string;
  lines: OrderLineInput[];
  notes: string;
}

export interface OrderLineInput {
  productId: string;
  quantity: number;
}
