import { TestBed } from '@angular/core/testing';

import { MovementInput } from '../../../models/movement-input.model';
import { MovementFormPresenter } from './movement-form-presenter';

const PRODUCTS = [
  { id: 'p1', sku: 'CAF-001', name: 'Café', stock: 8 },
  { id: 'p2', sku: 'AZU-100', name: 'Azúcar', stock: 50 },
];

describe('MovementFormPresenter', () => {
  async function setup(productId?: string) {
    const fixture = TestBed.createComponent(MovementFormPresenter);
    fixture.componentRef.setInput('products', PRODUCTS);
    if (productId) {
      fixture.componentRef.setInput('productId', productId);
    }
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const saved: MovementInput[] = [];
    fixture.componentInstance.save.subscribe((v) => saved.push(v));
    const set = async (selector: string, value: string, event = 'input') => {
      const field = el.querySelector<HTMLInputElement>(selector)!;
      field.value = value;
      field.dispatchEvent(new Event(event));
      field.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const choose = async (type: string) => {
      el.querySelector<HTMLInputElement>(`#type-${type}`)!.click();
      await fixture.whenStable();
    };
    const submit = async () => {
      el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };
    const preview = () =>
      el.querySelector('[data-testid=preview]')?.textContent?.replace(/\s+/g, ' ').trim();
    return { el, saved, set, choose, submit, preview };
  }

  it('preselects the product from the URL and previews the resulting stock', async () => {
    const { el, set, choose, preview } = await setup('p1');
    expect(el.querySelector<HTMLSelectElement>('#productId')!.value).toBe('p1');
    await set('#quantity', '12');
    expect(preview()).toBe('8 → 20');
    await choose('adjust-out');
    await set('#quantity', '3');
    expect(preview()).toBe('8 → 5');
  });

  it('does not allow an adjustment that leaves negative stock', async () => {
    const { el, saved, set, choose, submit } = await setup('p1');
    await choose('adjust-out');
    await set('#quantity', '9');
    await set('#reason', 'Producto vencido');
    await submit();
    expect(saved).toEqual([]);
    expect(el.textContent).toContain('No puedes retirar más de lo que hay (8).');
  });

  it('emits a clean MovementInput', async () => {
    const { saved, set, submit } = await setup();
    await set('#productId', 'p2', 'change');
    await set('#quantity', '24');
    await set('#reason', '  Compra semanal ');
    await set('#reference', ' FAC-9 ');
    await submit();
    expect(saved).toEqual([
      {
        productId: 'p2',
        type: 'purchase',
        quantity: 24,
        reason: 'Compra semanal',
        reference: 'FAC-9',
      },
    ]);
  });
});
