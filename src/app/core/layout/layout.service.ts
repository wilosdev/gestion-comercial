import { DOCUMENT, Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

const COLLAPSED_KEY = 'sidebar-collapsed';
const THEME_KEY = 'theme';
const DESKTOP_QUERY = '(min-width: 64rem)';

/** Estado global del layout con signals (sin NgRx, sin Zone.js). */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  /** matchMedia solo existe en navegadores reales (no en el servidor ni en las pruebas) */
  private readonly desktopQuery =
    this.isBrowser && typeof matchMedia === 'function' ? matchMedia(DESKTOP_QUERY) : null;

  /** true en pantallas >= lg (1024px) */
  readonly isDesktop = signal(this.desktopQuery?.matches ?? true);
  /** Drawer abierto en móvil/tablet (< lg) */
  readonly mobileOpen = signal(false);
  /** Sidebar mini (solo iconos) en escritorio (>= lg) */
  readonly collapsed = signal(this.read(COLLAPSED_KEY) === 'true');
  /** Paleta de comandos (⌘K / Ctrl+K) */
  readonly paletteOpen = signal(false);
  /** ¿El sidebar se ve completo? (escritorio: no contraído · móvil: drawer abierto) */
  readonly sidebarExpanded = computed(() =>
    this.isDesktop() ? !this.collapsed() : this.mobileOpen(),
  );
  /** Tema oscuro */
  readonly dark = signal(this.read(THEME_KEY) === 'dark');

  constructor() {
    // Detectar cambios de tamaño de pantalla
    this.desktopQuery?.addEventListener('change', (e) => {
      this.isDesktop.set(e.matches);
      if (e.matches) {
        this.mobileOpen.set(false);
      }
    });

    // Cerrar el drawer móvil al navegar
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.mobileOpen.set(false));

    // Bloquear scroll del body mientras el drawer o la paleta están abiertos
    effect(() => {
      this.document.body.classList.toggle(
        'overflow-hidden',
        this.mobileOpen() || this.paletteOpen(),
      );
    });

    // Persistir preferencias
    effect(() => this.write(COLLAPSED_KEY, String(this.collapsed())));
    effect(() => {
      this.document.documentElement.classList.toggle('dark', this.dark());
      this.write(THEME_KEY, this.dark() ? 'dark' : 'light');
    });
  }

  /** Botón ☰: en escritorio contrae/expande, en móvil abre/cierra el drawer */
  toggleSidebar(): void {
    if (this.isDesktop()) {
      this.toggleCollapsed();
    } else {
      this.toggleMobile();
    }
  }

  toggleMobile(): void {
    this.mobileOpen.update((v) => !v);
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }

  toggleCollapsed(): void {
    this.collapsed.update((v) => !v);
  }

  toggleTheme(): void {
    this.dark.update((v) => !v);
  }

  openPalette(): void {
    this.mobileOpen.set(false);
    this.paletteOpen.set(true);
  }

  closePalette(): void {
    this.paletteOpen.set(false);
  }

  // localStorage solo existe en el navegador: así el servicio también funciona con SSR
  private read(key: string): string | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      localStorage.setItem(key, value);
    } catch {
      /* modo privado */
    }
  }
}
