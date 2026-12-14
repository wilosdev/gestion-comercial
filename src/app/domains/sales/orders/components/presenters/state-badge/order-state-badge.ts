import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { OrderState } from '../../../models/order.model';

/** Estado del pedido en una píldora: verde "Confirmado", gris "Anulado". */
@Component({
  selector: 'app-order-state-badge',
  template: `
    @if (state() === 'confirmed') {
      <span
        class="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
        >Confirmado</span
      >
    } @else {
      <span
        class="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500 line-through dark:bg-slate-800 dark:text-slate-400"
        >Anulado</span
      >
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderStateBadge {
  readonly state = input.required<OrderState>();
}
