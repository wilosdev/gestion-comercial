import { TestBed } from '@angular/core/testing';
import { Paginator } from './paginator';

describe('Paginator', () => {
  async function setup(page: number, total: number, pageSize = 5) {
    const fixture = TestBed.createComponent(Paginator);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('pageSize', pageSize);
    fixture.componentRef.setInput('total', total);
    await fixture.whenStable();
    return fixture;
  }

  it('shows the range and a window of pages around the current one', async () => {
    const fixture = await setup(4, 60);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('16–20 de 60');
    const pages = Array.from(
      el.querySelectorAll('button[aria-current], button:not([aria-label])'),
    ).map((b) => b.textContent?.trim());
    expect(pages).toEqual(['2', '3', '4', '5', '6']);
  });

  it('emits the next page and disables "previous" on page 1', async () => {
    const fixture = await setup(1, 12);
    const emitted: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => emitted.push(p));
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector<HTMLButtonElement>('[aria-label="Página anterior"]')?.disabled).toBe(
      true,
    );
    el.querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')?.click();
    expect(emitted).toEqual([2]);
  });
});
