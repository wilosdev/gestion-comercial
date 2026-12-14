import { DOCUMENT, InjectionToken, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** Nombre del sitio: va al final del <title> y en og:site_name. */
export const SITE_NAME = 'Gestión Comercial';

type Env = Record<string, string | undefined>;

/**
 * URL pública del sitio, sin "/" final. Se usa para el canonical, og:url y og:image,
 * que deben ser absolutos.
 *  - En el SERVIDOR (lo que lee Google): variable SITE_URL, o la que define Render
 *    (RENDER_EXTERNAL_URL), o http://localhost:4000.
 *  - En el NAVEGADOR: el origen de la página que se está viendo.
 */
export const SITE_URL = new InjectionToken<string>('SITE_URL', {
  providedIn: 'root',
  factory: () => {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      return inject(DOCUMENT).location.origin;
    }
    const env: Env = (globalThis as { process?: { env: Env } }).process?.env ?? {};
    return (env['SITE_URL'] ?? env['RENDER_EXTERNAL_URL'] ?? 'http://localhost:4000').replace(
      /\/$/,
      '',
    );
  },
});
