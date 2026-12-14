/** Cantidad de páginas (mínimo 1, aunque no haya resultados). */
export function totalPages(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}
