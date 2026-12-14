import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { MovementType } from '../../../models/movement.model';
import { MOVEMENT_TYPES } from '../../../utils/movement-types';

/** Tipo de movimiento: verde si entra, rojo si sale. */
@Component({
  selector: 'app-movement-type-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold"
      [class]="classes()"
    >
      {{ info().label }}
    </span>
  `,
})
export class MovementTypeBadge {
  readonly type = input.required<MovementType>();
  protected readonly info = computed(() => MOVEMENT_TYPES[this.type()]);
  protected readonly classes = computed(() =>
    this.info().sign > 0
      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
      : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  );
}
