import { Injectable, computed, signal } from '@angular/core';
import { User } from '@core/models/user.model';

/**
 * Servicio global de autenticación (una sola instancia en toda la app).
 *
 * Por ahora es SIMULADO: no llama a ninguna API y la sesión se pierde al
 * recargar la página. Cuando exista backend, `login()` hará la petición HTTP.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _currentUser = signal<User | null>(null);

  /** Usuario actual (solo lectura para el resto de la app). */
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  login(email: string): void {
    this._currentUser.set({ id: 1, name: 'Usuario Demo', email, role: 'admin' });
  }

  logout(): void {
    this._currentUser.set(null);
  }
}
