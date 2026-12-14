import { Injectable } from '@angular/core';

import { HttpApiService } from '@core/api/service/http.api.service';
import { CustomerInput } from '../models/customer-input.model';
import { Customer } from '../models/customer.model';

/** Cliente HTTP de clientes (/api/customers). Ámbito: ROOT. */
@Injectable({ providedIn: 'root' })
export class CustomerService extends HttpApiService<Customer, CustomerInput> {
  constructor() {
    super('customers');
  }
}
