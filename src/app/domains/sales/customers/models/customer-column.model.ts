import { Customer } from './customer.model';

/** Columna de la tabla de clientes. */
export interface CustomerColumn {
  key: keyof Customer;
  label: string;
}
