import { HttpErrorResponse, httpResource } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  RESPONSE_INIT,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { API_URL } from '@core/api/config/api-url';
import { SeoService } from '@core/seo/seo.service';
import { SITE_URL } from '@core/seo/site.config';
import { StorefrontDetail } from '../../../models/storefront-product.model';
import {
  productDescription,
  productImageUrl,
  productJsonLd,
  productPath,
} from '../../../utils/storefront-seo';
import { StorefrontCard } from '../../presenters/card/storefront-card';
import { StorefrontDetailPresenter } from '../../presenters/detail/storefront-detail-presenter';

/**
 * CONTAINER de la ficha pública (/tienda/:slug). Renderizado en el SERVIDOR:
 *  - title, description, canonical y JSON-LD Product (precio USD y disponibilidad).
 *  - Producto inexistente → HTTP 404 de verdad (RESPONSE_INIT) + "noindex".
 *  - Relacionados con @defer (hydrate on viewport): llegan en el HTML del servidor
 *    pero su JavaScript se activa recién cuando el usuario baja hasta ellos.
 */
@Component({
  selector: 'app-storefront-detail-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, StorefrontDetailPresenter, StorefrontCard],
  template: `
    <nav class="mb-6 text-sm text-slate-500 dark:text-slate-400" aria-label="Migas de pan">
      <a routerLink="/tienda" class="hover:text-brand-600 hover:underline">Tienda</a>
      @if (detail.hasValue()) {
        <span aria-hidden="true"> / </span>
        <a
          routerLink="/tienda"
          [queryParams]="{ categoria: detail.value().product.category }"
          class="hover:text-brand-600 hover:underline"
          >{{ detail.value().product.category }}</a
        >
      }
    </nav>

    @if (detail.hasValue()) {
      <app-storefront-detail-presenter [product]="detail.value().product" />

      @if (detail.value().related.length) {
        <section class="mt-12" aria-labelledby="related-title">
          <h2 id="related-title" class="text-xl font-semibold">
            También en {{ detail.value().product.category }}
          </h2>
          @defer (hydrate on viewport) {
            <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              @for (p of detail.value().related; track p.slug) {
                <app-storefront-card [product]="p" />
              }
            </div>
          }
        </section>
      }
    } @else if (notFound()) {
      <section
        class="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900"
      >
        <h1 class="text-2xl font-bold">Producto no encontrado</h1>
        <p class="mt-2 text-slate-600 dark:text-slate-300">Puede que ya no esté disponible.</p>
        <a
          routerLink="/tienda"
          class="mt-6 inline-block font-semibold text-brand-600 hover:underline"
          >Ver todos los productos</a
        >
      </section>
    } @else if (detail.error()) {
      <p
        class="rounded-xl bg-rose-50 p-6 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
        role="alert"
      >
        No pudimos cargar el producto.
        <button type="button" class="ml-2 font-semibold underline" (click)="detail.reload()">
          Reintentar
        </button>
      </p>
    } @else {
      <div
        class="h-96 animate-pulse rounded-2xl bg-slate-200/60 dark:bg-slate-800"
        role="status"
        aria-label="Cargando producto"
      ></div>
    }
  `,
})
export default class StorefrontDetailContainer {
  private readonly apiUrl = inject(API_URL);
  private readonly siteUrl = inject(SITE_URL);
  private readonly seo = inject(SeoService);
  /** Solo existe en el servidor: permite responder 404 en vez de 200 */
  private readonly responseInit = inject(RESPONSE_INIT, { optional: true });

  readonly slug = input.required<string>();

  protected readonly detail = httpResource<StorefrontDetail>(
    () => `${this.apiUrl}/storefront/products/${encodeURIComponent(this.slug())}`,
  );

  protected readonly notFound = computed(() => {
    const error = this.detail.error();
    return error instanceof HttpErrorResponse && error.status === 404;
  });

  constructor() {
    effect(() => {
      if (this.detail.hasValue()) {
        const p = this.detail.value().product;
        this.seo.update({
          title: p.name,
          description: productDescription(p),
          path: productPath(p.slug),
          image: productImageUrl(p, this.siteUrl),
          jsonLd: productJsonLd(p, this.siteUrl),
        });
      } else if (this.notFound()) {
        this.seo.setTitle('Producto no encontrado · Gestión Comercial');
        this.seo.noIndex();
        if (this.responseInit) {
          this.responseInit.status = 404;
        }
      }
    });
  }
}
