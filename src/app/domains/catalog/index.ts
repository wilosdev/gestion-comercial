// API pública del dominio CATALOG.
// Otros dominios SOLO pueden importar lo que se exporte aquí: import { ... } from '@domains/catalog';
// Lo usará el formulario de pedidos (sales) para elegir productos.
export type { Product } from './products/models/product.model';
export { ProductService } from './products/services/product.service';
