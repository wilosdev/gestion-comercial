import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { API_URL } from '@core/api/config/api-url';
import { errorMessage } from '@core/api/functions';
import { AuthService } from '@core/auth/auth.service';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { DashboardSummary } from '../../../models/dashboard-summary.model';
import { changeLabel, percentChange } from '../../../utils/dashboard-calc';
import { LowStockList } from '../../presenters/low-stock/low-stock-list';
import { RecentOrders } from '../../presenters/recent-orders/recent-orders';
import { SalesChart } from '../../presenters/sales-chart/sales-chart';
import { TopProducts } from '../../presenters/top-products/top-products';

/**
 * CONTAINER del dashboard: UNA petición (GET /api/dashboard/summary) con httpResource
 * y presenters que solo pintan. Los números salen de los pedidos e inventario reales:
 * si registras un pedido o una compra, al volver aquí ya se ven reflejados.
 */
@Component({
  selector: 'app-dashboard-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    RouterLink,
    StatCard,
    SalesChart,
    RecentOrders,
    TopProducts,
    LowStockList,
  ],
  templateUrl: './dashboard-container.html',
})
export default class DashboardContainer {
  private readonly apiUrl = inject(API_URL);
  protected readonly auth = inject(AuthService);

  protected readonly summary = httpResource<DashboardSummary>(
    () => `${this.apiUrl}/dashboard/summary`,
  );

  protected readonly error = computed(() =>
    this.summary.error()
      ? errorMessage(this.summary.error(), 'No se pudo cargar el resumen.')
      : null,
  );

  /** Variación de ventas vs. los 30 días anteriores */
  protected readonly salesChange = computed(() => {
    if (!this.summary.hasValue()) {
      return { label: '', trend: 'up' as const };
    }
    const s = this.summary.value();
    const change = percentChange(s.sales30, s.salesPrev30);
    return {
      label: changeLabel(change),
      trend: change !== null && change < 0 ? ('down' as const) : ('up' as const),
    };
  });

  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';
  });
}
