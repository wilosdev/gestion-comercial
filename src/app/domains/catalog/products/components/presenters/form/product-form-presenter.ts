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

import { ProductInput } from '../../../models/product-input.model';
import { Product } from '../../../models/product.model';
import {
  SkuCheck,
  integer,
  maxDecimals,
  skuAvailable,
  skuFormat,
} from '../../../utils/product-validators';

type ProductField = 'sku' | 'name' | 'category' | 'price' | 'stock';

/**
 * PRESENTER del formulario de producto (crear y editar).
 * Es dueño del formulario reactivo y sus validaciones, pero NO sabe guardar:
 * emite `save` con los datos limpios y el container decide qué hacer.
 */
@Component({
  selector: 'app-product-form-presenter',
  imports: [ReactiveFormsModule],
  templateUrl: './product-form-presenter.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormPresenter {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  // --- entradas del container ---
  /** null = crear · Product = editar (se cargan sus valores) */
  readonly product = input<Product | null>(null);
  readonly categories = input<string[]>([]);
  readonly saving = input(false);
  /** Comprueba en el servidor si el SKU ya existe (validador asíncrono) */
  readonly skuCheck = input<SkuCheck | null>(null);
  /** Error del servidor sobre el SKU (409 al guardar) */
  readonly skuServerError = input<string | null>(null);

  protected readonly form = this.fb.group({
    sku: ['', [Validators.required, skuFormat]],
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    category: ['', [Validators.required, Validators.maxLength(40)]],
    price: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0.01),
      maxDecimals(2),
    ]),
    stock: this.fb.control<number | null>(null, [Validators.required, Validators.min(0), integer]),
    state: this.fb.control<'active' | 'inactive'>('active'),
  });

  /** Estado del formulario como signal: la plantilla se actualiza también con el validador async */
  protected readonly status = toSignal(this.form.statusChanges, { initialValue: this.form.status });

  // --- salidas hacia el container ---
  readonly save = output<ProductInput>();
  readonly cancelled = output<void>();
  /** true cuando hay cambios sin guardar (para el guard canDeactivate) */
  readonly dirtyChange = outputFromObservable(
    this.form.events.pipe(
      map(() => this.form.dirty),
      distinctUntilChanged(),
    ),
  );

  constructor() {
    // Editar: cargar los valores del producto y dejar el formulario "limpio" (pristine)
    effect(() => {
      const p = this.product();
      untracked(() => {
        if (p) {
          this.form.reset({
            sku: p.sku,
            name: p.name,
            category: p.category,
            price: p.price,
            stock: p.stock,
            state: p.state === 'inactive' ? 'inactive' : 'active',
          });
        }
      });
    });

    // Validador asíncrono del SKU (lo entrega el container porque necesita el store).
    // Si el SKU es el mismo del producto que se edita, no se consulta al servidor.
    effect(() => {
      const check = this.skuCheck();
      untracked(() => {
        const sku = this.form.controls.sku;
        const validator = check ? skuAvailable(check) : null;
        sku.setAsyncValidators(
          validator
            ? (control) => {
                const original = this.product()?.sku;
                const unchanged =
                  !!original &&
                  String(control.value ?? '')
                    .trim()
                    .toUpperCase() === original.toUpperCase();
                return unchanged ? of(null) : validator(control);
              }
            : null,
        );
        sku.updateValueAndValidity({ emitEvent: false });
      });
    });

    // 409 del servidor: el error se muestra en el campo SKU
    effect(() => {
      const message = this.skuServerError();
      untracked(() => {
        if (message) {
          const sku = this.form.controls.sku;
          sku.setErrors({ ...(sku.errors ?? {}), conflict: message });
          sku.markAsTouched();
        }
      });
    });
  }

  /** Mensaje de error del campo, solo después de que el usuario lo tocó */
  protected errorOf(field: ProductField): string | null {
    const control = this.form.controls[field];
    const errors = control.errors;
    if (!errors || !(control.touched || control.dirty)) {
      return null;
    }
    // El error del servidor (409) es el más relevante: va primero
    if (errors['conflict']) return String(errors['conflict']);
    if (errors['required']) return 'Este campo es obligatorio.';
    if (errors['skuTaken']) return 'Ya existe un producto con este SKU.';
    if (errors['skuFormat']) return 'Formato: 2 a 4 letras, guion y 3 números (ej. CAF-001).';
    if (errors['minlength']) return `Mínimo ${errors['minlength'].requiredLength} caracteres.`;
    if (errors['maxlength']) return `Máximo ${errors['maxlength'].requiredLength} caracteres.`;
    if (errors['min'])
      return field === 'price' ? 'El precio debe ser mayor que 0.' : 'No puede ser negativo.';
    if (errors['integer']) return 'Debe ser un número entero.';
    if (errors['maxDecimals']) return 'Máximo 2 decimales.';
    return 'Valor no válido.';
  }

  protected submit(): void {
    if (this.saving()) {
      return;
    }
    // Validación asíncrona en curso (p. ej. comprobando el SKU): esperar y luego enviar
    if (this.form.pending) {
      this.form.statusChanges
        .pipe(
          filter((status) => status !== 'PENDING'),
          take(1),
        )
        .subscribe(() => this.submit());
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Llevar el foco al primer campo con error
      this.host.nativeElement.querySelector<HTMLElement>('[formControlName].ng-invalid')?.focus();
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({
      sku: v.sku.trim().toUpperCase(),
      name: v.name.trim(),
      category: v.category.trim(),
      price: Number(v.price),
      stock: Number(v.stock),
      state: v.state,
    });
  }
}
