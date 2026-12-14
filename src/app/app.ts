import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LayoutService } from '@core/layout/layout.service';

// La raíz solo muestra la ruta activa: el login (sin layout)
// o el shell de core/layout con las páginas de cada dominio.
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App {
  // Se crea aquí para que el tema guardado (claro/oscuro) se aplique
  // en todas las pantallas, incluido el login.
  private readonly layout = inject(LayoutService);
}
