import { Injectable, inject } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, of, shareReplay, switchMap, timer } from 'rxjs';

import { AuthService } from '../auth/auth.service';

/** Cuánto se espera tras arrancar antes de precargar: deja terminar la pantalla actual. */
export const PRELOAD_DELAY_MS = 2000;

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * Precarga SELECTIVA de rutas lazy (se registra con withPreloading en app.config.ts).
 *
 *  - Solo precarga las rutas marcadas con `data: { preload: true }`: las que el usuario
 *    visita casi siempre (pedidos y productos). Configuración o perfil esperan al clic.
 *  - Espera UNA sola vez (2 s) a que la app esté quieta; después, los niveles anidados
 *    (sales → orders → listado) se precargan seguidos, sin sumar esperas.
 *  - Respeta al usuario: con "ahorro de datos" o conexión 2G no precarga nada.
 *  - Solo con sesión iniciada: un visitante de la tienda pública no descarga el panel.
 *
 * Alternativas: NoPreloading (por defecto: nada) · PreloadAllModules (todo, sin criterio).
 */
@Injectable({ providedIn: 'root' })
export class SelectivePreloadingStrategy implements PreloadingStrategy {
  private readonly auth = inject(AuthService);
  /** Emite una vez a los 2 s y se queda con ese valor para todas las rutas */
  private readonly appSettled$ = timer(PRELOAD_DELAY_MS).pipe(shareReplay(1));

  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (route.data?.['preload'] !== true || !this.auth.isAuthenticated() || isSlowConnection()) {
      return of(null);
    }
    return this.appSettled$.pipe(switchMap(() => load()));
  }
}

/** true con ahorro de datos o 2G. En el servidor (SSR) no hay navigator: false. */
export function isSlowConnection(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return !!connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '');
}
