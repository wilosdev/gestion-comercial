import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LayoutService } from '../layout.service';
import { Shell } from './shell';

/** La paleta de comandos se carga con @defer: ⌘K debe funcionar aunque aún no exista */
describe('Shell', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [provideRouter([])],
    });
  });

  it('opens the deferred command palette with Ctrl+K', async () => {
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const layout = TestBed.inject(LayoutService);

    // Al inicio la paleta no está en el DOM (ni su código descargado)
    expect(el.querySelector('app-command-palette')).toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(layout.paletteOpen()).toBe(true);

    const [palette] = await fixture.getDeferBlocks();
    await palette.render(DeferBlockState.Complete);
    expect(el.querySelector('app-command-palette input')).not.toBeNull();

    // Una vez cargada, Ctrl+K la cierra (lo maneja la propia paleta)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    expect(layout.paletteOpen()).toBe(false);
  });
});
