import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Icon } from '@shared/components/icon/icon';
import { Product } from '../../../models/product.model';
import { StockBadge } from '@shared/components/stock-badge/stock-badge';

/** Una tarjeta por producto: SKU, StockBadge, nombre, categoría, precio y acciones. */
@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, Icon, StockBadge],
  templateUrl: './product-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly saving = input(false);
  /** false = solo lectura (p. ej. "productos relacionados" en el detalle) */
  readonly showActions = input(true);

  readonly view = output<Product>();
  readonly edit = output<Product>();
  readonly remove = output<Product>();
}
