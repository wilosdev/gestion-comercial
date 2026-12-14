import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { API_URL } from '@core/api/config/api-url';
import { errorMessage } from '@core/api/functions';
import { EmptyState, PageHeader, Paginator, SearchBox } from '@shared/components/data-table';
import { Icon } from '@shared/components/icon/icon';
import { Product } from '../../../models/product.model';
import { ProductsStore } from '../../../store/products-store';
import { ProductCardPresenter } from '../../presenters/card/product-card-presenter';
import { ProductListPresenter } from '../../presenters/list/product-list-presenter';

/**
 * CONTAINER del listado de productos. "El container decide, el presenter pinta":
 *  - inyecta ProductsStore y llama a load()
 *  - elige la vista (tabla o tarjetas) y tiene el ÚNICO paginador
 *  - filtra por categoría (combo con httpResource) y abre el detalle
 *  - confirma y elimina (borrado optimista); muestra el resultado con AlertService
 */
@Component({
  selector: 'app-product-list-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeader,
    SearchBox,
    Paginator,
    EmptyState,
    Icon,
    ProductListPresenter,
    ProductCardPresenter,
  ],
  templateUrl: './product-list-container.html',
})
export default class ProductListContainer {
  /** SignalStore de ámbito RUTA: carga solo en onInit (withHooks) y recarga al cambiar la query. */
  protected readonly store = inject(ProductsStore);
  private readonly alert = inject(AlertService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly apiUrl = inject(API_URL);

  /** Combo de categorías: httpResource con defaultValue [] (nunca undefined en la vista) */
  protected readonly categories = httpResource<string[]>(() => `${this.apiUrl}/categories`, {
    defaultValue: [],
  });

  /** false = tabla · true = tarjetas */
  protected readonly swCard = signal(false);

  protected readonly viewBtn =
    'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white';
  protected readonly viewBtnActive =
    'bg-white text-slate-900! shadow-sm dark:bg-slate-700 dark:text-white!';

  protected onCategory(event: Event): void {
    this.store.setFilter('category', (event.target as HTMLSelectElement).value);
  }

  protected view(product: Product): void {
    this.router.navigate([product.id], { relativeTo: this.route });
  }

  protected create(): void {
    this.router.navigate(['new'], { relativeTo: this.route });
  }

  protected edit(product: Product): void {
    this.router.navigate([product.id, 'edit'], { relativeTo: this.route });
  }

  protected async remove(product: Product): Promise<void> {
    const confirmed = await this.alert.confirm({
      title: '¿Eliminar producto?',
      text: `Se eliminará "${product.name}". Esta acción no se puede deshacer.`,
      confirmText: 'Sí, eliminar',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    // Optimista: la fila desaparece al instante; si el servidor rechaza, el store la restaura.
    this.store.remove(product.id).subscribe({
      next: () => this.alert.success('Producto eliminado'),
      error: (err: unknown) =>
        this.alert.error(
          errorMessage(err, 'No se pudo eliminar el producto.'),
          'No se eliminó el producto',
        ),
    });
  }
}
