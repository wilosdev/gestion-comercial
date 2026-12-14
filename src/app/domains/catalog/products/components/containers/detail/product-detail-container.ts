import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { API_URL } from '@core/api/config/api-url';
import { errorMessage } from '@core/api/functions';
import { Product } from '../../../models/product.model';
import { ProductDetailPresenter } from '../../presenters/detail/product-detail-presenter';
import { ProductRelatedContainer } from '../related/product-related-container';

/**
 * CONTAINER del detalle de producto: consultas DEPENDIENTES.
 *
 *   /catalog/products/:id → id() (input de la ruta) → product → related
 *
 *  - product (httpResource) se vuelve a pedir solo cuando cambia id().
 *  - related vive en ProductRelatedContainer: solo existe cuando product tiene valor
 *    (recibe la categoría como input) y se carga con @defer (on viewport).
 *  - hasValue() antes de value(): value() lanza error si el recurso está en estado de error.
 */
@Component({
  selector: 'app-product-detail-container',
  imports: [RouterLink, ProductDetailPresenter, ProductRelatedContainer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-detail-container.html',
})
export default class ProductDetailContainer {
  private readonly apiUrl = inject(API_URL);
  private readonly router = inject(Router);

  /** Viene del parámetro :id de la ruta (withComponentInputBinding) */
  readonly id = input.required<string>();

  protected readonly product = httpResource<Product>(() => `${this.apiUrl}/products/${this.id()}`);

  protected readonly productError = computed(() =>
    this.product.error()
      ? errorMessage(this.product.error(), 'No se pudo cargar el producto.')
      : null,
  );

  protected edit(product: Product): void {
    this.router.navigate(['/catalog/products', product.id, 'edit']);
  }
}
