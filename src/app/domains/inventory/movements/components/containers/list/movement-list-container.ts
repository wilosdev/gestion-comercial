import { httpResource } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { Router } from '@angular/router';

import { API_URL } from '@core/api/config/api-url';
import { EmptyState, PageHeader, Paginator, SearchBox } from '@shared/components/data-table';
import { Icon } from '@shared/components/icon/icon';
import { MovementProduct } from '../../../models/movement-product.model';
import { MovementsStore } from '../../../store/movements-store';
import { MOVEMENT_TYPES } from '../../../utils/movement-types';
import { MovementListPresenter } from '../../presenters/list/movement-list-presenter';

/**
 * CONTAINER del kardex (/inventory/movements?productId=…).
 * El query param productId (input de ruta) se pasa al store como filtro:
 * así "Kardex" desde Existencias abre el historial de ese producto.
 */
@Component({
  selector: 'app-movement-list-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeader, SearchBox, Paginator, EmptyState, Icon, MovementListPresenter],
  templateUrl: './movement-list-container.html',
})
export default class MovementListContainer {
  private readonly apiUrl = inject(API_URL);
  private readonly router = inject(Router);
  protected readonly store = inject(MovementsStore);

  readonly productId = input<string>();

  /** Nombre y stock del producto filtrado (consulta dependiente: solo si hay productId) */
  protected readonly product = httpResource<MovementProduct>(() =>
    this.productId() ? `${this.apiUrl}/products/${this.productId()}` : undefined,
  );

  protected readonly types = [
    { value: '', label: 'Todos los tipos' },
    ...Object.entries(MOVEMENT_TYPES).map(([value, info]) => ({ value, label: info.label })),
  ];

  constructor() {
    effect(() => {
      const id = this.productId() ?? '';
      untracked(() => this.store.setFilter('productId', id));
    });
  }

  protected typeFilter(): string {
    return this.store.query().filters['type'] ?? '';
  }

  protected filterByProduct(productId: string): void {
    this.router.navigate([], { queryParams: { productId } });
  }

  protected clearProduct(): void {
    this.router.navigate([], { queryParams: {} });
  }

  protected newMovement(): void {
    this.router.navigate(['/inventory/movements/new'], {
      queryParams: this.productId() ? { productId: this.productId() } : {},
    });
  }
}
