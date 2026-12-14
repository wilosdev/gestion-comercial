import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { API_URL } from '@core/api/config/api-url';
import { errorMessage } from '@core/api/functions';
import { HasUnsavedChanges } from '@core/guards/unsaved-changes.guard';
import { PageHeader } from '@shared/components/data-table';
import { ProductInput } from '../../../models/product-input.model';
import { Product } from '../../../models/product.model';
import { ProductsStore } from '../../../store/products-store';
import { SkuCheck } from '../../../utils/product-validators';
import { ProductFormPresenter } from '../../presenters/form/product-form-presenter';

/**
 * CONTAINER del formulario de producto. Una sola pantalla para dos rutas:
 *   /catalog/products/new        → crear  (sin id)
 *   /catalog/products/:id/edit   → editar (id viene de la ruta)
 *
 * Decide todo lo que no es "pintar": carga el producto, guarda con el store,
 * muestra el 409 en el campo SKU y avisa si se sale con cambios sin guardar.
 */
@Component({
  selector: 'app-product-form-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, PageHeader, ProductFormPresenter],
  templateUrl: './product-form-container.html',
})
export default class ProductFormContainer implements HasUnsavedChanges {
  private readonly apiUrl = inject(API_URL);
  private readonly router = inject(Router);
  private readonly alert = inject(AlertService);
  protected readonly store = inject(ProductsStore);

  /** Solo existe al editar (parámetro :id de la ruta) */
  readonly id = input<string>();
  protected readonly isEdit = computed(() => !!this.id());

  /** Al editar: el producto. Al crear: undefined = no pedir nada. */
  protected readonly product = httpResource<Product>(() =>
    this.id() ? `${this.apiUrl}/products/${this.id()}` : undefined,
  );
  protected readonly categories = httpResource<string[]>(() => `${this.apiUrl}/categories`, {
    defaultValue: [],
  });

  protected readonly productError = computed(() =>
    this.product.error()
      ? errorMessage(this.product.error(), 'No se pudo cargar el producto.')
      : null,
  );

  /** 409 del servidor, se muestra en el campo SKU */
  protected readonly skuError = signal<string | null>(null);
  private dirty = false;

  /** El validador asíncrono pregunta al store (excluye el producto que se edita) */
  protected readonly skuCheck: SkuCheck = (sku) => this.store.skuExists(sku, this.id());

  hasUnsavedChanges(): boolean {
    return this.dirty;
  }

  protected onDirtyChange(dirty: boolean): void {
    this.dirty = dirty;
  }

  protected save(input: ProductInput): void {
    const id = this.id();
    const request = id ? this.store.update(id, input) : this.store.create(input);
    this.skuError.set(null);

    request.subscribe({
      next: (saved) => {
        this.dirty = false; // ya no hay nada que perder: el guard no pregunta
        this.alert.success(id ? 'Producto actualizado' : 'Producto creado');
        this.router.navigate(['/catalog/products', saved.id]);
      },
      error: (err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 409) {
          this.skuError.set(errorMessage(err, 'El SKU ya está en uso.'));
        } else {
          this.alert.error(errorMessage(err, 'No se pudo guardar el producto.'));
        }
      },
    });
  }

  protected cancel(): void {
    const id = this.id();
    this.router.navigate(id ? ['/catalog/products', id] : ['/catalog/products']);
  }
}
