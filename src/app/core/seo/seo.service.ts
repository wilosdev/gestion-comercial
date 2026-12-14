import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { SITE_NAME, SITE_URL } from './site.config';

export interface SeoPage {
  /** Título de la página (se le agrega « · Gestión Comercial») */
  title: string;
  /** 150-160 caracteres: es el texto que Google muestra bajo el título */
  description: string;
  /** Ruta propia de la página, p. ej. /tienda/cafe-molido-500-g (para el canonical) */
  path: string;
  /** URL absoluta de la imagen para compartir en redes (og:image) */
  image?: string | null;
  /** Datos estructurados schema.org (JSON-LD). null = quitar los anteriores */
  jsonLd?: object | null;
}

const JSON_LD_ID = 'seo-jsonld';

/**
 * SEO de las páginas PÚBLICAS. Funciona igual en el servidor (SSR) y en el navegador:
 * modifica el <head> a través de DOCUMENT, Title y Meta, nunca con `window`.
 *
 *   title + description + canonical + Open Graph + robots "index, follow" + JSON-LD
 *
 * Las páginas privadas no lo llaman: SeoTitleStrategy les pone "noindex".
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly siteUrl = inject(SITE_URL);

  update(page: SeoPage): void {
    const fullTitle = `${page.title} · ${SITE_NAME}`;
    const url = this.siteUrl + page.path;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    if (page.image) {
      this.meta.updateTag({ property: 'og:image', content: page.image });
    } else {
      this.meta.removeTag('property="og:image"');
    }
    this.setCanonical(url);
    this.setJsonLd(page.jsonLd ?? null);
  }

  /** Solo el <title> exacto (lo usa SeoTitleStrategy en cada navegación). */
  setTitle(fullTitle: string): void {
    this.title.setTitle(fullTitle);
  }

  /** Para páginas que no deben aparecer en Google (privadas, 404). */
  noIndex(): void {
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
    this.meta.removeTag('name="description"');
    this.document.head.querySelector('link[rel="canonical"]')?.remove();
    this.setJsonLd(null);
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data: object | null): void {
    this.document.getElementById(JSON_LD_ID)?.remove();
    if (!data) {
      return;
    }
    const script = this.document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    // "<" escapado: un nombre de producto con "</script>" no puede romper la página
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    this.document.head.appendChild(script);
  }
}
