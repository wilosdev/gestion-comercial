import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

import { CommandPalette } from '../command-palette/command-palette';
import { LayoutService } from '../layout.service';
import { Navbar } from '../navbar/navbar';
import { Sidebar } from '../sidebar/sidebar';

/** Layout principal de las páginas protegidas: navbar fijo, sidebar y contenido. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Sidebar, Navbar, CommandPalette],
  templateUrl: './shell.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onGlobalKey($event)',
  },
})
export class Shell {
  protected readonly layout = inject(LayoutService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** Título de la página actual (el `title` de la ruta más profunda) */
  protected readonly pageTitle = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.currentTitle()),
    ),
    { initialValue: this.currentTitle() },
  );

  /**
   * ⌘K / Ctrl+K abre la paleta aunque su código aún no se haya descargado (@defer).
   * Cerrarla (⌘K otra vez o Esc) lo maneja la propia paleta.
   */
  protected onGlobalKey(e: KeyboardEvent): void {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !this.layout.paletteOpen()) {
      e.preventDefault(); // marca el evento: la paleta ya no lo vuelve a procesar
      this.layout.openPalette();
    }
  }

  private currentTitle(): string {
    let r = this.route.snapshot;
    while (r.firstChild) {
      r = r.firstChild;
    }
    return r.title ?? 'Inicio';
  }
}
