import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods } from '@ngrx/signals';
import { Observable, map } from 'rxjs';

import { withPagedEntities } from '@core/store/features/with-paged-entities.feature';
import { ProductInput } from '../models/product-input.model';
import { Product } from '../models/product.model';
import { ProductService } from '../services/product.service';

/** Umbral de stock bajo (el mismo que usa StockBadge por defecto). */
const LOW_STOCK = 10;

/**
 * Estado del listado de productos + CRUD con NgRx SignalStore.
 * Ámbito: RUTA (PRODUCTS_ROUTES). Sin providedIn: lo comparten el listado, el detalle
 * y el formulario; salir de /catalog/products lo destruye.
 */
export const ProductsStore = signalStore(
  withPagedEntities<Product, ProductInput>(ProductService, {
    sort: { key: 'name', dir: 'asc' },
    pageSize: 5,
  }),
  withComputed(({ entities }) => ({
    lowStockCount: computed(() => entities().filter((p) => p.stock < LOW_STOCK).length),
  })),
  withMethods((_store, api = inject(ProductService)) => ({
    /**
     * ¿Hay OTRO producto con este SKU? (sin importar mayúsculas)
     * La usa el validador asíncrono del formulario. `excludeId` = el producto que se edita.
     */
    skuExists(sku: string, excludeId?: string): Observable<boolean> {
      const target = sku.trim().toUpperCase();
      return api
        .list({ page: 1, pageSize: 50, sort: { key: 'sku', dir: 'asc' }, q: target, filters: {} })
        .pipe(
          map((page) =>
            page.items.some((p) => p.sku.toUpperCase() === target && p.id !== excludeId),
          ),
        );
    },
  })),
);
