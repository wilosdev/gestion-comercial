// API pública del dominio INVENTORY.
// Otros dominios SOLO pueden importar lo que se exporte aquí: import { ... } from '@domains/inventory';
// Por ahora ningún dominio lo necesita: pedidos descuenta stock en el servidor y
// inventario se entera leyendo la API. Se exportan los tipos por si un dashboard los usa.
export type { StockSummary } from './stock/models/stock-summary.model';
export type { Movement, MovementType } from './movements/models/movement.model';
