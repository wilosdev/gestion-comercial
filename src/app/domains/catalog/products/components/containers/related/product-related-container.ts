import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';

import { API_URL } from '@core/api/config/api-url';
import { errorMessage } from '@core/api/functions';
import { Page } from '@core/api/models/page.model';
import { Product } from '../../../models/product.model';
import { ProductCardPresenter } from '../../presenters/card/product-card-presenter';

/** Cuántos productos de la misma categoría se muestran como relacionados. */
const RELATED_LIMIT = 4;

/**
 * CONTAINER hijo: "Más productos de <categoría>".
 * Vive en su propio componente para que el detalle lo cargue con @defer (on viewport):
 * su código y su petición HTTP solo ocurren cuando el usuario baja hasta esta sección.
 */
@Component({
  selector: 'app-product-related-container',
  imports: [ProductCardPresenter],
  template: `
    @if (related.isLoading()) {
      <p class="p-6 text-sm text-slate-400" role="status">Cargando relacionados…</p>
    } @else if (relatedError(); as error) {
      <div
        class="flex items-center justify-between gap-3 p-6 text-sm text-rose-700 dark:text-rose-300"
        role="alert"
      >
        {{ error }}
        <button type="button" class="font-semibold underline" (click)="related.reload()">
          Reintentar
        </button>
      </div>
    } @else if (items().length) {
      <app-product-card-presenter [items]="items()" [showActions]="false" (view)="open($event)" />
    } @else {
      <p class="p-6 text-sm text-slate-500 dark:text-slate-400">
        No hay otros productos en esta categoría.
      </p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductRelatedContainer {
  private readonly apiUrl = inject(API_URL);
  private readonly router = inject(Router);

  readonly category = input.required<string>();
  /** El producto que se está viendo (no se lista a sí mismo) */
  readonly excludeId = input.required<string>();

  protected readonly related = httpResource<Page<Product>>(() => ({
    url: `${this.apiUrl}/products`,
    params: {
      category: this.category(),
      sort: 'name',
      dir: 'asc',
      page: 1,
      pageSize: RELATED_LIMIT + 1, // +1 porque el propio producto viene en la lista
    },
  }));

  protected readonly items = computed(() =>
    this.related.hasValue()
      ? this.related
          .value()
          .items.filter((p) => p.id !== this.excludeId())
          .slice(0, RELATED_LIMIT)
      : [],
  );

  protected readonly relatedError = computed(() =>
    this.related.error()
      ? errorMessage(this.related.error(), 'No se pudieron cargar los relacionados.')
      : null,
  );

  protected open(product: Product): void {
    this.router.navigate(['/catalog/products', product.id]);
  }
}
