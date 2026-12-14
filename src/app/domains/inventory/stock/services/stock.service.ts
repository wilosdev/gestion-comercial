import { Injectable } from '@angular/core';

import { HttpApiService } from '@core/api/service/http.api.service';
import { StockItem } from '../models/stock-item.model';

/**
 * Lectura de existencias (/api/products) desde inventario. Ámbito: ROOT.
 * Sin caché (cacheTtlMs = 0): el stock cambia con cada pedido o movimiento
 * y esta pantalla debe mostrar siempre el dato real.
 * Solo lectura: los productos se crean y editan en Catálogo.
 */
@Injectable({ providedIn: 'root' })
export class StockService extends HttpApiService<StockItem, never> {
  protected override readonly cacheTtlMs = 0;

  constructor() {
    super('products');
  }
}
