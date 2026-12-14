import { TestBed } from '@angular/core/testing';
import { Route } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import {
  PRELOAD_DELAY_MS,
  SelectivePreloadingStrategy,
  isSlowConnection,
} from './selective-preloading.strategy';

describe('SelectivePreloadingStrategy', () => {
  const load = vi.fn(() => of('chunk'));
  const marked: Route = { path: 'sales', data: { preload: true } };

  /** La estrategia ahora usa inject(): se crea dentro de TestBed, con sesión iniciada */
  const create = (loggedIn = true) => {
    const auth = TestBed.inject(AuthService);
    if (loggedIn) {
      auth.login('ana@correo.com');
    } else {
      auth.logout();
    }
    return TestBed.runInInjectionContext(() => new SelectivePreloadingStrategy());
  };

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    load.mockClear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('does not preload routes without data.preload', async () => {
    const strategy = create();
    expect(await firstValueFrom(strategy.preload({ path: 'settings' }, load))).toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it('waits once for the app to settle, then nested routes load without extra delay', async () => {
    const strategy = create();
    const first = firstValueFrom(strategy.preload(marked, load));
    vi.advanceTimersByTime(PRELOAD_DELAY_MS - 1);
    expect(load).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(await first).toBe('chunk');

    // Un nivel anidado (p. ej. orders dentro de sales): ya no espera otros 2 s
    const nested = firstValueFrom(
      strategy.preload({ path: 'orders', data: { preload: true } }, load),
    );
    expect(await nested).toBe('chunk');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('does not preload anything for visitors without a session', async () => {
    const strategy = create(false);
    expect(await firstValueFrom(strategy.preload(marked, load))).toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it('respects save-data and 2G connections', async () => {
    const strategy = create();
    vi.stubGlobal('navigator', { connection: { saveData: true } });
    expect(isSlowConnection()).toBe(true);
    expect(await firstValueFrom(strategy.preload(marked, load))).toBeNull();
    expect(load).not.toHaveBeenCalled();

    vi.stubGlobal('navigator', { connection: { effectiveType: 'slow-2g' } });
    expect(isSlowConnection()).toBe(true);
    vi.stubGlobal('navigator', { connection: { effectiveType: '4g' } });
    expect(isSlowConnection()).toBe(false);
  });
});
