import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { AlertService } from '../alert/alert.service';
import { HasUnsavedChanges, unsavedChangesGuard } from './unsaved-changes.guard';

describe('unsavedChangesGuard', () => {
  let confirm: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    confirm = vi.fn().mockResolvedValue(false);
    TestBed.configureTestingModule({
      providers: [{ provide: AlertService, useValue: { confirm } }],
    });
  });

  const run = (component: HasUnsavedChanges) =>
    TestBed.runInInjectionContext(() =>
      unsavedChangesGuard(
        component,
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

  it('lets you leave without asking when there are no changes', () => {
    expect(run({ hasUnsavedChanges: () => false })).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
  });

  it('asks before leaving with unsaved changes and respects the answer', async () => {
    await expect(run({ hasUnsavedChanges: () => true })).resolves.toBe(false);
    expect(confirm).toHaveBeenCalledWith(expect.objectContaining({ title: '¿Salir sin guardar?' }));
  });
});
