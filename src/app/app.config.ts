import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
  withIncrementalHydration,
} from '@angular/platform-browser';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  TitleStrategy,
  provideRouter,
  withAutoCleanupInjectors,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
} from '@angular/router';

import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { provideMockApi } from '@core/mock/api/backend/mock-api.backend';
import { SelectivePreloadingStrategy } from '@core/routing/selective-preloading.strategy';
import { SeoTitleStrategy } from '@core/seo/seo-title.strategy';
import { routes } from './app.routes';

/**
 * true  → las peticiones a /api las responde la API simulada en memoria (core/mock).
 * false → van al backend real. La URL base se define con API_URL (por defecto '/api').
 */
const USE_MOCK_API = true;

// Los servicios globales de `core` se registran AQUÍ, una sola vez.
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withAutoCleanupInjectors: al salir de una ruta se destruye su injector y con él
    // los stores de `providers` (p. ej. ProductsStore). Sin esto Angular los conserva.
    // withPreloading: tras cargar la pantalla, descarga en segundo plano las rutas con
    // data.preload = true (pedidos y productos), así el primer clic ya no espera el chunk.
    provideRouter(
      routes,
      withComponentInputBinding(),
      withAutoCleanupInjectors(),
      withPreloading(SelectivePreloadingStrategy),
      // Cada pantalla nueva empieza arriba; "atrás" vuelve a la posición anterior.
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideHttpClient(withFetch(), withInterceptors([errorInterceptor])),
    // La API simulada reemplaza al backend de HttpClient (ver mock-api.backend.ts)
    ...(USE_MOCK_API ? provideMockApi() : []),
    // <title> + robots en cada navegación (servidor y navegador)
    { provide: TitleStrategy, useClass: SeoTitleStrategy },
    // Hidratación: el navegador REUTILIZA el HTML del servidor en vez de volver a pintarlo.
    //  - withEventReplay: los clics hechos antes de que cargue el JS no se pierden.
    //  - withIncrementalHydration: habilita @defer (hydrate on …) por bloques.
    //  - La caché de transferencia HTTP viene activada: lo que pidió el servidor
    //    (productos de la tienda) no se vuelve a pedir en el navegador.
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
  ],
};
