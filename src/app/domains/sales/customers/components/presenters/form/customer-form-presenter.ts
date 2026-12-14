import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { outputFromObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { distinctUntilChanged, filter, map, of, take } from 'rxjs';

import { CustomerInput } from '../../../models/customer-input.model';
import { Customer } from '../../../models/customer.model';
import { RucCheck, rucAvailable, rucFormat } from '../../../utils/customer-validators';

type CustomerField = 'ruc' | 'name' | 'email' | 'address';

/**
 * PRESENTER del formulario de cliente (crear y editar).
 * Mismo patrón que el de producto: dueño del formulario y sus validaciones, no sabe guardar.
 */
@Component({
  selector: 'app-customer-form-presenter',
  imports: [ReactiveFormsModule],
  templateUrl: './customer-form-presenter.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerFormPresenter {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** null = crear · Customer = editar */
  readonly customer = input<Customer | null>(null);
  readonly saving = input(false);
  readonly rucCheck = input<RucCheck | null>(null);
  /** 409 del servidor al guardar (RUC repetido) */
  readonly rucServerError = input<string | null>(null);

  protected readonly form = this.fb.group({
    ruc: ['', [Validators.required, rucFormat]],
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(80)]],
    address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(120)]],
    state: this.fb.control<'active' | 'inactive'>('active'),
  });

  protected readonly status = toSignal(this.form.statusChanges, { initialValue: this.form.status });

  readonly save = output<CustomerInput>();
  readonly cancelled = output<void>();
  readonly dirtyChange = outputFromObservable(
    this.form.events.pipe(
      map(() => this.form.dirty),
      distinctUntilChanged(),
    ),
  );

  constructor() {
    effect(() => {
      const c = this.customer();
      untracked(() => {
        if (c) {
          this.form.reset({
            ruc: c.ruc,
            name: c.name,
            email: c.email,
            address: c.address,
            state: c.state === 'inactive' ? 'inactive' : 'active',
          });
        }
      });
    });

    // Validador asíncrono del RUC; si no cambió al editar, no consulta
    effect(() => {
      const check = this.rucCheck();
      untracked(() => {
        const ruc = this.form.controls.ruc;
        const validator = check ? rucAvailable(check) : null;
        ruc.setAsyncValidators(
          validator
            ? (control) =>
                String(control.value ?? '').trim() === this.customer()?.ruc
                  ? of(null)
                  : validator(control)
            : null,
        );
        ruc.updateValueAndValidity({ emitEvent: false });
      });
    });

    effect(() => {
      const message = this.rucServerError();
      untracked(() => {
        if (message) {
          const ruc = this.form.controls.ruc;
          ruc.setErrors({ ...(ruc.errors ?? {}), conflict: message });
          ruc.markAsTouched();
        }
      });
    });
  }

  protected errorOf(field: CustomerField): string | null {
    const control = this.form.controls[field];
    const errors = control.errors;
    if (!errors || !(control.touched || control.dirty)) {
      return null;
    }
    if (errors['conflict']) return String(errors['conflict']);
    if (errors['required']) return 'Este campo es obligatorio.';
    if (errors['rucTaken']) return 'Ya existe un cliente con este RUC.';
    if (errors['rucDigits']) return 'El RUC solo lleva números.';
    if (errors['rucLength'])
      return `El RUC tiene 13 dígitos (llevas ${errors['rucLength'].actual}).`;
    if (errors['rucFormat']) return 'RUC no válido: revisa la provincia y que termine en 001.';
    if (errors['email']) return 'Correo no válido.';
    if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres.`;
    if (errors['maxlength']) return `Máximo ${errors['maxlength'].requiredLength} caracteres.`;
    return 'Valor no válido.';
  }

  protected submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.pending) {
      this.form.statusChanges
        .pipe(
          filter((s) => s !== 'PENDING'),
          take(1),
        )
        .subscribe(() => this.submit());
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.nativeElement.querySelector<HTMLElement>('[formControlName].ng-invalid')?.focus();
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({
      ruc: v.ruc.trim(),
      name: v.name.trim(),
      email: v.email.trim().toLowerCase(),
      address: v.address.trim(),
      state: v.state,
    });
  }
}
