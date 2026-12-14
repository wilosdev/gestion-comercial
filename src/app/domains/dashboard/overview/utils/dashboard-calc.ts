/**
 * Variación porcentual entre dos periodos, redondeada a entero.
 * null cuando no hay base de comparación (periodo anterior en 0).
 */
export function percentChange(current: number, previous: number): number | null {
  if (!previous) {
    return null;
  }
  return Math.round(((current - previous) / previous) * 100);
}

/** "+12 % vs. 30 días anteriores" · "−8 % …" · "Sin datos del periodo anterior" */
export function changeLabel(change: number | null): string {
  if (change === null) {
    return 'Sin datos del periodo anterior';
  }
  const sign = change > 0 ? '+' : change < 0 ? '−' : '';
  return `${sign}${Math.abs(change)} % vs. 30 días anteriores`;
}

/** Altura de cada barra en % del máximo (mínimo visible 2 % si hubo ventas). */
export function barHeights(totals: readonly number[]): number[] {
  const max = Math.max(0, ...totals);
  return totals.map((t) => (max ? Math.max(t > 0 ? 2 : 0, Math.round((t / max) * 100)) : 0));
}
