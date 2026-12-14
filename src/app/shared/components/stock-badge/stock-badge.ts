import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Umbral de stock bajo que usa toda la app (catálogo, inventario y mock). */
export const LOW_STOCK_THRESHOLD = 10;

/**
 * Stock en una píldora. Compartido por catálogo e inventario:
 *   0            → roja  «Sin stock»
 *   < umbral     → ámbar «7 u.»  (stock bajo)
 *   ≥ umbral     → verde «42 u.»
 */
@Component({
  selector: 'app-stock-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold"
      [class]="classes()"
      [attr.title]="level() === 'low' ? 'Stock bajo' : null"
    >
      {{ level() === 'out' ? 'Sin stock' : stock() + ' u.' }}
    </span>
  `,
})
export class StockBadge {
  readonly stock = input.required<number>();
  readonly threshold = input(LOW_STOCK_THRESHOLD);

  protected readonly level = computed(() =>
    this.stock() <= 0 ? 'out' : this.stock() < this.threshold() ? 'low' : 'ok',
  );
  protected readonly classes = computed(
    () =>
      ({
        out: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
        low: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
        ok: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
      })[this.level()],
  );
}
