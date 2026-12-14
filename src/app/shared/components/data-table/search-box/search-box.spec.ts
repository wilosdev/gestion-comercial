import { TestBed } from '@angular/core/testing';
import { SearchBox } from './search-box';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('SearchBox', () => {
  function type(input: HTMLInputElement, text: string) {
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }

  it('emits once when the user stops typing, trimmed and without repeats', async () => {
    const fixture = TestBed.createComponent(SearchBox);
    fixture.componentRef.setInput('debounceMs', 50);
    await fixture.whenStable();
    const emitted: string[] = [];
    fixture.componentInstance.termChange.subscribe((t) => emitted.push(t));
    const input = (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;

    // Escribir rápido (menos de 50 ms entre teclas): una sola emisión al final
    type(input, 'c');
    await wait(10);
    type(input, 'ca');
    await wait(10);
    type(input, 'caf ');
    await wait(120);
    expect(emitted).toEqual(['caf']);

    // Mismo término (tras trim): distinctUntilChanged no lo repite
    type(input, ' caf');
    await wait(120);
    expect(emitted).toEqual(['caf']);

    type(input, 'te');
    await wait(120);
    expect(emitted).toEqual(['caf', 'te']);
  });
});
