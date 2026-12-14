let seq = 100;

/** Genera ids únicos para los registros creados en el mock: p101, c102… */
export function nextId(prefix: string): string {
  return `${prefix}${++seq}`;
}
