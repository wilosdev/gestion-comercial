import { DOCUMENT, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { SweetAlertIcon, SweetAlertOptions } from 'sweetalert2';

export interface ConfirmOptions {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  /** true = acción destructiva (botón rojo), p. ej. eliminar */
  danger?: boolean;
}

/**
 * Alertas y confirmaciones de la app con SweetAlert2.
 *
 *  - Un solo lugar para el estilo de los mensajes (colores de marca, tema claro/oscuro).
 *  - SweetAlert2 se carga bajo demanda (import dinámico): no pesa en la carga inicial
 *    y no se ejecuta en el servidor (SSR).
 *  - Lo usan los CONTAINERS; los presenters nunca muestran alertas, solo emiten eventos.
 */
@Injectable({ providedIn: 'root' })
export class AlertService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Pregunta antes de una acción. Resuelve true si el usuario confirma. */
  async confirm(options: ConfirmOptions): Promise<boolean> {
    const result = await this.fire({
      icon: options.danger ? 'warning' : 'question',
      title: options.title,
      text: options.text,
      showCancelButton: true,
      confirmButtonText: options.confirmText ?? 'Aceptar',
      cancelButtonText: options.cancelText ?? 'Cancelar',
      confirmButtonColor: options.danger ? '#e11d48' : '#4f46e5',
      reverseButtons: true,
      focusCancel: options.danger,
    });
    return result?.isConfirmed ?? false;
  }

  /** Aviso breve en la esquina (toast) que se cierra solo. */
  success(title: string): Promise<void> {
    return this.toast('success', title);
  }

  info(title: string): Promise<void> {
    return this.toast('info', title);
  }

  /** Error que el usuario debe leer: modal con botón Entendido. */
  async error(text: string, title = 'No se pudo completar la acción'): Promise<void> {
    await this.fire({
      icon: 'error',
      title,
      text,
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#4f46e5',
    });
  }

  private async toast(icon: SweetAlertIcon, title: string): Promise<void> {
    await this.fire({
      toast: true,
      position: 'top-end',
      icon,
      title,
      showConfirmButton: false,
      timer: 2500,
      timerProgressBar: true,
    });
  }

  private async fire(options: SweetAlertOptions) {
    if (!this.isBrowser) {
      return null;
    }
    const { default: Swal } = await import('sweetalert2');
    const dark = this.document.documentElement.classList.contains('dark');
    return Swal.fire({ theme: dark ? 'dark' : 'light', ...options });
  }
}
