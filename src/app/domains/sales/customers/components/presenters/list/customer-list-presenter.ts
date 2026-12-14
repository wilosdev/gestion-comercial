import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Sort } from '@core/api/models/sort.model';
import { SortHeader } from '@shared/components/data-table';
import { Icon } from '@shared/components/icon/icon';
import { UserAvatar } from '@shared/components/user-avatar/user-avatar';
import { CustomerColumn } from '../../../models/customer-column.model';
import { Customer } from '../../../models/customer.model';

/** PRESENTER de la tabla de clientes. Solo input() y output(). */
@Component({
  selector: 'app-customer-list-presenter',
  imports: [Icon, SortHeader, UserAvatar],
  templateUrl: './customer-list-presenter.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerListPresenter {
  // Inputs
  readonly items = input.required<Customer[]>();
  readonly loading = input(false);
  readonly saving = input(false);
  readonly sort = input.required<Sort>();

  // Outputs
  readonly sortChange = output<string>();
  readonly edit = output<Customer>();
  readonly remove = output<Customer>();

  protected readonly columns: CustomerColumn[] = [
    { key: 'ruc', label: 'RUC' },
    { key: 'name', label: 'Cliente' },
    { key: 'email', label: 'Correo' },
  ];
}
