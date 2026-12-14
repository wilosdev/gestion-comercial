import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { BusinessParams } from '../../../models/demo-settings.model';

/** PRESENTER: parámetros del negocio (solo lectura). */
@Component({
  selector: 'app-business-params',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl class="grid gap-4 sm:grid-cols-2">
      <div>
        <dt class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          País
        </dt>
        <dd class="mt-1 font-medium">{{ params().country }}</dd>
      </div>
      <div>
        <dt class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Moneda
        </dt>
        <dd class="mt-1 font-medium">{{ params().currency }}</dd>
      </div>
      <div>
        <dt class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          IVA
        </dt>
        <dd class="mt-1 font-medium">{{ params().ivaPercent }} %</dd>
      </div>
      <div>
        <dt class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Stock bajo
        </dt>
        <dd class="mt-1 font-medium">menos de {{ params().lowStockThreshold }} unidades</dd>
      </div>
    </dl>
  `,
})
export class BusinessParamsView {
  readonly params = input.required<BusinessParams>();
}
