import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '@core/auth/auth.service';
import { User } from '@core/models/user.model';
import { UserAvatar } from '@shared/components/user-avatar/user-avatar';
import { Icon } from '@shared/components/icon/icon';
import { LayoutService } from '../layout.service';

/**
 * Barra superior fija: botón ☰ + marca, buscador (paleta de comandos),
 * tema claro/oscuro, notificaciones y menú del usuario.
 */
@Component({
  selector: 'app-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, UserAvatar],
  templateUrl: './navbar.html',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'userMenuOpen.set(false)',
  },
})
export class Navbar {
  protected readonly layout = inject(LayoutService);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly userMenuOpen = signal(false);

  /** ⌘K en Mac/iPhone/iPad, Ctrl K en el resto */
  protected readonly shortcut =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)
      ? '⌘K'
      : 'Ctrl K';

  protected readonly menuItem =
    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800';

  protected readonly roleLabels: Record<User['role'], string> = {
    admin: 'Administrador',
    seller: 'Vendedor',
  };

  /** Cierra el dropdown al hacer click fuera del navbar */
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.userMenuOpen.set(false);
    }
  }

  protected logout(): void {
    this.userMenuOpen.set(false);
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }
}
