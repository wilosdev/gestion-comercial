/** Clave de localStorage donde se guardan las opciones del modo demostración. */
export const MOCK_SETTINGS_KEY = 'gc.mock-settings';

export interface MockConfig {
  /**
   * Probabilidad (0 a 1) de que el LISTADO de productos responda 503 "No disponible".
   * 0 = nunca (por defecto). Desde Configuración → «Simular fallos de red» pasa a 0.3:
   * así se ven los reintentos y los mensajes de error cuando uno quiere, no al azar.
   */
  failRate: number;
  /** Latencia simulada de la red (ms) para cada respuesta del mock. */
  latencyMs: number;
}

export const DEFAULT_MOCK_CONFIG: MockConfig = { failRate: 0, latencyMs: 350 };

/**
 * localStorage SOLO en el navegador. En el servidor (SSR) no se toca: Node 22+ trae un
 * localStorage experimental que avisa con un ExperimentalWarning apenas se lee `globalThis.localStorage`.
 */
function browserStorage(): Storage | null {
  return typeof window === 'undefined' ? null : window.localStorage;
}

/** Lee lo guardado en Configuración. En el servidor (SSR): valores por defecto. */
function load(): MockConfig {
  try {
    const saved = JSON.parse(browserStorage()?.getItem(MOCK_SETTINGS_KEY) ?? 'null');
    return { ...DEFAULT_MOCK_CONFIG, ...(saved ?? {}) };
  } catch {
    return { ...DEFAULT_MOCK_CONFIG };
  }
}

/**
 * Configuración VIVA del mock: un objeto (no constantes sueltas) para poder cambiarlo
 * en caliente desde Configuración y desde las pruebas.
 */
export const MOCK_CONFIG: MockConfig = load();

/** Aplica y guarda nuevas opciones (lo usa la página de Configuración). */
export function updateMockConfig(changes: Partial<MockConfig>): MockConfig {
  Object.assign(MOCK_CONFIG, changes);
  try {
    browserStorage()?.setItem(MOCK_SETTINGS_KEY, JSON.stringify(MOCK_CONFIG));
  } catch {
    // modo privado o almacenamiento lleno: se aplica igual, solo no se recuerda
  }
  return { ...MOCK_CONFIG };
}

/** Menos de esta cantidad = stock bajo (igual que LOW_STOCK_THRESHOLD del front). */
export const LOW_STOCK = 10;
