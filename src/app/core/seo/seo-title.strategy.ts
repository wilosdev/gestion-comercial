import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { SeoService } from './seo.service';
import { SITE_NAME } from './site.config';

/**
 * Se ejecuta en CADA navegación (servidor y navegador):
 *  - <title> = "<title de la ruta> · Gestión Comercial"
 *  - robots: las rutas con `data: { indexable: true }` quedan indexables;
 *    el resto (login, panel privado, 404) se marca "noindex".
 * Las páginas públicas con datos (tienda) completan el SEO con SeoService al cargar.
 */
@Injectable()
export class SeoTitleStrategy extends TitleStrategy {
  private readonly seo = inject(SeoService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot);
    this.seo.setTitle(title ? `${title} · ${SITE_NAME}` : SITE_NAME);
    if (!this.isIndexable(snapshot.root)) {
      this.seo.noIndex();
    }
  }

  private isIndexable(route: ActivatedRouteSnapshot): boolean {
    let r: ActivatedRouteSnapshot | null = route;
    let indexable = false;
    while (r) {
      if (r.data['indexable'] === true) {
        indexable = true;
      }
      r = r.firstChild;
    }
    return indexable;
  }
}
