import { OrderProduct } from '../models/order-product.model';

/** IVA vigente en Ecuador. */
export const IVA_RATE = 0.15;

/** Redondeo a centavos (evita 0.1 + 0.2 = 0.30000000000000004). */
export const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Una fila del formulario: qué producto y cuántas unidades (puede estar incompleta). */
export interface DraftLine {
  productId: string;
  quantity: number | null;
}

/** Fila calculada para mostrar: con el producto encontrado y su total. */
export interface CalculatedLine {
  product: OrderProduct | undefined;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderTotals {
  lines: CalculatedLine[];
  itemsCount: number;
  subtotal: number;
  tax: number;
  total: number;
}

/**
 * Calcula los totales de un pedido en borrador. Función PURA: mismos datos → mismo resultado.
 * El formulario la usa para mostrar el total en tiempo real; el servidor recalcula al guardar.
 */
export function calculateTotals(
  lines: readonly DraftLine[],
  products: ReadonlyMap<string, OrderProduct>,
  taxRate = IVA_RATE,
): OrderTotals {
  const calculated = lines.map((line): CalculatedLine => {
    const product = products.get(line.productId);
    const quantity = Math.max(0, Math.trunc(Number(line.quantity) || 0));
    const unitPrice = product?.price ?? 0;
    return { product, quantity, unitPrice, lineTotal: round2(unitPrice * quantity) };
  });
  const subtotal = round2(calculated.reduce((sum, l) => sum + l.lineTotal, 0));
  const tax = round2(subtotal * taxRate);
  return {
    lines: calculated,
    itemsCount: calculated.reduce((sum, l) => sum + (l.product ? l.quantity : 0), 0),
    subtotal,
    tax,
    total: round2(subtotal + tax),
  };
}
