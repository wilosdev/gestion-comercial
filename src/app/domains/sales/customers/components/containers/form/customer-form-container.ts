import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { API_URL } from '@core/api/config/api-url';
import { errorMessage } from '@core/api/functions';
import { HasUnsavedChanges } from '@core/guards/unsaved-changes.guard';
import { PageHeader } from '@shared/components/data-table';
import { CustomerInput } from '../../../models/customer-input.model';
import { Customer } from '../../../models/customer.model';
import { CustomersStore } from '../../../store/customers-store';
import { RucCheck } from '../../../utils/customer-validators';
import { CustomerFormPresenter } from '../../presenters/form/customer-form-presenter';

/**
 * CONTAINER del formulario de cliente:
 *   /sales/customers/new        → crear
 *   /sales/customers/:id/edit   → editar
 * Al guardar vuelve al listado (los clientes no tienen pantalla de detalle).
 */
@Component({
  selector: 'app-customer-form-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, PageHeader, CustomerFormPresenter],
  template: `
    <a
      routerLink="/sales/customers"
      class="mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-100"
    >
      ← Volver a clientes
    </a>

    <app-page-header
      [title]="isEdit() ? 'Editar cliente' : 'Nuevo cliente'"
      [subtitle]="
        isEdit() ? 'Modifica los datos y guarda los cambios.' : 'Completa los datos del cliente.'
      "
    />

    <div class="max-w-3xl">
      @if (isEdit() && customer.isLoading() && !customer.hasValue()) {
        <div
          class="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          role="status"
          aria-label="Cargando cliente"
        ></div>
      } @else if (customerError(); as error) {
        <div
          class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          role="alert"
        >
          <p class="font-semibold">{{ error }}</p>
          <button
            type="button"
            class="mt-2 text-sm font-semibold underline"
            (click)="customer.reload()"
          >
            Reintentar
          </button>
        </div>
      } @else {
        <app-customer-form-presenter
          [customer]="customer.hasValue() ? customer.value() : null"
          [saving]="store.saving()"
          [rucCheck]="rucCheck"
          [rucServerError]="rucError()"
          (save)="save($event)"
          (cancelled)="cancel()"
          (dirtyChange)="dirty = $event"
        />
      }
    </div>
  `,
})
export default class CustomerFormContainer implements HasUnsavedChanges {
  private readonly apiUrl = inject(API_URL);
  private readonly router = inject(Router);
  private readonly alert = inject(AlertService);
  protected readonly store = inject(CustomersStore);

  readonly id = input<string>();
  protected readonly isEdit = computed(() => !!this.id());

  protected readonly customer = httpResource<Customer>(() =>
    this.id() ? `${this.apiUrl}/customers/${this.id()}` : undefined,
  );
  protected readonly customerError = computed(() =>
    this.customer.error()
      ? errorMessage(this.customer.error(), 'No se pudo cargar el cliente.')
      : null,
  );

  protected readonly rucError = signal<string | null>(null);
  protected dirty = false;

  protected readonly rucCheck: RucCheck = (ruc) => this.store.rucExists(ruc, this.id());

  hasUnsavedChanges(): boolean {
    return this.dirty;
  }

  protected save(input: CustomerInput): void {
    const id = this.id();
    this.rucError.set(null);
    (id ? this.store.update(id, input) : this.store.create(input)).subscribe({
      next: (saved) => {
        this.dirty = false;
        this.alert.success(id ? 'Cliente actualizado' : `Cliente "${saved.name}" creado`);
        this.router.navigate(['/sales/customers']);
      },
      error: (err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 409) {
          this.rucError.set(errorMessage(err, 'El RUC ya está registrado.'));
        } else {
          this.alert.error(errorMessage(err, 'No se pudo guardar el cliente.'));
        }
      },
    });
  }

  protected cancel(): void {
    this.router.navigate(['/sales/customers']);
  }
}
