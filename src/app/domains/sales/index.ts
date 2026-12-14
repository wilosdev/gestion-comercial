// API pública del dominio SALES (pedidos y clientes).
// Otros dominios SOLO pueden importar lo que se exporte aquí: import { ... } from '@domains/sales';
export type { Customer } from './customers/models/customer.model';
export { CustomerService } from './customers/services/customer.service';
export { IVA_RATE } from './orders/utils/order-calc';
