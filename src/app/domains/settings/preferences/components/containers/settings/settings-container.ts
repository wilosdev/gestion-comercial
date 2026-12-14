import { ChangeDetectionStrategy, Component, VERSION, signal } from '@angular/core';

import { MOCK_CONFIG, updateMockConfig } from '@core/mock/api/constants/constants';
import { IVA_RATE } from '@domains/sales';
import { PageHeader } from '@shared/components/data-table';
import { LOW_STOCK_THRESHOLD } from '@shared/components/stock-badge/stock-badge';
import { BusinessParams, DemoSettings } from '../../../models/demo-settings.model';
import { BusinessParamsView } from '../../presenters/business-params/business-params';
import { DemoSettingsForm } from '../../presenters/demo-settings/demo-settings-form';

/**
 * CONTAINER de Configuración (/settings):
 *  - Modo demostración: aplica en caliente las opciones de la API simulada y las recuerda
 *    (localStorage), así en la sustentación se muestran errores y cargas lentas a voluntad.
 *  - Parámetros del negocio (solo lectura) y datos técnicos de la versión.
 */
@Component({
  selector: 'app-settings-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeader, DemoSettingsForm, BusinessParamsView],
  template: `
    <app-page-header
      title="Configuración"
      subtitle="Preferencias del sistema y modo demostración."
    />

    <div class="grid max-w-4xl gap-6">
      <section
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        aria-labelledby="demo-title"
      >
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="demo-title" class="text-base font-semibold">Modo demostración</h2>
          @if (saved()) {
            <span class="text-sm text-emerald-600 dark:text-emerald-400" role="status"
              >Guardado</span
            >
          }
        </div>
        <app-demo-settings-form [settings]="demo()" (changed)="update($event)" />
        <p
          class="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400"
        >
          Afecta solo a la API simulada de este navegador. Los datos de ejemplo vuelven a su estado
          inicial al recargar la página.
        </p>
      </section>

      <section
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        aria-labelledby="business-title"
      >
        <h2 id="business-title" class="mb-4 text-base font-semibold">Parámetros del negocio</h2>
        <app-business-params [params]="business" />
      </section>

      <section
        class="rounded-xl border border-slate-200 bg-white p-6 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900"
        aria-labelledby="about-title"
      >
        <h2 id="about-title" class="mb-3 text-base font-semibold">Acerca de</h2>
        <p>Gestión Comercial · Angular {{ angularVersion }}</p>
        <p class="mt-1 text-slate-500 dark:text-slate-400">
          Panel renderizado en el navegador (CSR) · Tienda pública con SSR · API simulada en memoria
        </p>
      </section>
    </div>
  `,
})
export default class SettingsContainer {
  protected readonly angularVersion = VERSION.full;
  protected readonly demo = signal<DemoSettings>({ ...MOCK_CONFIG });
  protected readonly saved = signal(false);

  protected readonly business: BusinessParams = {
    country: 'Ecuador',
    currency: 'Dólar estadounidense (USD)',
    ivaPercent: IVA_RATE * 100,
    lowStockThreshold: LOW_STOCK_THRESHOLD,
  };

  protected update(changes: Partial<DemoSettings>): void {
    this.demo.set(updateMockConfig(changes));
    this.saved.set(true);
  }
}
