import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { StorefrontProduct } from '../../../models/storefront-product.model';
import { AvailabilityBadge } from '../availability/availability-badge';

/** PRESENTER: ficha pública del producto. Un solo <h1> por página (SEO y accesibilidad). */
@Component({
  selector: 'app-storefront-detail-presenter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, NgOptimizedImage, AvailabilityBadge],
  template: `
    <article
      class="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
    >
      <!-- priority: es la imagen principal (LCP). En SSR, Angular agrega <link rel="preload"> -->
      @if (product().image; as image) {
        <img
          [ngSrc]="image"
          ngSrcset="400w, 800w"
          sizes="(min-width: 1152px) 520px, (min-width: 768px) 45vw, 100vw"
          width="800"
          height="600"
          priority
          [alt]="product().name"
          class="aspect-[4/3] w-full rounded-xl bg-slate-100 object-cover dark:bg-slate-800"
        />
      } @else {
        <div
          class="grid aspect-[4/3] place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-slate-100 text-6xl font-bold text-brand-600/70 dark:from-slate-800 dark:to-slate-900 dark:text-brand-100/60"
          aria-hidden="true"
        >
          {{ product().name.slice(0, 1) }}
        </div>
      }
      <div class="flex flex-col">
        <p class="text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {{ product().category }}
        </p>
        <h1 class="mt-2 text-3xl font-bold tracking-tight">{{ product().name }}</h1>
        <p class="mt-1 font-mono text-xs text-slate-400">Código {{ product().sku }}</p>
        <p class="mt-6 text-4xl font-bold tabular-nums">{{ product().price | currency: 'USD' }}</p>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Precio por unidad, IVA no incluido.
        </p>
        <div class="mt-4"><app-availability-badge [value]="product().availability" /></div>
        <p class="mt-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Para pedidos al por mayor, comunícate con nuestro equipo de ventas: preparamos tu pedido y
          te lo entregamos en tu local.
        </p>
      </div>
    </article>
  `,
})
export class StorefrontDetailPresenter {
  readonly product = input.required<StorefrontProduct>();
}
