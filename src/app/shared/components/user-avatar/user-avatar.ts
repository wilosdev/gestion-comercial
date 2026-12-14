import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Círculo con las iniciales del usuario + su nombre.
 * El usuario se muestra igual en toda la app desde un solo lugar.
 *
 *   <app-user-avatar name="Ana Pérez" subtitle="Administradora" />
 */
@Component({
  selector: 'app-user-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-center gap-2' },
  template: `
    <span
      class="avatar__circle grid shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-100"
      [style.width.px]="size()"
      [style.height.px]="size()"
      aria-hidden="true"
    >
      {{ initials() }}
    </span>
    @if (showName()) {
      <span
        class="text-left"
        [class.hidden]="hideNameOnMobile()"
        [class.sm:block]="hideNameOnMobile()"
      >
        <span class="avatar__name block text-sm font-medium leading-tight">{{ name() }}</span>
        @if (subtitle()) {
          <span class="block text-xs text-slate-400">{{ subtitle() }}</span>
        }
      </span>
    }
  `,
})
export class UserAvatar {
  readonly name = input.required<string>();
  readonly subtitle = input<string>();
  readonly size = input(36);
  readonly showName = input(true);
  /** En pantallas pequeñas muestra solo el círculo */
  readonly hideNameOnMobile = input(false);

  /** "Ana María Pérez" → "AP" */
  protected readonly initials = computed(() => getInitials(this.name()));
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return '?';
  }
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}
