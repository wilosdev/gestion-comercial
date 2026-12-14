import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { errorMessage } from '@core/api/functions';
import { ProductService } from '@domains/catalog';
import { EmptyState, PageHeader, Paginator, SearchBox } from '@shared/components/data-table';
import { Icon } from '@shared/components/icon/icon';
import { Order } from '../../../models/order.model';
import { OrdersStore } from '../../../store/orders-store';
import { OrderListPresenter } from '../../presenters/list/order-list-presenter';

/**
 * CONTAINER del listado de pedidos: búsqueda, filtro por estado, orden, paginación y anulación.
 * Anular NO es optimista: el pedido sigue en la lista con estado "Anulado" (se recarga la página).
 */
@Component({
  selector: 'app-order-list-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, PageHeader, SearchBox, Paginator, EmptyState, Icon, OrderListPresenter],
  templateUrl: './order-list-container.html',
})
export default class OrderListContainer {
  protected readonly store = inject(OrdersStore);
  private readonly router = inject(Router);
  private readonly alert = inject(AlertService);
  private readonly productService = inject(ProductService);

  protected readonly states = [
    { value: '', label: 'Todos' },
    { value: 'confirmed', label: 'Confirmados' },
    { value: 'cancelled', label: 'Anulados' },
  ];

  protected create(): void {
    this.router.navigate(['/sales/orders/new']);
  }

  protected view(order: Order): void {
    this.router.navigate(['/sales/orders', order.id]);
  }

  protected async cancelOrder(order: Order): Promise<void> {
    const confirmed = await this.alert.confirm({
      title: `¿Anular ${order.number}?`,
      text: `Las ${order.itemsCount} unidades vuelven al inventario. El pedido queda en el historial como anulado.`,
      confirmText: 'Sí, anular',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.store.cancel(order.id).subscribe({
      next: () => {
        this.productService.invalidateCache(); // el stock volvió
        this.alert.success(`Pedido ${order.number} anulado`);
      },
      error: (err: unknown) => this.alert.error(errorMessage(err, 'No se pudo anular el pedido.')),
    });
  }
}
