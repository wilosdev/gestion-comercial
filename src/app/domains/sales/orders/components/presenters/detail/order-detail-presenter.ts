import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { AppDatePipe } from '@shared/pipes/app-date.pipe';
import { Order } from '../../../models/order.model';
import { IVA_RATE } from '../../../utils/order-calc';
import { OrderStateBadge } from '../state-badge/order-state-badge';

/** PRESENTER del comprobante de un pedido. Solo pinta. */
@Component({
  selector: 'app-order-detail-presenter',
  imports: [CurrencyPipe, AppDatePipe, OrderStateBadge],
  template: `
    <article
      class="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <header
        class="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 p-6 dark:border-slate-800"
      >
        <div>
          <p class="text-xs text-slate-500 dark:text-slate-400">{{ order().date | appDate }}</p>
          <h1 class="mt-1 font-mono text-2xl font-semibold">{{ order().number }}</h1>
          <p class="mt-1 text-sm">{{ order().customerName }}</p>
        </div>
        <app-order-state-badge [state]="order().state" />
      </header>

      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead
            class="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/50 dark:text-slate-400"
          >
            <tr>
              <th class="px-6 py-3 font-semibold">Producto</th>
              <th class="px-6 py-3 text-right font-semibold">Precio</th>
              <th class="px-6 py-3 text-right font-semibold">Cantidad</th>
              <th class="px-6 py-3 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            @for (l of order().lines; track l.productId) {
              <tr>
                <td class="px-6 py-3">
                  <span class="font-medium">{{ l.name }}</span>
                  <span class="ml-2 font-mono text-xs text-slate-400">{{ l.sku }}</span>
                </td>
                <td class="px-6 py-3 text-right tabular-nums">
                  {{ l.unitPrice | currency: 'USD' }}
                </td>
                <td class="px-6 py-3 text-right tabular-nums">{{ l.quantity }}</td>
                <td class="px-6 py-3 text-right font-medium tabular-nums">
                  {{ l.lineTotal | currency: 'USD' }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <footer
        class="flex flex-wrap justify-between gap-6 border-t border-slate-200 p-6 dark:border-slate-800"
      >
        <p class="max-w-sm text-sm text-slate-500 dark:text-slate-400">
          @if (order().notes) {
            <span class="font-medium text-slate-700 dark:text-slate-300">Notas:</span>
            {{ order().notes }}
          }
        </p>
        <dl class="w-64 space-y-1.5 text-sm">
          <div class="flex justify-between">
            <dt class="text-slate-500 dark:text-slate-400">Subtotal</dt>
            <dd class="tabular-nums">{{ order().subtotal | currency: 'USD' }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-slate-500 dark:text-slate-400">IVA {{ ivaPercent }} %</dt>
            <dd class="tabular-nums">{{ order().tax | currency: 'USD' }}</dd>
          </div>
          <div
            class="flex justify-between border-t border-slate-100 pt-2 text-base font-semibold dark:border-slate-800"
          >
            <dt>Total</dt>
            <dd class="tabular-nums">{{ order().total | currency: 'USD' }}</dd>
          </div>
        </dl>
      </footer>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderDetailPresenter {
  readonly order = input.required<Order>();
  protected readonly ivaPercent = IVA_RATE * 100;
}
