/** Extrae un mensaje legible de un error HTTP ({ error: { message } }) o devuelve el genérico. */
export function errorMessage(err: unknown, fallback = 'Ocurrió un error inesperado.'): string {
  if (typeof err === 'object' && err !== null && 'error' in err) {
    const body = (err as { error: unknown }).error;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      return String((body as { message: unknown }).message);
    }
  }
  return fallback;
}
