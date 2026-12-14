import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { Sort } from '@core/api/models/sort.model';

/**
 * Encabezado de columna ordenable. Se usa dentro de un <th>:
 *   <th><app-sort-header key="name" label="Nombre" [sort]="query.sort"
 *                        (sortChange)="sortChange.emit($event)" /></th>
 */
@Component({
  selector: 'app-sort-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sort-header.html',
})
export class SortHeader {
  readonly key = input.required<string>();
  readonly label = input.required<string>();
  readonly sort = input.required<Sort>();
  readonly sortChange = output<string>();

  protected readonly active = computed(() => this.sort().key === this.key());
  protected readonly icon = computed(() => {
    if (!this.active()) {
      return '↕';
    }
    return this.sort().dir === 'asc' ? '▲' : '▼';
  });
}
