import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AppDatePipe } from '@shared/pipes/app-date.pipe';
import { RecentOrder } from '../../../models/dashboard-summary.model';

/** PRESENTER: últimos pedidos, cada uno enlaza a su comprobante. */
@Component({
  selector: 'app-recent-orders',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, AppDatePipe, RouterLink],
  template: `
    <ul class="divide-y divide-slate-100 dark:divide-slate-800">
      @for (o of orders(); track o.id) {
        <li>
          <a
            [routerLink]="['/sales/orders', o.id]"
            class="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-medium">{{ o.customerName }}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                <span class="font-mono">{{ o.number }}</span> ·
                {{ o.date | appDate: 'dd/MM HH:mm' }}
              </p>
            </div>
            <div class="shrink-0 text-right">
              <p
                class="text-sm font-semibold tabular-nums"
                [class.line-through]="o.state === 'cancelled'"
                [class.text-slate-400]="o.state === 'cancelled'"
              >
                {{ o.total | currency: 'USD' }}
              </p>
              @if (o.state === 'cancelled') {
                <p class="text-xs text-slate-400">Anulado</p>
              }
            </div>
          </a>
        </li>
      } @empty {
        <li class="px-5 py-6 text-center text-sm text-slate-500">Aún no hay pedidos.</li>
      }
    </ul>
  `,
})
export class RecentOrders {
  readonly orders = input.required<RecentOrder[]>();
}
