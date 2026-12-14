import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AuthService } from '@core/auth/auth.service';
import { UserAvatar } from '@shared/components/user-avatar/user-avatar';

/** Página "Mi perfil": datos del usuario autenticado. */
@Component({
  selector: 'app-profile-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UserAvatar],
  template: `
    <h1>Mi perfil</h1>
    <p class="page-subtitle">Datos de tu cuenta.</p>

    @if (auth.currentUser(); as user) {
      <app-user-avatar [name]="user.name" [subtitle]="user.email" [size]="56" />
      <p>Rol: {{ user.role }}</p>
    }
  `,
})
export class ProfilePage {
  protected readonly auth = inject(AuthService);
}
