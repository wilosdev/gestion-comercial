import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { AlertService } from '@core/alert/alert.service';
import { MOCK_CONFIG } from '@core/mock/api/constants/constants';
import { CUSTOMERS } from '@core/mock/api/data/customer.data';
import { mockApiInterceptor } from '@core/mock/api/interceptor/mock-api.interceptor';
import { CustomersStore } from '../../../store/customers-store';
import CustomerFormContainer from './customer-form-container';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const spyNavigate = () => vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

/** Integración: container + presenter + store + API simulada */
describe('CustomerFormContainer', () => {
  let calls: string[];
  let navigate: ReturnType<typeof spyNavigate>;

  beforeEach(() => {
    MOCK_CONFIG.failRate = 0;
    calls = [];
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([mockApiInterceptor])),
        provideRouter([]),
        CustomersStore,
        {
          provide: AlertService,
          useValue: {
            success: async (m: string) => void calls.push('success:' + m),
            error: async (m: string) => void calls.push('error:' + m),
            info: async () => undefined,
            confirm: async () => true,
          },
        },
      ],
    });
    navigate = spyNavigate();
  });

  async function render(id?: string) {
    const fixture = TestBed.createComponent(CustomerFormContainer);
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    await wait(450);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const type = async (field: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#${field}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const submit = async () => {
      el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
      await wait(1300); // validación async del RUC + guardar
      await fixture.whenStable();
    };
    const errorText = (field: string) => el.querySelector(`#${field}-error`)?.textContent?.trim();
    return { fixture, el, type, submit, errorText };
  }

  it('creates a customer and goes back to the list', async () => {
    const { type, submit } = await render();
    await type('ruc', '1702345678001');
    await type('name', 'Ferretería El Clavo');
    await type('email', 'Ventas@ElClavo.ec');
    await type('address', 'Av. Mariscal Sucre S12-40, Quito');
    await submit();

    const created = CUSTOMERS.find((c) => c.ruc === '1702345678001');
    expect(created).toMatchObject({ name: 'Ferretería El Clavo', email: 'ventas@elclavo.ec' });
    expect(calls).toEqual(['success:Cliente "Ferretería El Clavo" creado']);
    expect(navigate).toHaveBeenCalledWith(['/sales/customers']);
  });

  it('shows a clear error when the RUC is malformed or already registered', async () => {
    const { type, errorText } = await render();
    await type('ruc', '1790012345');
    expect(errorText('ruc')).toBe('El RUC tiene 13 dígitos (llevas 10).');

    await type('ruc', '1790012345001'); // Comercial Andina
    await wait(900);
    expect(errorText('ruc')).toBe('Ya existe un cliente con este RUC.');
  });

  it('loads the customer when editing and saves without re-checking its own RUC', async () => {
    const { el, type, submit } = await render('c2');
    expect(el.querySelector<HTMLInputElement>('#name')!.value).toBe('Distribuidora del Pacífico');
    await type('address', 'Av. Francisco de Orellana 234, Guayaquil');
    await submit();

    expect(CUSTOMERS.find((c) => c.id === 'c2')!.address).toBe(
      'Av. Francisco de Orellana 234, Guayaquil',
    );
    expect(calls).toEqual(['success:Cliente actualizado']);
  });
});
