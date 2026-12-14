import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Sort } from '@core/api/models/sort.model';
import { SortHeader } from '@shared/components/data-table';
import { StockBadge } from '@shared/components/stock-badge/stock-badge';
import { StockItem } from '../../../models/stock-item.model';

interface StockColumn {
  key: keyof StockItem;
  label: string;
  right?: boolean;
}

/** PRESENTER de la tabla de existencias. Solo input() y output(). */
@Component({
  selector: 'app-stock-list-presenter',
  imports: [CurrencyPipe, SortHeader, StockBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto">
      <table class="w-full text-sm transition-opacity" [class.opacity-50]="loading()">
        <thead class="bg-slate-50 text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
          <tr>
            @for (col of columns; track col.key) {
              <th
                class="px-4 py-3 font-normal"
                [class.text-right]="col.right"
                [class.text-left]="!col.right"
              >
                <app-sort-header
                  [key]="col.key"
                  [label]="col.label"
                  [sort]="sort()"
                  (sortChange)="sortChange.emit($event)"
                />
              </th>
            }
            <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
              Valor
            </th>
            <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          @for (item of items(); track item.id) {
            <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <td class="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                {{ item.sku }}
              </td>
              <td class="px-4 py-3 font-medium">
                {{ item.name }}
                @if (item.state === 'inactive') {
                  <span class="ml-1 text-xs font-normal text-slate-400">(inactivo)</span>
                }
              </td>
              <td class="px-4 py-3 text-slate-600 dark:text-slate-300">{{ item.category }}</td>
              <td class="px-4 py-3 text-right"><app-stock-badge [stock]="item.stock" /></td>
              <td class="px-4 py-3 text-right tabular-nums">{{ item.price | currency: 'USD' }}</td>
              <td class="px-4 py-3 text-right font-medium tabular-nums">
                {{ item.price * item.stock | currency: 'USD' }}
              </td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-1">
                  <button
                    type="button"
                    class="rounded-lg px-2 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-100 dark:hover:bg-slate-800"
                    [attr.aria-label]="'Registrar movimiento de ' + item.name"
                    (click)="move.emit(item)"
                  >
                    + Movimiento
                  </button>
                  <button
                    type="button"
                    class="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    [attr.aria-label]="'Ver kardex de ' + item.name"
                    (click)="kardex.emit(item)"
                  >
                    Kardex
                  </button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class StockListPresenter {
  readonly items = input.required<StockItem[]>();
  readonly loading = input(false);
  readonly sort = input.required<Sort>();

  readonly sortChange = output<string>();
  /** Registrar una entrada o ajuste de este producto */
  readonly move = output<StockItem>();
  /** Ver el historial de movimientos de este producto */
  readonly kardex = output<StockItem>();

  protected readonly columns: StockColumn[] = [
    { key: 'sku', label: 'SKU' },
    { key: 'name', label: 'Producto' },
    { key: 'category', label: 'Categoría' },
    { key: 'stock', label: 'Stock', right: true },
    { key: 'price', label: 'Precio', right: true },
  ];
}
