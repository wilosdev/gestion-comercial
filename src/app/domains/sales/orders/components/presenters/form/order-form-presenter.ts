import { CurrencyPipe } from '@angular/common';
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
import {
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { distinctUntilChanged, map } from 'rxjs';

import { Icon } from '@shared/components/icon/icon';
import { OrderInput } from '../../../models/order-input.model';
import { OrderCustomer, OrderProduct } from '../../../models/order-product.model';
import { DraftLine, IVA_RATE, calculateTotals } from '../../../utils/order-calc';
import { minLines, stockAvailable, uniqueProducts } from '../../../utils/order-validators';

type LineGroup = FormGroup<{
  productId: FormControl<string>;
  quantity: FormControl<number | null>;
}>;

/**
 * PRESENTER del formulario de pedido: el formulario complejo de la app.
 *
 *  - Líneas dinámicas con FormArray: agregar y quitar productos.
 *  - Validación cruzada por línea (cantidad ≤ stock del producto elegido).
 *  - Validaciones del FormArray: al menos una línea y sin productos repetidos.
 *  - Totales en tiempo real (subtotal, IVA 15 %, total) con signals + función pura.
 *
 * No sabe guardar ni de dónde salen clientes y productos: los recibe y emite `save`.
 */
@Component({
  selector: 'app-order-form-presenter',
  imports: [ReactiveFormsModule, CurrencyPipe, Icon],
  templateUrl: './order-form-presenter.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderFormPresenter {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  // --- entradas del container ---
  readonly customers = input<OrderCustomer[]>([]);
  readonly products = input<OrderProduct[]>([]);
  readonly saving = input(false);
  /** Error del servidor al guardar (p. ej. 409 por stock insuficiente) */
  readonly serverError = input<string | null>(null);

  protected readonly ivaPercent = IVA_RATE * 100;

  protected readonly form = this.fb.group({
    customerId: ['', Validators.required],
    lines: this.fb.array<LineGroup>([], [minLines(1), uniqueProducts]),
    notes: ['', Validators.maxLength(200)],
  });

  protected get lines() {
    return this.form.controls.lines;
  }

  /** Productos por id: búsquedas O(1) para precios, stock y validación */
  private readonly productMap = computed(
    () => new Map(this.products().map((p) => [p.id, p] as const)),
  );

  /** Valor del formulario como signal → los totales se recalculan solos al escribir */
  private readonly value = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });
  private readonly statusSignal = toSignal(this.form.statusChanges, {
    initialValue: this.form.status,
  });

  protected readonly totals = computed(() =>
    calculateTotals((this.value().lines ?? []) as DraftLine[], this.productMap()),
  );

  /** Ids ya elegidos (para deshabilitarlos en las demás líneas) */
  protected readonly chosenIds = computed(
    () => new Set((this.value().lines ?? []).map((l) => l.productId).filter(Boolean)),
  );

  // --- salidas hacia el container ---
  readonly save = output<OrderInput>();
  readonly cancelled = output<void>();
  readonly dirtyChange = outputFromObservable(
    this.form.events.pipe(
      map(() => this.form.dirty),
      distinctUntilChanged(),
    ),
  );

  constructor() {
    this.addLine();
    this.form.markAsPristine();

    // Cuando llegan (o se recargan) los productos, revalidar el stock de cada línea
    effect(() => {
      this.productMap();
      untracked(() => {
        this.lines.controls.forEach((line) => line.updateValueAndValidity({ emitEvent: false }));
        this.lines.updateValueAndValidity();
      });
    });
  }

  protected addLine(): void {
    this.lines.push(
      this.fb.group(
        {
          productId: ['', Validators.required],
          quantity: this.fb.control<number | null>(1, [
            Validators.required,
            Validators.min(1),
            Validators.pattern(/^\d+$/),
          ]),
        },
        { validators: stockAvailable((id) => this.productMap().get(id)?.stock) },
      ),
    );
    this.form.markAsDirty();
  }

  protected removeLine(index: number): void {
    this.lines.removeAt(index);
    this.lines.markAsTouched();
    this.form.markAsDirty();
  }

  protected isTaken(productId: string, current: string): boolean {
    return productId !== current && this.chosenIds().has(productId);
  }

  // --- mensajes de error ---
  protected customerError(): string | null {
    const c = this.form.controls.customerId;
    return c.invalid && c.touched ? 'Elige un cliente.' : null;
  }

  protected productError(index: number): string | null {
    const line = this.lines.at(index);
    const productId = line.controls.productId;
    if (productId.invalid && productId.touched) {
      return 'Elige un producto.';
    }
    const duplicated = (this.lines.errors?.['duplicatedProducts'] as string[] | undefined) ?? [];
    return duplicated.includes(productId.value) ? 'Producto repetido en otra línea.' : null;
  }

  protected quantityError(index: number): string | null {
    const line = this.lines.at(index);
    const q = line.controls.quantity;
    if (!(q.touched || q.dirty || line.touched)) {
      return null;
    }
    if (q.errors?.['required']) return 'Indica la cantidad.';
    if (q.errors?.['min']) return 'Mínimo 1 unidad.';
    if (q.errors?.['pattern']) return 'Solo números enteros.';
    const stock = line.errors?.['stock'] as { available: number } | undefined;
    if (stock) return stock.available ? `Solo hay ${stock.available} en stock.` : 'Sin stock.';
    return null;
  }

  protected linesError(): string | null {
    // Leer el status (signal) mantiene la vista al día con los cambios del FormArray
    this.statusSignal();
    return this.lines.errors?.['minLines'] && this.lines.touched
      ? 'Agrega al menos un producto al pedido.'
      : null;
  }

  protected submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.nativeElement
        .querySelector<HTMLElement>('select.ng-invalid, input.ng-invalid, .line.ng-invalid input')
        ?.focus();
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({
      customerId: v.customerId,
      lines: v.lines.map((l) => ({ productId: l.productId, quantity: Number(l.quantity) })),
      notes: v.notes.trim(),
    });
  }
}
