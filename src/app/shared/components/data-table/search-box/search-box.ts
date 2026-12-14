import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject, debounce, distinctUntilChanged, map, timer } from 'rxjs';

import { Icon } from '../../icon/icon';

/**
 * Caja de búsqueda que emite el texto cuando el usuario deja de escribir.
 *
 *  - debounce + timer: igual que debounceTime, pero lee el input signal debounceMs().
 *  - distinctUntilChanged: no vuelve a emitir el mismo término dos veces seguidas.
 *  - outputFromObservable: se desuscribe solo (adiós DestroyRef y clearTimeout).
 */
@Component({
  selector: 'app-search-box',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  templateUrl: './search-box.html',
})
export class SearchBox {
  readonly value = input('');
  readonly placeholder = input('Buscar…');
  readonly debounceMs = input(300);

  private readonly input$ = new Subject<string>();

  /** No se llama "search": <input type="search"> dispara un evento nativo con ese nombre. */
  readonly termChange = outputFromObservable(
    this.input$.pipe(
      map((text) => text.trim()),
      debounce(() => timer(this.debounceMs())),
      distinctUntilChanged(),
    ),
  );

  protected onInput(event: Event): void {
    this.input$.next((event.target as HTMLInputElement).value);
  }
}
