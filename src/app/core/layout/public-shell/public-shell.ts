import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { AuthService } from '@core/auth/auth.service';
import { Icon } from '@shared/components/icon/icon';
import { LayoutService } from '../layout.service';

/**
 * Layout PÚBLICO (tienda): cabecera simple, contenido y pie. Sin sidebar ni datos privados.
 * Se renderiza en el servidor (SSR), así que no usa nada exclusivo del navegador.
 */
@Component({
  selector: 'app-public-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, Icon],
  template: `
    <div
      class="flex min-h-dvh flex-col bg-slate-50 font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100"
    >
      <header
        class="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90"
      >
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a routerLink="/tienda" class="flex items-center gap-2.5 font-semibold">
            <span
              class="grid size-9 place-items-center rounded-lg bg-brand-600 text-sm font-bold text-white"
              >GC</span
            >
            <span>Gestión Comercial <span class="font-normal text-slate-400">· Tienda</span></span>
          </a>
          <nav class="flex items-center gap-2" aria-label="Principal">
            <button
              type="button"
              class="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              [attr.aria-label]="layout.dark() ? 'Activar modo claro' : 'Activar modo oscuro'"
              (click)="layout.toggleTheme()"
            >
              <app-icon [name]="layout.dark() ? 'sun' : 'moon'" class="size-5" />
            </button>
            @if (auth.isAuthenticated()) {
              <a
                routerLink="/dashboard"
                class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Ir al panel
              </a>
            } @else {
              <a
                routerLink="/auth/login"
                class="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Ingresar
              </a>
            }
          </nav>
        </div>
      </header>

      <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <router-outlet />
      </main>

      <footer
        class="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400"
      >
        Gestión Comercial · Precios en USD, IVA no incluido · Proyecto académico Angular 22
      </footer>
    </div>
  `,
})
export class PublicShell {
  protected readonly auth = inject(AuthService);
  protected readonly layout = inject(LayoutService);
}
