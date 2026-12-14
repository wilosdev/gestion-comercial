import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { outputFromObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { distinctUntilChanged, map } from 'rxjs';

import { ManualMovementType, MovementInput } from '../../../models/movement-input.model';
import { MovementProduct } from '../../../models/movement-product.model';
import { MANUAL_TYPES, stockAfter } from '../../../utils/movement-types';
import { notBelowZero } from '../../../utils/movement-validators';

/**
 * PRESENTER del formulario de movimiento (entrada o ajuste).
 * Muestra en tiempo real: stock actual → stock resultante.
 * Validación de grupo: un ajuste negativo no puede dejar el stock bajo cero.
 */
@Component({
  selector: 'app-movement-form-presenter',
  imports: [ReactiveFormsModule],
  templateUrl: './movement-form-presenter.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovementFormPresenter {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly products = input<MovementProduct[]>([]);
  /** Producto elegido de antemano (desde Existencias: ?productId=) */
  readonly productId = input<string | undefined>(undefined);
  readonly saving = input(false);
  readonly serverError = input<string | null>(null);

  protected readonly types = MANUAL_TYPES;

  private readonly productMap = computed(
    () => new Map(this.products().map((p) => [p.id, p] as const)),
  );

  protected readonly form = this.fb.group(
    {
      productId: ['', Validators.required],
      type: this.fb.control<ManualMovementType>('purchase'),
      quantity: this.fb.control<number | null>(null, [
        Validators.required,
        Validators.min(1),
        Validators.max(100000),
        Validators.pattern(/^\d+$/),
      ]),
      reason: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
      reference: ['', Validators.maxLength(40)],
    },
    { validators: notBelowZero((id) => this.productMap().get(id)?.stock) },
  );

  private readonly value = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });
  private readonly statusSignal = toSignal(this.form.statusChanges, {
    initialValue: this.form.status,
  });

  protected readonly selected = computed(() => this.productMap().get(this.value().productId ?? ''));
  /** Vista previa del saldo */
  protected readonly preview = computed(() => {
    const product = this.selected();
    const v = this.value();
    if (!product) {
      return null;
    }
    const after = stockAfter(product.stock, v.type ?? 'purchase', Number(v.quantity));
    return { before: product.stock, after };
  });
  protected readonly typeHint = computed(
    () => MANUAL_TYPES.find((t) => t.value === this.value().type)?.hint ?? '',
  );

  readonly save = output<MovementInput>();
  readonly cancelled = output<void>();
  readonly dirtyChange = outputFromObservable(
    this.form.events.pipe(
      map(() => this.form.dirty),
      distinctUntilChanged(),
    ),
  );

  constructor() {
    // Preselección desde la URL, cuando ya llegaron los productos
    effect(() => {
      const id = this.productId();
      const known = !!id && this.productMap().has(id);
      untracked(() => {
        if (known && !this.form.controls.productId.value) {
          this.form.controls.productId.setValue(id!);
        }
      });
    });
    // Productos recargados (p. ej. tras un 409): revalidar el saldo
    effect(() => {
      this.productMap();
      untracked(() => this.form.updateValueAndValidity());
    });
  }

  protected errorOf(field: 'productId' | 'quantity' | 'reason' | 'reference'): string | null {
    this.statusSignal();
    const control = this.form.controls[field];
    if (!(control.touched || control.dirty)) {
      return null;
    }
    const e = control.errors;
    if (e?.['required'])
      return field === 'productId' ? 'Elige un producto.' : 'Este campo es obligatorio.';
    if (e?.['min']) return 'Mínimo 1 unidad.';
    if (e?.['max']) return 'Cantidad demasiado grande.';
    if (e?.['pattern']) return 'Solo números enteros.';
    if (e?.['minlength']) return `Mínimo ${e['minlength'].requiredLength} caracteres.`;
    if (e?.['maxlength']) return `Máximo ${e['maxlength'].requiredLength} caracteres.`;
    if (field === 'quantity' && this.form.errors?.['belowZero']) {
      const available = this.form.errors['belowZero'].available as number;
      return `No puedes retirar más de lo que hay (${available}).`;
    }
    return null;
  }

  protected submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.nativeElement
        .querySelector<HTMLElement>('select.ng-invalid, input.ng-invalid, textarea.ng-invalid')
        ?.focus();
      if (this.form.errors?.['belowZero']) {
        this.host.nativeElement.querySelector<HTMLElement>('#quantity')?.focus();
      }
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({
      productId: v.productId,
      type: v.type,
      quantity: Number(v.quantity),
      reason: v.reason.trim(),
      reference: v.reference.trim(),
    });
  }
}
