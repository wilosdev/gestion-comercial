import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Sort } from '@core/api/models/sort.model';
import { SortHeader } from '@shared/components/data-table';
import { AppDatePipe } from '@shared/pipes/app-date.pipe';
import { Movement } from '../../../models/movement.model';
import { MOVEMENT_TYPES } from '../../../utils/movement-types';
import { MovementTypeBadge } from '../type-badge/movement-type-badge';

/** PRESENTER del kardex. Solo input() y output(). */
@Component({
  selector: 'app-movement-list-presenter',
  imports: [AppDatePipe, SortHeader, MovementTypeBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto">
      <table class="w-full text-sm transition-opacity" [class.opacity-50]="loading()">
        <thead class="bg-slate-50 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
          <tr>
            <th class="px-4 py-3 text-left font-normal">
              <app-sort-header
                key="date"
                label="Fecha"
                [sort]="sort()"
                (sortChange)="sortChange.emit($event)"
              />
            </th>
            <th class="px-4 py-3 text-left font-normal">
              <app-sort-header
                key="productName"
                label="Producto"
                [sort]="sort()"
                (sortChange)="sortChange.emit($event)"
              />
            </th>
            <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">Tipo</th>
            <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
              Cantidad
            </th>
            <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
              Saldo
            </th>
            <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide">
              Motivo
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          @for (m of items(); track m.id) {
            <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <td class="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                {{ m.date | appDate }}
              </td>
              <td class="px-4 py-3">
                <button
                  type="button"
                  class="text-left font-medium hover:text-brand-600 hover:underline dark:hover:text-brand-100"
                  [attr.aria-label]="'Ver kardex de ' + m.productName"
                  (click)="product.emit(m.productId)"
                >
                  {{ m.productName }}
                </button>
                <span class="ml-1 font-mono text-xs text-slate-400">{{ m.sku }}</span>
              </td>
              <td class="px-4 py-3"><app-movement-type-badge [type]="m.type" /></td>
              <td
                class="px-4 py-3 text-right font-semibold tabular-nums"
                [class]="
                  sign(m) > 0
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-700 dark:text-rose-300'
                "
              >
                {{ sign(m) > 0 ? '+' : '−' }}{{ m.quantity }}
              </td>
              <td class="px-4 py-3 text-right tabular-nums">{{ m.stockAfter }}</td>
              <td class="px-4 py-3 text-slate-600 dark:text-slate-300">
                {{ m.reason }}
                @if (m.reference) {
                  <span class="ml-1 font-mono text-xs text-slate-400">{{ m.reference }}</span>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class MovementListPresenter {
  readonly items = input.required<Movement[]>();
  readonly loading = input(false);
  readonly sort = input.required<Sort>();

  readonly sortChange = output<string>();
  /** Filtrar el kardex por este producto */
  readonly product = output<string>();

  protected sign(m: Movement): number {
    return MOVEMENT_TYPES[m.type].sign;
  }
}
