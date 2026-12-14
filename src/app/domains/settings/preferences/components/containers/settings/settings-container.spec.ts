import { TestBed } from '@angular/core/testing';

import {
  DEFAULT_MOCK_CONFIG,
  MOCK_CONFIG,
  MOCK_SETTINGS_KEY,
} from '@core/mock/api/constants/constants';
import SettingsContainer from './settings-container';

describe('SettingsContainer', () => {
  afterEach(() => {
    Object.assign(MOCK_CONFIG, DEFAULT_MOCK_CONFIG, { failRate: 0 });
    localStorage.removeItem(MOCK_SETTINGS_KEY);
  });

  async function render() {
    const fixture = TestBed.createComponent(SettingsContainer);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const choose = async (id: string) => {
      el.querySelector<HTMLInputElement>(`#${id}`)!.click();
      await fixture.whenStable();
    };
    return { el, choose };
  }

  it('applies the demo options to the mock immediately and remembers them', async () => {
    const { el, choose } = await render();
    expect(el.querySelector<HTMLInputElement>('#fail-off')!.checked).toBe(true);

    await choose('fail-often');
    await choose('latency-slow');

    expect(MOCK_CONFIG).toMatchObject({ failRate: 0.7, latencyMs: 1500 });
    expect(JSON.parse(localStorage.getItem(MOCK_SETTINGS_KEY)!)).toEqual({
      failRate: 0.7,
      latencyMs: 1500,
    });
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Guardado');
  });

  it('shows the business parameters', async () => {
    const { el } = await render();
    const text = el.textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('Ecuador');
    expect(text).toContain('15 %');
    expect(text).toContain('menos de 10 unidades');
  });
});
