import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Tarjeta de indicador (KPI). Componente "tonto": solo recibe datos por input().
 *
 *   <app-stat-card label="Ventas del mes" value="$12.450" hint="+8% vs. mes anterior" />
 */
@Component({
  selector: 'app-stat-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="stat-card">
      <p class="stat-card__label">{{ label() }}</p>
      <p class="stat-card__value">{{ value() }}</p>
      @if (hint()) {
        <p class="stat-card__hint" [class.is-negative]="trend() === 'down'">{{ hint() }}</p>
      }
    </article>
  `,
  styleUrl: './stat-card.scss',
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input<string>();
  readonly trend = input<'up' | 'down'>('up');
}
