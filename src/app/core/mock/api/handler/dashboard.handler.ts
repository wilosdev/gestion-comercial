import { LOW_STOCK } from '../constants/constants';
import { CUSTOMERS } from '../data/customer.data';
import { ORDERS } from '../data/order.data';
import { PRODUCTS } from '../data/product.data';
import { fail } from '../functions/fail.function';
import { ok } from '../functions/ok.function';
import { DashboardSummaryDto, TopProductDto } from '../models/dashboard.dto';
import { Handler } from './handler';

const DAY_MS = 24 * 60 * 60 * 1000;
const round2 = (n: number) => Math.round(n * 100) / 100;
/** Día en Ecuador (UTC-5) como AAAA-MM-DD, para agrupar ventas por día local. */
const localDay = (iso: string | number) =>
  new Date(new Date(iso).getTime() - 5 * 60 * 60 * 1000).toISOString().slice(0, 10);

/**
 * /dashboard/summary
 *   GET → DashboardSummaryDto, calculado en el momento con los datos actuales.
 * Un solo endpoint "a medida" para el dashboard: evita 5 peticiones y que el navegador
 * tenga que descargar todos los pedidos para sumar.
 */
export const dashboardHandler: Handler = (req, id) => {
  if (req.method !== 'GET' || id !== 'summary') {
    return fail(req, 404, 'Mock sin ruta');
  }
  const now = Date.now();
  const confirmed = ORDERS.filter((o) => o.state === 'confirmed');
  const inRange = (iso: string, fromDays: number, toDays: number) => {
    const age = now - new Date(iso).getTime();
    return age >= toDays * DAY_MS && age < fromDays * DAY_MS;
  };
  const last30 = confirmed.filter((o) => inRange(o.date, 30, 0));
  const prev30 = confirmed.filter((o) => inRange(o.date, 60, 30));
  const sum = (orders: typeof ORDERS) => round2(orders.reduce((s, o) => s + o.total, 0));

  // Ventas por día (últimos 14, incluidos los días sin ventas)
  const salesByDay = Array.from({ length: 14 }, (_, i) => {
    const date = localDay(now - (13 - i) * DAY_MS);
    const day = confirmed.filter((o) => localDay(o.date) === date);
    return { date, total: sum(day), orders: day.length };
  });

  // Más vendidos en 30 días
  const top = new Map<string, TopProductDto>();
  for (const order of last30) {
    for (const l of order.lines) {
      const row = top.get(l.productId) ?? {
        productId: l.productId,
        name: l.name,
        sku: l.sku,
        units: 0,
        revenue: 0,
      };
      row.units += l.quantity;
      row.revenue = round2(row.revenue + l.lineTotal);
      top.set(l.productId, row);
    }
  }

  const active = PRODUCTS.filter((p) => p.state !== 'inactive');
  const summary: DashboardSummaryDto = {
    sales30: sum(last30),
    salesPrev30: sum(prev30),
    orders30: last30.length,
    cancelled30: ORDERS.filter((o) => o.state === 'cancelled' && inRange(o.date, 30, 0)).length,
    avgTicket30: last30.length ? round2(sum(last30) / last30.length) : 0,
    activeProducts: active.length,
    lowStock: active.filter((p) => p.stock > 0 && p.stock < LOW_STOCK).length,
    outOfStock: active.filter((p) => p.stock <= 0).length,
    inventoryValue: round2(active.reduce((s, p) => s + p.price * p.stock, 0)),
    activeCustomers: CUSTOMERS.filter((c) => c.state !== 'inactive').length,
    salesByDay,
    recentOrders: [...ORDERS]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5)
      .map(({ id, number, date, customerName, total, state }) => ({
        id,
        number,
        date,
        customerName,
        total,
        state,
      })),
    topProducts: [...top.values()].sort((a, b) => b.units - a.units).slice(0, 5),
    lowStockItems: active
      .filter((p) => p.stock < LOW_STOCK)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5)
      .map((p) => ({ productId: p.id, name: p.name, sku: p.sku, stock: p.stock })),
  };
  return ok(summary);
};
