import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/**
 * Paginador de presentación: no sabe de dónde vienen los datos.
 * Recibe página, tamaño y total; emite la página o el tamaño elegidos.
 */
@Component({
  selector: 'app-paginator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './paginator.html',
})
export class Paginator {
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly total = input.required<number>();
  readonly pageSizeOptions = input<number[]>([5, 10, 20]);
  /** Cantidad máxima de botones de página visibles. */
  readonly window = input(5);

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.pageSize())),
  );
  protected readonly from = computed(() => (this.page() - 1) * this.pageSize() + 1);
  protected readonly to = computed(() => Math.min(this.page() * this.pageSize(), this.total()));

  /** Ventana de páginas centrada en la actual: [3, 4, 5, 6, 7]. */
  protected readonly pages = computed(() => {
    const count = this.pageCount();
    const size = Math.min(this.window(), count);
    const start = Math.min(Math.max(1, this.page() - Math.floor(size / 2)), count - size + 1);
    return Array.from({ length: size }, (_, i) => start + i);
  });

  protected readonly btn =
    'grid h-8 min-w-8 place-items-center rounded-lg px-2 text-sm transition-colors hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-40 dark:hover:bg-slate-800';

  protected onSize(event: Event): void {
    this.pageSizeChange.emit(Number((event.target as HTMLSelectElement).value));
  }
}
