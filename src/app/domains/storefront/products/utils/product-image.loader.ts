import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { Provider } from '@angular/core';

/** Anchos que existen en public/images/products (<slug>-400.webp y <slug>-800.webp). */
export const PRODUCT_IMAGE_WIDTHS = [400, 800] as const;

/**
 * Loader de NgOptimizedImage: traduce (nombre, ancho pedido) → archivo real.
 * NgOptimizedImage arma el srcset llamándolo con varios anchos; aquí se elige
 * el archivo más pequeño que alcance (o el mayor que haya; también si no piden ancho).
 *   { src: 'arroz-extra-5-kg', width: 640 } → /images/products/arroz-extra-5-kg-800.webp
 * Si mañana las fotos se sirven desde un CDN, solo cambia esta función.
 */
export function productImageLoader({ src, width }: ImageLoaderConfig): string {
  const largest = PRODUCT_IMAGE_WIDTHS[PRODUCT_IMAGE_WIDTHS.length - 1];
  // Sin ancho = el `src` de respaldo del <img>: la versión grande
  const w = width
    ? (PRODUCT_IMAGE_WIDTHS.find((available) => available >= width) ?? largest)
    : largest;
  return `/images/products/${src}-${w}.webp`;
}

export const provideProductImageLoader = (): Provider => ({
  provide: IMAGE_LOADER,
  useValue: productImageLoader,
});
