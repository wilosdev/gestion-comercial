import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Product } from '../../../models/product.model';
import { ProductCard } from '../product-card/product-card';

/** PRESENTER de tarjetas: una cuadrícula de ProductCard. Solo pinta y emite. */
@Component({
  selector: 'app-product-card-presenter',
  imports: [ProductCard],
  template: `
    <div
      class="grid gap-4 p-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      [class.opacity-50]="loading()"
    >
      @for (p of items(); track p.id) {
        <app-product-card
          [product]="p"
          [saving]="saving()"
          [showActions]="showActions()"
          (view)="view.emit($event)"
          (edit)="edit.emit($event)"
          (remove)="remove.emit($event)"
        />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCardPresenter {
  readonly items = input.required<Product[]>();
  readonly loading = input(false);
  readonly saving = input(false);
  readonly showActions = input(true);

  readonly view = output<Product>();
  readonly edit = output<Product>();
  readonly remove = output<Product>();
}
