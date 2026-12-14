import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Icon } from '@shared/components/icon/icon';
import { Product } from '../../../models/product.model';
import { StockBadge } from '@shared/components/stock-badge/stock-badge';

/** PRESENTER de la ficha de un producto. Solo pinta y emite. */
@Component({
  selector: 'app-product-detail-presenter',
  imports: [CurrencyPipe, Icon, StockBadge],
  template: `
    <article
      class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="font-mono text-xs text-slate-500 dark:text-slate-400">{{ product().sku }}</p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight">{{ product().name }}</h1>
          <span
            class="mt-2 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            {{ product().category }}
          </span>
        </div>
        <button
          type="button"
          (click)="edit.emit(product())"
          class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <app-icon name="pencil" class="size-4" /> Editar
        </button>
      </div>

      <dl class="mt-6 grid gap-4 sm:grid-cols-3">
        <div class="rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50">
          <dt class="text-xs text-slate-500 dark:text-slate-400">Precio</dt>
          <dd class="mt-1 text-xl font-semibold tabular-nums">
            {{ product().price | currency: 'USD' }}
          </dd>
        </div>
        <div class="rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50">
          <dt class="text-xs text-slate-500 dark:text-slate-400">Stock</dt>
          <dd class="mt-1"><app-stock-badge [stock]="product().stock" /></dd>
        </div>
        <div class="rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50">
          <dt class="text-xs text-slate-500 dark:text-slate-400">Estado</dt>
          <dd class="mt-1 text-sm font-medium capitalize">
            {{ product().state === 'active' ? 'Activo' : 'Inactivo' }}
          </dd>
        </div>
      </dl>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetailPresenter {
  readonly product = input.required<Product>();
  readonly edit = output<Product>();
}
