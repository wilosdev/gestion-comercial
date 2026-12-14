import { TestBed } from '@angular/core/testing';
import { delay, of } from 'rxjs';

import { ProductInput } from '../../../models/product-input.model';
import { Product } from '../../../models/product.model';
import { ProductFormPresenter } from './product-form-presenter';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const PRODUCT: Product = {
  id: 'p1',
  state: 'active',
  sku: 'CAF-001',
  name: 'Café molido 500 g',
  category: 'Bebidas',
  price: 6.5,
  stock: 42,
};

/** El presenter del formulario se prueba sin store ni HTTP: inputs, outputs y validaciones */
describe('ProductFormPresenter', () => {
  async function setup(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(ProductFormPresenter);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const saved: ProductInput[] = [];
    fixture.componentInstance.save.subscribe((v) => saved.push(v));

    const type = async (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const submit = async () => {
      el.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
      await fixture.whenStable();
    };
    const errorText = (id: string) => el.querySelector(`#${id}-error`)?.textContent?.trim();
    return { fixture, el, saved, type, submit, errorText };
  }

  it('does not emit when invalid and shows the errors of every field', async () => {
    const { saved, submit, errorText } = await setup();
    await submit();

    expect(saved).toEqual([]);
    expect(errorText('sku')).toBe('Este campo es obligatorio.');
    expect(errorText('name')).toBe('Este campo es obligatorio.');
    expect(errorText('price')).toBe('Este campo es obligatorio.');
    expect(errorText('stock')).toBe('Este campo es obligatorio.');
  });

  it('validates format and ranges with clear messages', async () => {
    const { type, errorText } = await setup();
    await type('sku', 'CAF1');
    await type('name', 'Ca');
    await type('price', '0');
    await type('stock', '1.5');

    expect(errorText('sku')).toContain('Formato');
    expect(errorText('name')).toBe('Mínimo 3 caracteres.');
    expect(errorText('price')).toBe('El precio debe ser mayor que 0.');
    expect(errorText('stock')).toBe('Debe ser un número entero.');
  });

  it('emits clean values: trimmed, SKU in uppercase and numbers', async () => {
    const { saved, type, submit } = await setup();
    await type('sku', ' new-001 ');
    await type('name', '  Panela 1 kg ');
    await type('category', 'Abarrotes');
    await type('price', '2.35');
    await type('stock', '40');
    await submit();

    expect(saved).toEqual([
      {
        sku: 'NEW-001',
        name: 'Panela 1 kg',
        category: 'Abarrotes',
        price: 2.35,
        stock: 40,
        state: 'active',
      },
    ]);
  });

  it('edit mode: loads the product values and starts without changes', async () => {
    const { fixture, el } = await setup({ product: PRODUCT });
    const dirty: boolean[] = [];
    fixture.componentInstance.dirtyChange.subscribe((d) => dirty.push(d));

    expect(el.querySelector<HTMLInputElement>('#name')!.value).toBe('Café molido 500 g');
    expect(el.querySelector<HTMLInputElement>('#price')!.value).toBe('6.5');
    expect(el.querySelector('button[type="submit"]')!.textContent).toContain('Guardar cambios');

    const name = el.querySelector<HTMLInputElement>('#name')!;
    name.value = 'Café molido 1 kg';
    name.dispatchEvent(new Event('input'));
    expect(dirty).toEqual([true]);
  });

  it('async validator: marks the SKU as taken', async () => {
    const { type, errorText } = await setup({ skuCheck: () => of(true) });
    await type('sku', 'CAF-001');
    await wait(450); // debounce del validador
    expect(errorText('sku')).toBe('Ya existe un producto con este SKU.');
  });

  // Bug encontrado: pulsar Guardar mientras se comprobaba el SKU no hacía nada
  it('waits for the async SKU check and then saves (the click is not lost)', async () => {
    const { saved, type, submit } = await setup({ skuCheck: () => of(false).pipe(delay(100)) });
    await type('name', 'Panela 1 kg');
    await type('category', 'Abarrotes');
    await type('price', '2.35');
    await type('stock', '40');
    await type('sku', 'PAN-100'); // empieza la comprobación (debounce 400 ms + 100 ms)
    await submit();
    expect(saved).toEqual([]); // todavía comprobando

    await wait(700);
    expect(saved.map((p) => p.sku)).toEqual(['PAN-100']);
  });

  it('shows the 409 from the server on the SKU field', async () => {
    const { fixture, type, errorText } = await setup();
    await type('sku', 'CAF-001');
    fixture.componentRef.setInput('skuServerError', 'Ya existe un producto con SKU CAF-001');
    await fixture.whenStable();
    expect(errorText('sku')).toBe('Ya existe un producto con SKU CAF-001');
  });

  it('cancel emits cancelled', async () => {
    const { fixture, el } = await setup();
    let cancelled = false;
    fixture.componentInstance.cancelled.subscribe(() => (cancelled = true));
    el.querySelector<HTMLButtonElement>('button[type="button"]')!.click();
    expect(cancelled).toBe(true);
  });
});
