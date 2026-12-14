import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { Availability } from '../../../models/storefront-product.model';
import { AVAILABILITY_LABEL } from '../../../utils/storefront-seo';

/** Disponible (verde) · Últimas unidades (ámbar) · Agotado (gris). */
@Component({
  selector: 'app-availability-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span
    class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold"
    [class]="classes()"
    >{{ label() }}</span
  >`,
})
export class AvailabilityBadge {
  readonly value = input.required<Availability>();
  protected readonly label = computed(() => AVAILABILITY_LABEL[this.value()]);
  protected readonly classes = computed(
    () =>
      ({
        'in-stock': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
        'low-stock': 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
        'out-of-stock': 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
      })[this.value()],
  );
}
