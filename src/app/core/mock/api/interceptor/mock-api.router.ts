import { HttpEvent, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

import { fail } from '../functions/fail.function';
import { route } from '../functions/route.function';
import { categoriesHandler } from '../handler/categories.handler';
import { customersHandler } from '../handler/customers.handler';
import { dashboardHandler } from '../handler/dashboard.handler';
import { inventorySummaryHandler, movementsHandler } from '../handler/inventory.handler';
import { ordersHandler } from '../handler/orders.handler';
import { productsHandler } from '../handler/products.handler';
import { storefrontHandler } from '../handler/storefront.handler';

/**
 * Tabla de rutas del mock: decide qué handler responde cada /api/*.
 * Vive en su propio archivo para que el interceptor la cargue con import() dinámico:
 * así los datos y handlers simulados NO van en el bundle inicial (main.js).
 *
 * Clientes y productos (paginados: ?q=&sort=&dir=&page=&pageSize=):
 *   GET    /api/customers          GET    /api/products
 *   GET    /api/customers/:id      GET    /api/products/:id
 *   POST   /api/customers          POST   /api/products
 *   PUT    /api/customers/:id      PUT    /api/products/:id
 *   DELETE /api/customers/:id      DELETE /api/products/:id
 * Productos además acepta ?category= · GET /api/categories → string[] para el combo.
 * Pedidos: GET /api/orders · GET /api/orders/:id · POST /api/orders (descuenta stock)
 *          DELETE /api/orders/:id (anula y repone stock)
 * Inventario: GET/POST /api/inventory/movements (kardex: entradas y ajustes)
 *             GET /api/inventory/summary (valor, unidades, stock bajo, sin stock)
 * Productos acepta además ?stock=out|low|ok.
 * Dashboard: GET /api/dashboard/summary (KPIs, ventas por día, top productos…)
 * Tienda pública: GET /api/storefront/products · GET /api/storefront/products/:slug
 */
export function handleMockRequest(
  req: HttpRequest<unknown>,
  path: string,
): Observable<HttpEvent<unknown>> {
  return (
    route(req, path, '/customers', customersHandler) ??
    route(req, path, '/products', productsHandler) ??
    route(req, path, '/categories', categoriesHandler) ??
    route(req, path, '/orders', ordersHandler) ??
    route(req, path, '/inventory/movements', movementsHandler) ??
    route(req, path, '/inventory/summary', inventorySummaryHandler) ??
    route(req, path, '/storefront/products', storefrontHandler) ??
    route(req, path, '/dashboard', dashboardHandler) ??
    fail(req, 404, `Mock sin ruta: ${req.method} ${path}`)
  );
}
