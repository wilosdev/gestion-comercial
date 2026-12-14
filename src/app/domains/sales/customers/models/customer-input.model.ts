import { Customer } from './customer.model';

/** Datos para crear o actualizar un cliente (sin id). */
export type CustomerInput = Omit<Customer, 'id'>;
