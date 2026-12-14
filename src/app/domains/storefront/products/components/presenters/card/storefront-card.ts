import { CurrencyPipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { StorefrontProduct } from '../../../models/storefront-product.model';
import { AvailabilityBadge } from '../availability/availability-badge';

/**
 * PRESENTER: tarjeta de producto de la tienda.
 * Es un <a> de verdad (href en el HTML del servidor): funciona aunque el JS no haya cargado
 * y Google puede seguir el enlace.
 *
 * Foto con NgOptimizedImage: srcset 400w/800w (el navegador elige según `sizes`),
 * width/height fijos (sin saltos de diseño) y carga diferida salvo `priority`.
 * alt="" porque el nombre ya está en el texto del enlace (evita que se lea dos veces).
 */
@Component({
  selector: 'app-storefront-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, NgOptimizedImage, RouterLink, AvailabilityBadge],
  template: `
    <a
      [routerLink]="['/tienda', product().slug]"
      class="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      @if (product().image; as image) {
        <img
          [ngSrc]="image"
          ngSrcset="400w, 800w"
          sizes="(min-width: 1280px) 270px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          width="800"
          height="600"
          [priority]="priority()"
          alt=""
          class="mb-4 aspect-[4/3] w-full rounded-lg bg-slate-100 object-cover dark:bg-slate-800"
        />
      } @else {
        <div
          class="mb-4 grid aspect-[4/3] place-items-center rounded-lg bg-gradient-to-br from-brand-50 to-slate-100 text-3xl font-bold text-brand-600/70 dark:from-slate-800 dark:to-slate-900 dark:text-brand-100/60"
          aria-hidden="true"
        >
          {{ initials() }}
        </div>
      }
      <p class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {{ product().category }}
      </p>
      <h3
        class="mt-1 flex-1 font-semibold group-hover:text-brand-600 dark:group-hover:text-brand-100"
      >
        {{ product().name }}
      </h3>
      <div class="mt-3 flex items-center justify-between gap-2">
        <span class="text-lg font-bold tabular-nums">{{ product().price | currency: 'USD' }}</span>
        <app-availability-badge [value]="product().availability" />
      </div>
    </a>
  `,
})
export class StorefrontCard {
  readonly product = input.required<StorefrontProduct>();
  /** true en las primeras tarjetas (visibles al cargar): la foto se pide primero y sin lazy */
  readonly priority = input(false);

  protected initials(): string {
    return this.product()
      .name.split(/\s+/)
      .filter((w) => /^\p{L}/u.test(w)) // solo palabras: "Cloro 1 galón" → CG
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }
}
