/** Tipos que se registran a mano. Ventas y anulaciones las genera Pedidos. */
export type ManualMovementType = 'purchase' | 'adjust-in' | 'adjust-out';

export interface MovementInput {
  productId: string;
  type: ManualMovementType;
  quantity: number;
  reason: string;
  reference: string;
}
