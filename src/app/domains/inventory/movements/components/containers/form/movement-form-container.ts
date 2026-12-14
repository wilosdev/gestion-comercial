import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { errorMessage } from '@core/api/functions';
import { HasUnsavedChanges } from '@core/guards/unsaved-changes.guard';
import { ProductService } from '@domains/catalog';
import { PageHeader } from '@shared/components/data-table';
import { MovementInput } from '../../../models/movement-input.model';
import { MovementProduct } from '../../../models/movement-product.model';
import { MovementsStore } from '../../../store/movements-store';
import { MovementFormPresenter } from '../../presenters/form/movement-form-presenter';

/**
 * CONTAINER de "Registrar movimiento" (/inventory/movements/new?productId=…).
 *  - Productos con rxResource desde la API pública de catalog (siempre frescos: sin caché).
 *  - Guarda con MovementsStore; 409 = el stock cambió (otro pedido): muestra el error y recarga.
 *  - Al registrar: invalida la caché de catálogo y abre el kardex de ese producto.
 */
@Component({
  selector: 'app-movement-form-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, PageHeader, MovementFormPresenter],
  template: `
    <a
      routerLink="/inventory/stock"
      class="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-100"
    >
      ← Volver a existencias
    </a>
    <app-page-header
      title="Registrar movimiento"
      subtitle="Entradas por compra y ajustes de inventario."
    />

    <div class="max-w-3xl">
      @if (products.error()) {
        <div
          class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          role="alert"
        >
          <p class="font-semibold">No se pudieron cargar los productos.</p>
          <button
            type="button"
            class="mt-2 text-sm font-semibold underline"
            (click)="products.reload()"
          >
            Reintentar
          </button>
        </div>
      } @else if (products.isLoading() && !products.value().length) {
        <div
          class="h-96 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          role="status"
          aria-label="Cargando productos"
        ></div>
      } @else {
        <app-movement-form-presenter
          [products]="activeProducts()"
          [productId]="productId()"
          [saving]="store.saving()"
          [serverError]="serverError()"
          (save)="save($event)"
          (cancelled)="cancel()"
          (dirtyChange)="dirty = $event"
        />
      }
    </div>
  `,
})
export default class MovementFormContainer implements HasUnsavedChanges {
  private readonly router = inject(Router);
  private readonly alert = inject(AlertService);
  private readonly productService = inject(ProductService);
  protected readonly store = inject(MovementsStore);

  /** ?productId= (withComponentInputBinding también enlaza query params) */
  readonly productId = input<string>();

  protected readonly products = rxResource<(MovementProduct & { state?: string })[], void>({
    stream: () => {
      this.productService.invalidateCache(); // el stock pudo cambiar: no usar la caché
      return this.productService.listAll('name');
    },
    defaultValue: [],
  });
  protected readonly activeProducts = computed(() =>
    this.products.value().filter((p) => p.state !== 'inactive'),
  );

  protected readonly serverError = signal<string | null>(null);
  protected dirty = false;

  hasUnsavedChanges(): boolean {
    return this.dirty;
  }

  protected save(input: MovementInput): void {
    this.serverError.set(null);
    this.store.create(input).subscribe({
      next: (movement) => {
        this.dirty = false;
        this.productService.invalidateCache();
        this.alert.success(
          `Movimiento registrado: ${movement.productName} queda con ${movement.stockAfter}`,
        );
        this.router.navigate(['/inventory/movements'], {
          queryParams: { productId: movement.productId },
        });
      },
      error: (err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 409) {
          this.serverError.set(errorMessage(err, 'El stock cambió. Revisa la cantidad.'));
          this.products.reload();
        } else {
          this.alert.error(errorMessage(err, 'No se pudo registrar el movimiento.'));
        }
      },
    });
  }

  protected cancel(): void {
    this.router.navigate(['/inventory/stock']);
  }
}
