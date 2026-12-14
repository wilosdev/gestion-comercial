import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Encabezado de página genérico. Las acciones (botones) se proyectan con <ng-content>. */
@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-header.html',
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
}
