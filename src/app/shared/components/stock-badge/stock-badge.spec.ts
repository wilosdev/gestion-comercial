import { TestBed } from '@angular/core/testing';
import { StockBadge } from './stock-badge';

describe('StockBadge', () => {
  async function render(stock: number) {
    const fixture = TestBed.createComponent(StockBadge);
    fixture.componentRef.setInput('stock', stock);
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).querySelector('span') as HTMLSpanElement;
  }

  it('is red and says "Sin stock" at 0', async () => {
    const badge = await render(0);
    expect(badge.textContent?.trim()).toBe('Sin stock');
    expect(badge.className).toContain('text-rose-700');
  });

  it('is amber when stock is below 10', async () => {
    const badge = await render(9);
    expect(badge.textContent?.trim()).toBe('9 u.');
    expect(badge.className).toContain('text-amber-700');
  });

  it('is green when stock is 10 or more', async () => {
    const badge = await render(10);
    expect(badge.className).toContain('text-emerald-700');
  });
});
