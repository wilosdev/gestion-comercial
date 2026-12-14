import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';

import { Icon } from '@shared/components/icon/icon';
import { LayoutService } from '../layout.service';
import { NAV_SECTIONS, NavItem } from '../menu.config';

/** Menú lateral con secciones, submenús (acordeón), badges y modo mini con tooltips. */
@Component({
  selector: 'app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly layout = inject(LayoutService);
  protected readonly sections = NAV_SECTIONS;
  private readonly router = inject(Router);

  /** Grupos abiertos del acordeón */
  private readonly openGroups = signal<ReadonlySet<string>>(new Set());

  /** Tooltip del modo mini */
  protected readonly tip = signal<{ text: string; top: number } | null>(null);

  /** URL actual como signal */
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  // Clases compartidas
  protected readonly itemBase =
    'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 ' +
    'transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-brand-500 ' +
    'dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white';
  protected readonly badgeCls =
    'rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-100';

  constructor() {
    // Abrir automáticamente el grupo que contiene la ruta actual
    effect(() => {
      const url = this.url();
      untracked(() => {
        for (const item of this.sections.flatMap((s) => s.items)) {
          if (this.matches(item, url) && !this.openGroups().has(item.label)) {
            this.openGroups.update((set) => new Set(set).add(item.label));
          }
        }
      });
    });

    // Si se expande el sidebar, quitar cualquier tooltip visible
    effect(() => {
      if (!this.layout.collapsed()) {
        this.tip.set(null);
      }
    });
  }

  protected showTip(text: string, event: Event): void {
    if (!this.layout.collapsed()) {
      return;
    }
    // El <aside> tiene transform, así que el tooltip "fixed" se posiciona relativo a él
    const el = event.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const asideTop = el.closest('aside')?.getBoundingClientRect().top ?? 0;
    this.tip.set({ text, top: rect.top - asideTop + rect.height / 2 });
  }

  protected hideTip(): void {
    this.tip.set(null);
  }

  protected isOpen(item: NavItem): boolean {
    return this.openGroups().has(item.label);
  }

  protected isGroupActive(item: NavItem): boolean {
    return this.matches(item, this.url());
  }

  protected groupId(item: NavItem): string {
    return (
      'nav-group-' +
      item.label
        .toLowerCase()
        .normalize('NFD')
        .replace(/[^a-z0-9]+/g, '-')
    );
  }

  protected onGroupClick(item: NavItem): void {
    // En modo mini (escritorio): expandir el sidebar y abrir el grupo
    if (this.layout.collapsed() && this.layout.isDesktop()) {
      this.layout.collapsed.set(false);
      this.openGroups.update((set) => new Set(set).add(item.label));
      return;
    }
    this.openGroups.update((set) => {
      const next = new Set(set);
      if (next.has(item.label)) {
        next.delete(item.label);
      } else {
        next.add(item.label);
      }
      return next;
    });
  }

  private matches(item: NavItem, url: string): boolean {
    return !!item.children?.some((c) => url === c.route || url.startsWith(c.route + '/'));
  }
}
