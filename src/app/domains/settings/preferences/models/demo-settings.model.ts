/** Opciones del modo demostración (la API simulada). */
export interface DemoSettings {
  /** 0 = sin fallos · 0.3 ocasionales · 0.7 frecuentes */
  failRate: number;
  latencyMs: number;
}

export interface BusinessParams {
  country: string;
  currency: string;
  ivaPercent: number;
  lowStockThreshold: number;
}
