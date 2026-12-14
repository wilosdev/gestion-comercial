import { Injectable } from '@angular/core';

import { HttpApiService } from '@core/api/service/http.api.service';
import { MovementInput } from '../models/movement-input.model';
import { Movement } from '../models/movement.model';

/**
 * Kardex (/api/inventory/movements). Ámbito: ROOT.
 * Sin caché: los pedidos también generan movimientos y el kardex debe estar al día.
 */
@Injectable({ providedIn: 'root' })
export class MovementService extends HttpApiService<Movement, MovementInput> {
  protected override readonly cacheTtlMs = 0;

  constructor() {
    super('inventory/movements');
  }
}
