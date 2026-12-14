import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { DailySales } from '../../../models/dashboard-summary.model';
import { barHeights } from '../../../utils/dashboard-calc';

const dayLabel = new Intl.DateTimeFormat('es-EC', {
  weekday: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

/**
 * PRESENTER: ventas de los últimos 14 días en barras (solo CSS, sin librería de gráficos).
 * Accesible: cada barra tiene su etiqueta y hay una tabla oculta para lectores de pantalla.
 */
@Component({
  selector: 'app-sales-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe],
  template: `
    <div class="flex h-56 items-end gap-1 sm:gap-2" aria-hidden="true">
      @for (bar of bars(); track bar.date) {
        <div class="group relative flex h-full min-w-0 flex-1 flex-col justify-end">
          <div
            class="w-full rounded-t-md transition-colors"
            [class]="
              bar.total
                ? 'bg-brand-600/80 group-hover:bg-brand-600'
                : 'bg-slate-200 dark:bg-slate-800'
            "
            [style.height.%]="bar.height || 1"
            [attr.title]="
              bar.label + ': ' + (bar.total | currency: 'USD') + ' · ' + bar.orders + ' pedido(s)'
            "
          ></div>
        </div>
      }
    </div>
    <div class="mt-2 flex gap-1 sm:gap-2" aria-hidden="true">
      @for (bar of bars(); track bar.date; let i = $index) {
        <span
          class="min-w-0 flex-1 whitespace-nowrap text-center text-[10px] text-slate-400"
          [class.invisible]="i % 2 === 1"
          [class.max-sm:invisible]="i % 4 !== 0"
        >
          {{ bar.label }}
        </span>
      }
    </div>

    <table class="sr-only">
      <caption>
        Ventas por día, últimos 14 días
      </caption>
      <tr>
        <th>Día</th>
        <th>Ventas</th>
        <th>Pedidos</th>
      </tr>
      @for (bar of bars(); track bar.date) {
        <tr>
          <td>{{ bar.label }}</td>
          <td>{{ bar.total | currency: 'USD' }}</td>
          <td>{{ bar.orders }}</td>
        </tr>
      }
    </table>
  `,
})
export class SalesChart {
  readonly days = input.required<DailySales[]>();

  protected readonly bars = computed(() => {
    const heights = barHeights(this.days().map((d) => d.total));
    return this.days().map((d, i) => ({
      ...d,
      height: heights[i],
      label: dayLabel.format(new Date(d.date + 'T00:00:00Z')),
    }));
  });
}
