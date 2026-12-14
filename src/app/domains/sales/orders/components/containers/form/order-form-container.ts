import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { errorMessage } from '@core/api/functions';
import { HasUnsavedChanges } from '@core/guards/unsaved-changes.guard';
import { ProductService } from '@domains/catalog';
import { CustomerService } from '@domains/sales';
import { PageHeader } from '@shared/components/data-table';
import { OrderInput } from '../../../models/order-input.model';
import { OrderCustomer, OrderProduct } from '../../../models/order-product.model';
import { OrdersStore } from '../../../store/orders-store';
import { OrderFormPresenter } from '../../presenters/form/order-form-presenter';

/**
 * CONTAINER del formulario de pedido (/sales/orders/new).
 *
 *  - Trae clientes (sales) y productos (catalog, por su API pública) con rxResource.
 *  - Registra con OrdersStore; el servidor valida stock y calcula totales.
 *  - 409 (stock insuficiente): muestra el mensaje y RECARGA los productos para ver el stock real.
 *  - Éxito: invalida la caché de productos (el stock cambió), toast y abre el comprobante.
 */
@Component({
  selector: 'app-order-form-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, PageHeader, OrderFormPresenter],
  templateUrl: './order-form-container.html',
})
export default class OrderFormContainer implements HasUnsavedChanges {
  private readonly router = inject(Router);
  private readonly alert = inject(AlertService);
  private readonly productService = inject(ProductService);
  private readonly customerService = inject(CustomerService);
  protected readonly store = inject(OrdersStore);

  /** rxResource: como httpResource pero a partir de un Observable (aquí, el servicio con caché) */
  protected readonly products = rxResource<OrderProduct[], void>({
    stream: () => this.productService.listAll('name'),
    defaultValue: [],
  });
  protected readonly customers = rxResource<OrderCustomer[], void>({
    stream: () => this.customerService.listAll('name'),
    defaultValue: [],
  });

  /** Solo se vende a clientes activos y productos activos */
  protected readonly activeCustomers = computed(() =>
    this.customers.value().filter((c) => c.state !== 'inactive'),
  );
  protected readonly activeProducts = computed(() =>
    this.products.value().filter((p) => p.state !== 'inactive'),
  );

  protected readonly loadError = computed(() => {
    const error = this.products.error() ?? this.customers.error();
    return error ? errorMessage(error, 'No se pudieron cargar clientes y productos.') : null;
  });
  protected readonly loading = computed(
    () => this.products.isLoading() || this.customers.isLoading(),
  );

  /** Mensaje del servidor al registrar (409 stock insuficiente, 404…) */
  protected readonly serverError = signal<string | null>(null);
  private dirty = false;

  hasUnsavedChanges(): boolean {
    return this.dirty;
  }

  protected onDirtyChange(dirty: boolean): void {
    this.dirty = dirty;
  }

  protected retry(): void {
    this.products.reload();
    this.customers.reload();
  }

  protected save(input: OrderInput): void {
    this.serverError.set(null);
    this.store.create(input).subscribe({
      next: (order) => {
        this.dirty = false;
        this.productService.invalidateCache(); // el stock cambió en el servidor
        this.alert.success(`Pedido ${order.number} registrado`);
        this.router.navigate(['/sales/orders', order.id]);
      },
      error: (err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 409) {
          this.serverError.set(errorMessage(err, 'No hay stock suficiente.'));
          // Otro usuario pudo vender antes: traer el stock real y revalidar las líneas
          this.productService.invalidateCache();
          this.products.reload();
        } else {
          this.alert.error(errorMessage(err, 'No se pudo registrar el pedido.'));
        }
      },
    });
  }

  protected cancel(): void {
    this.router.navigate(['/sales/orders']);
  }
}
