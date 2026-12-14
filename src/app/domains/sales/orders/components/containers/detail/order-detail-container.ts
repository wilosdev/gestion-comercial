import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { API_URL } from '@core/api/config/api-url';
import { errorMessage } from '@core/api/functions';
import { Order } from '../../../models/order.model';
import { OrderDetailPresenter } from '../../presenters/detail/order-detail-presenter';

/** CONTAINER del comprobante: /sales/orders/:id → httpResource del pedido. */
@Component({
  selector: 'app-order-detail-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, OrderDetailPresenter],
  template: `
    <a
      routerLink="/sales/orders"
      class="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-100"
    >
      ← Volver a pedidos
    </a>

    @if (order.isLoading() && !order.hasValue()) {
      <div
        class="h-72 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        role="status"
        aria-label="Cargando pedido"
      ></div>
    } @else if (orderError(); as error) {
      <div
        class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        role="alert"
      >
        <p class="font-semibold">{{ error }}</p>
        <button type="button" class="mt-2 text-sm font-semibold underline" (click)="order.reload()">
          Reintentar
        </button>
      </div>
    } @else if (order.hasValue()) {
      <app-order-detail-presenter [order]="order.value()" />
    }
  `,
})
export default class OrderDetailContainer {
  private readonly apiUrl = inject(API_URL);

  readonly id = input.required<string>();

  protected readonly order = httpResource<Order>(() => `${this.apiUrl}/orders/${this.id()}`);

  protected readonly orderError = computed(() =>
    this.order.error() ? errorMessage(this.order.error(), 'No se pudo cargar el pedido.') : null,
  );
}
