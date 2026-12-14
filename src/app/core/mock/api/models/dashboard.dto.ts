import { OrderDto } from './order.dto';

/** Venta de un día (para el gráfico). `date` = AAAA-MM-DD. */
export interface DailySalesDto {
  date: string;
  total: number;
  orders: number;
}

export interface TopProductDto {
  productId: string;
  name: string;
  sku: string;
  units: number;
  revenue: number;
}

export interface LowStockItemDto {
  productId: string;
  name: string;
  sku: string;
  stock: number;
}

/** GET /api/dashboard/summary: todo lo que pinta el dashboard en UNA petición. */
export interface DashboardSummaryDto {
  /** Ventas confirmadas de los últimos 30 días (USD, con IVA) */
  sales30: number;
  /** Las de los 30 días anteriores, para comparar */
  salesPrev30: number;
  orders30: number;
  cancelled30: number;
  avgTicket30: number;
  activeProducts: number;
  lowStock: number;
  outOfStock: number;
  inventoryValue: number;
  activeCustomers: number;
  /** Últimos 14 días, del más antiguo al más reciente (días sin ventas incluidos) */
  salesByDay: DailySalesDto[];
  recentOrders: Pick<OrderDto, 'id' | 'number' | 'date' | 'customerName' | 'total' | 'state'>[];
  topProducts: TopProductDto[];
  lowStockItems: LowStockItemDto[];
}
