import { barHeights, changeLabel, percentChange } from './dashboard-calc';

describe('dashboard calc', () => {
  it('percentChange compares two periods', () => {
    expect(percentChange(112, 100)).toBe(12);
    expect(percentChange(92, 100)).toBe(-8);
    expect(percentChange(50, 0)).toBeNull();
  });

  it('changeLabel uses a real minus sign and handles no data', () => {
    expect(changeLabel(12)).toBe('+12 % vs. 30 días anteriores');
    expect(changeLabel(-8)).toBe('−8 % vs. 30 días anteriores');
    expect(changeLabel(0)).toBe('0 % vs. 30 días anteriores');
    expect(changeLabel(null)).toBe('Sin datos del periodo anterior');
  });

  it('barHeights scales to the max and keeps tiny sales visible', () => {
    expect(barHeights([0, 50, 100])).toEqual([0, 50, 100]);
    expect(barHeights([1, 1000])).toEqual([2, 100]);
    expect(barHeights([0, 0])).toEqual([0, 0]);
  });
});
