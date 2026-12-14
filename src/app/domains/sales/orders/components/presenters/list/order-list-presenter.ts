import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Sort } from '@core/api/models/sort.model';
import { SortHeader } from '@shared/components/data-table';
import { AppDatePipe } from '@shared/pipes/app-date.pipe';
import { Order } from '../../../models/order.model';
import { OrderStateBadge } from '../state-badge/order-state-badge';

interface OrderColumn {
  key: keyof Order;
  label: string;
  right?: boolean;
}

/** PRESENTER de la tabla de pedidos. Solo input() y output(). */
@Component({
  selector: 'app-order-list-presenter',
  imports: [CurrencyPipe, AppDatePipe, SortHeader, OrderStateBadge],
  templateUrl: './order-list-presenter.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderListPresenter {
  readonly items = input.required<Order[]>();
  readonly loading = input(false);
  readonly saving = input(false);
  readonly sort = input.required<Sort>();

  readonly sortChange = output<string>();
  readonly view = output<Order>();
  readonly cancelOrder = output<Order>();

  protected readonly columns: OrderColumn[] = [
    { key: 'number', label: 'Número' },
    { key: 'date', label: 'Fecha' },
    { key: 'customerName', label: 'Cliente' },
    { key: 'itemsCount', label: 'Unidades', right: true },
    { key: 'total', label: 'Total', right: true },
  ];
}
