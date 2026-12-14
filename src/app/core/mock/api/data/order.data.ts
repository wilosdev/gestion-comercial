import { OrderDto, OrderLineDto } from '../models/order.dto';
import { CUSTOMERS } from './customer.data';
import { PRODUCTS } from './product.data';

const IVA_RATE = 0.15;
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Fecha RELATIVA a hoy: los datos de ejemplo siempre parecen recientes,
 * así el dashboard ("últimos 30 días") tiene datos el día que se haga la demo.
 */
function daysAgo(days: number, hourUtc: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(hourUtc, 0, 0, 0);
  // Nunca en el futuro: "hoy a las 14:00" todavía no pasó si la demo es de madrugada
  const thirtyMinutesAgo = Date.now() - 30 * 60 * 1000;
  return new Date(Math.min(d.getTime(), thirtyMinutesAgo)).toISOString();
}

interface SeedOrder {
  days: number;
  hour: number;
  customerId: string;
  lines: [productId: string, quantity: number][];
  state?: OrderDto['state'];
  notes?: string;
}

/** Pedidos de ejemplo: los últimos ~2 meses, del más antiguo al más reciente. */
const SEED: SeedOrder[] = [
  {
    days: 52,
    hour: 15,
    customerId: 'c2',
    lines: [
      ['p13', 60],
      ['p15', 12],
    ],
  },
  {
    days: 45,
    hour: 14,
    customerId: 'c5',
    lines: [
      ['p6', 30],
      ['p11', 20],
      ['p9', 40],
    ],
  },
  {
    days: 38,
    hour: 16,
    customerId: 'c1',
    lines: [
      ['p1', 12],
      ['p3', 10],
    ],
  },
  {
    days: 33,
    hour: 13,
    customerId: 'c8',
    lines: [
      ['p18', 10],
      ['p16', 4],
    ],
  },
  {
    days: 26,
    hour: 15,
    customerId: 'c6',
    lines: [
      ['p5', 48],
      ['p12', 20],
    ],
  },
  {
    days: 21,
    hour: 17,
    customerId: 'c4',
    lines: [
      ['p11', 25],
      ['p6', 15],
    ],
    notes: 'Pago contra entrega',
  },
  {
    days: 17,
    hour: 14,
    customerId: 'c7',
    lines: [
      ['p1', 8],
      ['p2', 3],
      ['p13', 24],
    ],
  },
  {
    days: 14,
    hour: 16,
    customerId: 'c3',
    lines: [
      ['p19', 6],
      ['p18', 6],
    ],
    state: 'cancelled',
  },
  {
    days: 11,
    hour: 14,
    customerId: 'c1',
    lines: [
      ['p1', 10],
      ['p6', 20],
    ],
  },
  { days: 9, hour: 20, customerId: 'c3', lines: [['p13', 48]], notes: 'Entregar en la mañana' },
  {
    days: 6,
    hour: 15,
    customerId: 'c5',
    lines: [
      ['p9', 30],
      ['p8', 12],
      ['p10', 24],
    ],
  },
  {
    days: 4,
    hour: 16,
    customerId: 'c2',
    lines: [
      ['p16', 6],
      ['p18', 12],
      ['p19', 5],
    ],
  },
  {
    days: 2,
    hour: 15,
    customerId: 'c6',
    lines: [
      ['p5', 24],
      ['p4', 12],
      ['p14', 4],
    ],
  },
  {
    days: 1,
    hour: 18,
    customerId: 'c8',
    lines: [
      ['p7', 10],
      ['p11', 15],
      ['p12', 10],
    ],
  },
  {
    days: 0,
    hour: 14,
    customerId: 'c4',
    lines: [
      ['p6', 10],
      ['p15', 6],
    ],
  },
];

function build(seed: SeedOrder, index: number): OrderDto {
  const customer = CUSTOMERS.find((c) => c.id === seed.customerId)!;
  const lines: OrderLineDto[] = seed.lines.map(([productId, quantity]) => {
    const p = PRODUCTS.find((x) => x.id === productId)!;
    return {
      productId,
      sku: p.sku,
      name: p.name,
      unitPrice: p.price,
      quantity,
      lineTotal: round2(p.price * quantity),
    };
  });
  const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
  const tax = round2(subtotal * IVA_RATE);
  return {
    id: `o${index + 1}`,
    state: seed.state ?? 'confirmed',
    number: `PED-${String(index + 1).padStart(4, '0')}`,
    date: daysAgo(seed.days, seed.hour),
    customerId: customer.id,
    customerName: customer.name,
    lines,
    itemsCount: lines.reduce((sum, l) => sum + l.quantity, 0),
    subtotal,
    tax,
    total: round2(subtotal + tax),
    notes: seed.notes ?? '',
  };
}

/** Sus cantidades ya están descontadas del stock de PRODUCTS (los anulados no). */
export const ORDERS: OrderDto[] = SEED.map(build);
