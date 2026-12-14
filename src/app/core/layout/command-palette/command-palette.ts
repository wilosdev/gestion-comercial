import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '@core/auth/auth.service';
import { Icon, IconName } from '@shared/components/icon/icon';
import { LayoutService } from '../layout.service';
import { NAV_SECTIONS } from '../menu.config';

interface Command {
  id: string;
  label: string;
  group: 'Navegación' | 'Acciones';
  icon: IconName;
  run: () => void;
}

/** Quita tildes y pasa a minúsculas: "Configuración" → "configuracion" */
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Paleta de comandos: ⌘K / Ctrl+K desde cualquier parte de la app.
 * Se carga con @defer desde el Shell (no va en el bundle inicial).
 */
@Component({
  selector: 'app-command-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  templateUrl: './command-palette.html',
  host: {
    '(document:keydown)': 'onGlobalKey($event)',
  },
})
export class CommandPalette {
  protected readonly layout = inject(LayoutService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  protected readonly query = signal('');
  protected readonly active = signal(0);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('search');
  private previousFocus: HTMLElement | null = null;

  protected readonly kbd =
    'rounded border border-slate-200 bg-white px-1 font-sans dark:border-slate-700 dark:bg-slate-800';

  /** Comandos generados desde el mismo menú del sidebar + acciones */
  private readonly commands: Command[] = [
    ...NAV_SECTIONS.flatMap((s) =>
      s.items.flatMap((item) =>
        item.children
          ? item.children.map((c) =>
              this.navCommand(`${item.label} › ${c.label}`, c.route, item.icon),
            )
          : item.route
            ? [this.navCommand(item.label, item.route, item.icon)]
            : [],
      ),
    ),
    {
      id: 'theme',
      label: 'Cambiar tema claro / oscuro',
      group: 'Acciones',
      icon: 'moon',
      run: () => this.layout.toggleTheme(),
    },
    {
      id: 'collapse',
      label: 'Contraer / expandir menú lateral',
      group: 'Acciones',
      icon: 'menu',
      run: () => this.layout.toggleCollapsed(),
    },
    {
      id: 'profile',
      label: 'Ver mi perfil',
      group: 'Acciones',
      icon: 'user',
      run: () => this.router.navigateByUrl('/profile'),
    },
    {
      id: 'logout',
      label: 'Cerrar sesión',
      group: 'Acciones',
      icon: 'logout',
      run: () => {
        this.auth.logout();
        this.router.navigateByUrl('/auth/login');
      },
    },
  ];

  /** Filtro: todas las palabras escritas deben aparecer (sin importar tildes) */
  protected readonly results = computed(() => {
    const words = normalize(this.query()).split(/\s+/).filter(Boolean);
    if (!words.length) {
      return this.commands;
    }
    return this.commands.filter((c) => {
      const text = normalize(`${c.label} ${c.group}`);
      return words.every((w) => text.includes(w));
    });
  });

  constructor() {
    // Al abrirse: recordar el foco anterior y enfocar el input
    effect(() => {
      const input = this.searchInput();
      if (input) {
        this.previousFocus = this.document.activeElement as HTMLElement | null;
        input.nativeElement.focus();
      }
    });
  }

  /** ⌘K / Ctrl+K abre o cierra; Esc cierra */
  protected onGlobalKey(e: KeyboardEvent): void {
    if (e.defaultPrevented) {
      return; // el Shell acaba de abrirla con este mismo ⌘K
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (this.layout.paletteOpen()) {
        this.close();
      } else {
        this.layout.openPalette();
      }
    } else if (e.key === 'Escape' && this.layout.paletteOpen()) {
      this.close();
    }
  }

  protected onInput(e: Event): void {
    this.query.set((e.target as HTMLInputElement).value);
    this.active.set(0);
  }

  protected onKey(e: KeyboardEvent): void {
    const total = this.results().length;
    if (!total) {
      return;
    }

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      this.active.update((i) => (i + step + total) % total);
      this.document.getElementById('cmd-' + this.active())?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      this.execute(this.results()[this.active()]);
    }
  }

  protected execute(cmd: Command): void {
    this.close();
    cmd.run();
  }

  protected close(): void {
    this.layout.closePalette();
    this.query.set('');
    this.active.set(0);
    this.previousFocus?.focus();
    this.previousFocus = null;
  }

  private navCommand(label: string, route: string, icon: IconName): Command {
    return {
      id: 'nav:' + route,
      label,
      group: 'Navegación',
      icon,
      run: () => this.router.navigateByUrl(route),
    };
  }
}
