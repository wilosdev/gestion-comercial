import { Injectable } from '@angular/core';

import { HttpApiService } from '@core/api/service/http.api.service';
import { OrderInput } from '../models/order-input.model';
import { Order } from '../models/order.model';

/**
 * Cliente HTTP de pedidos (/api/orders). Ámbito: ROOT.
 * delete() ANULA el pedido (el servidor repone el stock); el pedido queda en el historial.
 */
@Injectable({ providedIn: 'root' })
export class OrderService extends HttpApiService<Order, OrderInput> {
  constructor() {
    super('orders');
  }
}
