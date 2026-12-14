import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { TopProduct } from '../../../models/dashboard-summary.model';

/** PRESENTER: productos más vendidos (unidades) con barra proporcional. */
@Component({
  selector: 'app-top-products',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe],
  template: `
    <ol class="space-y-3">
      @for (p of rows(); track p.productId; let i = $index) {
        <li>
          <div class="flex items-baseline justify-between gap-2 text-sm">
            <span class="truncate"
              ><span class="mr-1 text-slate-400">{{ i + 1 }}.</span>{{ p.name }}</span
            >
            <span class="shrink-0 tabular-nums text-slate-500 dark:text-slate-400"
              >{{ p.units }} u.</span
            >
          </div>
          <div class="mt-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
            <div class="h-full rounded-full bg-brand-600" [style.width.%]="p.percent"></div>
          </div>
          <p class="mt-0.5 text-xs text-slate-400">{{ p.revenue | currency: 'USD' }}</p>
        </li>
      } @empty {
        <li class="text-sm text-slate-500">Sin ventas en los últimos 30 días.</li>
      }
    </ol>
  `,
})
export class TopProducts {
  readonly products = input.required<TopProduct[]>();

  protected readonly rows = computed(() => {
    const max = Math.max(1, ...this.products().map((p) => p.units));
    return this.products().map((p) => ({ ...p, percent: Math.round((p.units / max) * 100) }));
  });
}
