import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { DemoSettings } from '../../../models/demo-settings.model';

/**
 * PRESENTER: opciones del modo demostración. Cada cambio se emite al momento
 * (no hay botón "Guardar": son interruptores, como en la configuración de un teléfono).
 */
@Component({
  selector: 'app-demo-settings-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset>
      <legend class="text-sm font-medium">Fallos de red simulados</legend>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
        El listado de productos responde <strong>503 «No disponible»</strong> al azar. Sirve para
        mostrar los reintentos automáticos (consola: <code class="text-xs">[retry]</code>) y los
        mensajes de error con «Reintentar».
      </p>
      <div class="mt-3 grid gap-2 sm:grid-cols-3">
        @for (o of failOptions; track o.value) {
          <label class="field-choice">
            <input
              type="radio"
              name="failRate"
              class="accent-brand-600"
              [id]="'fail-' + o.id"
              [checked]="settings().failRate === o.value"
              (change)="changed.emit({ failRate: o.value })"
            />
            <span>
              <span class="block font-medium">{{ o.label }}</span>
              <span class="block text-xs text-slate-500 dark:text-slate-400">{{ o.hint }}</span>
            </span>
          </label>
        }
      </div>
    </fieldset>

    <fieldset class="mt-6">
      <legend class="text-sm font-medium">Velocidad de la red</legend>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Tiempo que tarda cada respuesta. «Lenta» deja ver los esqueletos de carga y los estados
        «Guardando…».
      </p>
      <div class="mt-3 grid gap-2 sm:grid-cols-3">
        @for (o of latencyOptions; track o.value) {
          <label class="field-choice">
            <input
              type="radio"
              name="latency"
              class="accent-brand-600"
              [id]="'latency-' + o.id"
              [checked]="settings().latencyMs === o.value"
              (change)="changed.emit({ latencyMs: o.value })"
            />
            <span>
              <span class="block font-medium">{{ o.label }}</span>
              <span class="block text-xs text-slate-500 dark:text-slate-400">{{ o.hint }}</span>
            </span>
          </label>
        }
      </div>
    </fieldset>
  `,
})
export class DemoSettingsForm {
  readonly settings = input.required<DemoSettings>();
  readonly changed = output<Partial<DemoSettings>>();

  protected readonly failOptions = [
    { id: 'off', value: 0, label: 'Desactivados', hint: 'Todo responde bien' },
    { id: 'some', value: 0.3, label: 'Ocasionales', hint: '30 %: casi siempre se recupera solo' },
    { id: 'often', value: 0.7, label: 'Frecuentes', hint: '70 %: a veces se ve el error' },
  ];

  protected readonly latencyOptions = [
    { id: 'fast', value: 0, label: 'Instantánea', hint: '0 ms' },
    { id: 'normal', value: 350, label: 'Normal', hint: '350 ms' },
    { id: 'slow', value: 1500, label: 'Lenta', hint: '1,5 s' },
  ];
}
