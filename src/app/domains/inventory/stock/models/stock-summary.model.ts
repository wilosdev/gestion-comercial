/** Resumen de /api/inventory/summary para las tarjetas. */
export interface StockSummary {
  products: number;
  units: number;
  /** Σ precio × stock (USD) */
  value: number;
  lowStock: number;
  outOfStock: number;
}
