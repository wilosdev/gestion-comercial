/** Respuesta de GET /api/dashboard/summary (ver el mock: dashboard.handler.ts). */
export interface DashboardSummary {
  sales30: number;
  salesPrev30: number;
  orders30: number;
  cancelled30: number;
  avgTicket30: number;
  activeProducts: number;
  lowStock: number;
  outOfStock: number;
  inventoryValue: number;
  activeCustomers: number;
  salesByDay: DailySales[];
  recentOrders: RecentOrder[];
  topProducts: TopProduct[];
  lowStockItems: LowStockItem[];
}

export interface DailySales {
  /** AAAA-MM-DD */
  date: string;
  total: number;
  orders: number;
}

export interface RecentOrder {
  id: string;
  number: string;
  date: string;
  customerName: string;
  total: number;
  state: 'confirmed' | 'cancelled';
}

export interface TopProduct {
  productId: string;
  name: string;
  sku: string;
  units: number;
  revenue: number;
}

export interface LowStockItem {
  productId: string;
  name: string;
  sku: string;
  stock: number;
}
