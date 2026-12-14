import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Deja pasar solo a usuarios autenticados; si no, redirige al login.
 *
 * Es canMatch (no canActivate) por RENDIMIENTO: canMatch decide ANTES de que el router
 * descargue los chunks de la ruta. Con canActivate, alguien sin sesión ya habría bajado
 * el layout y el dashboard antes de ser redirigido.
 */
export const authGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? true : router.createUrlTree(['/auth/login']);
};
