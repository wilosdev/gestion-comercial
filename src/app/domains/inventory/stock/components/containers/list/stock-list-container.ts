import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { API_URL } from '@core/api/config/api-url';
import { EmptyState, PageHeader, Paginator, SearchBox } from '@shared/components/data-table';
import { Icon } from '@shared/components/icon/icon';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { StockItem, StockLevel } from '../../../models/stock-item.model';
import { StockSummary } from '../../../models/stock-summary.model';
import { StockStore } from '../../../store/stock-store';
import { StockListPresenter } from '../../presenters/list/stock-list-presenter';

/**
 * CONTAINER de Existencias (/inventory/stock):
 *  - Tarjetas de resumen (valor del inventario, unidades, stock bajo, sin stock) con httpResource.
 *  - Tabla paginada con StockStore: búsqueda, orden y filtro por nivel de stock.
 *  - Desde cada fila: registrar un movimiento o ver su kardex.
 */
@Component({
  selector: 'app-stock-list-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    PageHeader,
    SearchBox,
    Paginator,
    EmptyState,
    Icon,
    StatCard,
    StockListPresenter,
  ],
  templateUrl: './stock-list-container.html',
})
export default class StockListContainer {
  private readonly apiUrl = inject(API_URL);
  private readonly router = inject(Router);
  protected readonly store = inject(StockStore);

  protected readonly summary = httpResource<StockSummary>(() => `${this.apiUrl}/inventory/summary`);

  protected readonly levels: { value: '' | StockLevel; label: string }[] = [
    { value: '', label: 'Todos' },
    { value: 'out', label: 'Sin stock' },
    { value: 'low', label: 'Stock bajo' },
    { value: 'ok', label: 'Normal' },
  ];

  protected level(): string {
    return this.store.query().filters['stock'] ?? '';
  }

  protected newMovement(): void {
    this.router.navigate(['/inventory/movements/new']);
  }

  protected move(item: StockItem): void {
    this.router.navigate(['/inventory/movements/new'], { queryParams: { productId: item.id } });
  }

  protected kardex(item: StockItem): void {
    this.router.navigate(['/inventory/movements'], { queryParams: { productId: item.id } });
  }
}
