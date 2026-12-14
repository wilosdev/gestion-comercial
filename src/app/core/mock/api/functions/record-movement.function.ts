import { MOVEMENTS } from '../data/movement.data';
import { nextId } from './next-id.function';
import { INBOUND_TYPES, MovementDto, MovementType } from '../models/movement.dto';
import { ProductDto } from '../models/product.dto';

/**
 * ÚNICO lugar del mock que cambia el stock: aplica el movimiento al producto
 * y lo anota en el kardex. Lo usan inventario, pedidos y productos.
 * Quien llama debe validar antes (p. ej. que una salida no deje stock negativo).
 */
export function recordMovement(
  product: ProductDto,
  type: MovementType,
  quantity: number,
  reason: string,
  reference = '',
): MovementDto {
  product.stock += INBOUND_TYPES.includes(type) ? quantity : -quantity;
  const movement: MovementDto = {
    id: nextId('m'),
    date: new Date().toISOString(),
    type,
    productId: product.id,
    sku: product.sku,
    productName: product.name,
    quantity,
    stockAfter: product.stock,
    reason,
    reference,
  };
  MOVEMENTS.push(movement);
  return movement;
}
