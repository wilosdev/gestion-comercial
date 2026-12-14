import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { API_URL } from '@core/api/config/api-url';
import { SeoService } from '@core/seo/seo.service';
import { SITE_URL } from '@core/seo/site.config';
import { StorefrontProduct } from '../../../models/storefront-product.model';
import { itemListJsonLd } from '../../../utils/storefront-seo';
import { StorefrontCard } from '../../presenters/card/storefront-card';

/**
 * CONTAINER de la tienda pública (/tienda?categoria=…). Se renderiza en el SERVIDOR:
 *  - httpResource pide los productos durante el SSR; con la hidratación, el navegador
 *    reutiliza esa respuesta (HTTP transfer cache) y NO la vuelve a pedir.
 *  - Los filtros de categoría son enlaces (<a href>), no botones: funcionan sin JavaScript
 *    y Google puede rastrearlos.
 *  - @defer (hydrate never): el bloque informativo del final se pinta en el servidor y
 *    nunca se hidrata (no tiene interacción: cero JavaScript para él).
 */
@Component({
  selector: 'app-storefront-list-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, StorefrontCard],
  template: `
    <section aria-labelledby="store-title">
      <h1 id="store-title" class="text-3xl font-bold tracking-tight">
        {{ categoria() ? categoria() : 'Nuestros productos' }}
      </h1>
      <p class="mt-2 text-slate-600 dark:text-slate-300">
        Abarrotes, bebidas, lácteos y limpieza para tu negocio. Precios en USD.
      </p>

      <nav class="mt-6 flex flex-wrap gap-2" aria-label="Categorías">
        <a
          routerLink="/tienda"
          [class]="chip(!categoria())"
          [attr.aria-current]="!categoria() ? 'page' : null"
          >Todas</a
        >
        @for (c of categories(); track c) {
          <a
            routerLink="/tienda"
            [queryParams]="{ categoria: c }"
            [class]="chip(categoria() === c)"
            [attr.aria-current]="categoria() === c ? 'page' : null"
            >{{ c }}</a
          >
        }
      </nav>

      @if (products.hasValue()) {
        <p class="mt-6 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
          {{ visible().length }} productos
        </p>
        <div class="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          @for (p of visible(); track p.slug; let i = $index) {
            <!-- Las primeras se ven al cargar: sus fotos con prioridad (LCP). Son 5 y no 4
                 porque en escritorio Chrome eligió como LCP la 1.ª de la 2.ª fila
                 (empate de tamaño por subpíxeles; lo avisa NG02955 en desarrollo). -->
            <app-storefront-card [product]="p" [priority]="i < 5" />
          }
        </div>
      } @else if (products.error()) {
        <p
          class="mt-8 rounded-xl bg-rose-50 p-6 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
          role="alert"
        >
          No pudimos cargar los productos.
          <button type="button" class="ml-2 font-semibold underline" (click)="products.reload()">
            Reintentar
          </button>
        </p>
      } @else {
        <div
          class="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          role="status"
          aria-label="Cargando productos"
        >
          @for (i of [1, 2, 3, 4]; track i) {
            <div class="h-72 animate-pulse rounded-xl bg-slate-200/60 dark:bg-slate-800"></div>
          }
        </div>
      }

      @defer (hydrate never) {
        <aside
          class="mt-12 grid gap-4 rounded-2xl bg-brand-50 p-6 text-sm sm:grid-cols-3 dark:bg-slate-900"
        >
          <div>
            <h2 class="font-semibold">Pedidos al por mayor</h2>
            <p class="mt-1 text-slate-600 dark:text-slate-300">
              Atendemos tiendas, minimarkets y restaurantes.
            </p>
          </div>
          <div>
            <h2 class="font-semibold">Entrega a domicilio</h2>
            <p class="mt-1 text-slate-600 dark:text-slate-300">
              Llevamos tu pedido directamente a tu local.
            </p>
          </div>
          <div>
            <h2 class="font-semibold">Facturación electrónica</h2>
            <p class="mt-1 text-slate-600 dark:text-slate-300">
              Con tu RUC, autorizada por el SRI.
            </p>
          </div>
        </aside>
      }
    </section>
  `,
})
export default class StorefrontListContainer {
  private readonly apiUrl = inject(API_URL);
  private readonly siteUrl = inject(SITE_URL);
  private readonly seo = inject(SeoService);

  /** ?categoria= de la URL (withComponentInputBinding) */
  readonly categoria = input<string>();

  /** Una sola petición: todos los productos activos; la categoría se filtra aquí */
  protected readonly products = httpResource<StorefrontProduct[]>(
    () => `${this.apiUrl}/storefront/products`,
  );

  protected readonly categories = computed(() =>
    this.products.hasValue()
      ? [...new Set(this.products.value().map((p) => p.category))].sort((a, b) =>
          a.localeCompare(b, 'es'),
        )
      : [],
  );

  protected readonly visible = computed(() => {
    if (!this.products.hasValue()) {
      return [];
    }
    const c = this.categoria();
    return c ? this.products.value().filter((p) => p.category === c) : this.products.value();
  });

  constructor() {
    // SEO: corre en el servidor antes de enviar el HTML (y en el navegador al navegar)
    effect(() => {
      const c = this.categoria();
      const items = this.visible();
      this.seo.update({
        title: c ? `${c} · Tienda` : 'Tienda',
        description: c
          ? `Productos de ${c} para tu negocio: precios en USD y disponibilidad al día.`
          : 'Catálogo de abarrotes, bebidas, lácteos y limpieza para tiendas y minimarkets en Ecuador. Precios en USD y disponibilidad al día.',
        path: c ? `/tienda?categoria=${encodeURIComponent(c)}` : '/tienda',
        jsonLd: items.length ? itemListJsonLd(items, this.siteUrl) : null,
      });
    });
  }

  protected chip(active: boolean): string {
    return active
      ? 'rounded-full bg-brand-600 px-4 py-1.5 text-sm font-medium text-white'
      : 'rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-600 hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300';
  }
}
