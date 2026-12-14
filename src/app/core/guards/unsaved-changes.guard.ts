import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';

import { AlertService } from '../alert/alert.service';

/** Lo implementa cualquier componente de ruta con un formulario que se pueda abandonar. */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/**
 * Pregunta antes de salir de una pantalla con cambios sin guardar.
 * Uso en la ruta: { path: 'new', …, canDeactivate: [unsavedChangesGuard] }
 */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
  if (!component.hasUnsavedChanges()) {
    return true;
  }
  return inject(AlertService).confirm({
    title: '¿Salir sin guardar?',
    text: 'Los cambios que hiciste en el formulario se perderán.',
    confirmText: 'Salir sin guardar',
    cancelText: 'Seguir editando',
    danger: true,
  });
};
