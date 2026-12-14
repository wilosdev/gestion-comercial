import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { errorMessage } from '@core/api/functions';
import { EmptyState, PageHeader, Paginator, SearchBox } from '@shared/components/data-table';
import { Icon } from '@shared/components/icon/icon';
import { Customer } from '../../../models/customer.model';
import { CustomersStore } from '../../../store/customers-store';
import { CustomerListPresenter } from '../../presenters/list/customer-list-presenter';

/**
 * CONTAINER del listado de clientes: inyecta CustomersStore, tiene el paginador
 * y decide qué hacer con cada evento del presenter (con alertas de SweetAlert2).
 */
@Component({
  selector: 'app-customer-list-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeader, SearchBox, Paginator, EmptyState, Icon, CustomerListPresenter],
  templateUrl: './customer-list-container.html',
})
export default class CustomerListContainer {
  /** SignalStore de ámbito RUTA: carga solo en onInit (withHooks) y recarga al cambiar la query. */
  protected readonly store = inject(CustomersStore);
  private readonly alert = inject(AlertService);
  private readonly router = inject(Router);

  protected create(): void {
    this.router.navigate(['/sales/customers/new']);
  }

  protected edit(customer: Customer): void {
    this.router.navigate(['/sales/customers', customer.id, 'edit']);
  }

  protected async remove(customer: Customer): Promise<void> {
    const confirmed = await this.alert.confirm({
      title: '¿Eliminar cliente?',
      text: `Se eliminará "${customer.name}". Si tiene pedidos registrados no se podrá eliminar.`,
      confirmText: 'Sí, eliminar',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.store.remove(customer.id).subscribe({
      next: () => this.alert.success('Cliente eliminado'),
      error: (err: unknown) =>
        this.alert.error(errorMessage(err, 'No se pudo eliminar el cliente.')),
    });
  }
}
