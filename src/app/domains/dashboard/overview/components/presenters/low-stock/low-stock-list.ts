import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { StockBadge } from '@shared/components/stock-badge/stock-badge';
import { LowStockItem } from '../../../models/dashboard-summary.model';

/** PRESENTER: productos por reponer, con acceso directo a "registrar compra". */
@Component({
  selector: 'app-low-stock-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, StockBadge],
  template: `
    <ul class="divide-y divide-slate-100 dark:divide-slate-800">
      @for (p of items(); track p.productId) {
        <li class="flex items-center justify-between gap-3 px-5 py-3">
          <div class="min-w-0">
            <p class="truncate text-sm font-medium">{{ p.name }}</p>
            <p class="font-mono text-xs text-slate-400">{{ p.sku }}</p>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <app-stock-badge [stock]="p.stock" />
            <a
              routerLink="/inventory/movements/new"
              [queryParams]="{ productId: p.productId }"
              class="rounded-lg px-2 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-100 dark:hover:bg-slate-800"
              [attr.aria-label]="'Reponer ' + p.name"
              >Reponer</a
            >
          </div>
        </li>
      } @empty {
        <li class="px-5 py-6 text-center text-sm text-slate-500">
          Todo el inventario está sobre el mínimo.
        </li>
      }
    </ul>
  `,
})
export class LowStockList {
  readonly items = input.required<LowStockItem[]>();
}
