import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Sort } from '@core/api/models/sort.model';
import { SortHeader } from '@shared/components/data-table';
import { Icon } from '@shared/components/icon/icon';
import { ProductColumn } from '../../../models/product-column.model';
import { Product } from '../../../models/product.model';
import { StockBadge } from '@shared/components/stock-badge/stock-badge';

/**
 * PRESENTER de tabla. Solo input() y output(): pinta y emite, no conoce el store.
 * La paginación ya no está aquí: el paginador es único y vive en el container.
 */
@Component({
  selector: 'app-product-list-presenter',
  imports: [CurrencyPipe, Icon, SortHeader, StockBadge],
  templateUrl: './product-list-presenter.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListPresenter {
  // Inputs
  readonly items = input.required<Product[]>();
  readonly loading = input(false);
  readonly saving = input(false);
  readonly sort = input.required<Sort>();

  // Outputs
  readonly sortChange = output<string>();
  readonly view = output<Product>();
  readonly edit = output<Product>();
  readonly remove = output<Product>();

  protected readonly columns: ProductColumn[] = [
    { key: 'sku', label: 'SKU' },
    { key: 'name', label: 'Producto' },
    { key: 'category', label: 'Categoría' },
    { key: 'price', label: 'Precio', right: true },
    { key: 'stock', label: 'Stock', right: true },
  ];
}
