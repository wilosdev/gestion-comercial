import { HttpErrorResponse } from '@angular/common/http';
import { MonoTypeOperatorFunction, retry, throwError, timer } from 'rxjs';

/** Errores que pueden desaparecer solos: sin red (0) o fallo del servidor (5xx). */
export function isTransientError(err: unknown): boolean {
  return err instanceof HttpErrorResponse && (err.status === 0 || err.status >= 500);
}

/**
 * Reintenta SOLO errores transitorios, con espera exponencial: 300 ms, 600 ms…
 *  - 404 · 409 · 400 → falla de inmediato (reintentar no cambiaría nada).
 *  - Úsalo solo en lecturas (GET). POST · PUT · DELETE nunca: no son idempotentes.
 */
export function retryTransient<T>(count = 2, baseDelayMs = 300): MonoTypeOperatorFunction<T> {
  return retry<T>({
    count,
    delay: (err, attempt) => {
      if (!isTransientError(err)) {
        return throwError(() => err);
      }
      const wait = baseDelayMs * 2 ** (attempt - 1);
      console.warn(
        `[retry] ${(err as HttpErrorResponse).status} · intento ${attempt} en ${wait} ms`,
      );
      return timer(wait);
    },
  });
}
