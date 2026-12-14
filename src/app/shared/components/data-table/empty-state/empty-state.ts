import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Mensaje para listas vacías o búsquedas sin resultados. */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="px-6 py-14 text-center">
      <h3 class="text-base font-semibold">{{ title() }}</h3>
      @if (message()) {
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ message() }}</p>
      }
      <div class="mt-4"><ng-content /></div>
    </div>
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly message = input<string>('');
}
