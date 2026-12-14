import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { Component } from '@angular/core';
import { TitleStrategy } from '@angular/router';

import { SeoTitleStrategy } from './seo-title.strategy';
import { SeoService } from './seo.service';

@Component({ template: '' })
class Blank {}

describe('SEO', () => {
  let doc: Document;
  const robots = () => doc.head.querySelector('meta[name="robots"]')?.getAttribute('content');
  const jsonLd = () => doc.getElementById('seo-jsonld')?.textContent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'publica', component: Blank, title: 'Tienda', data: { indexable: true } },
          { path: 'privada', component: Blank, title: 'Pedidos' },
        ]),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
      ],
    });
    doc = TestBed.inject(DOCUMENT);
  });

  it('SeoService writes title, description, canonical, robots and JSON-LD', () => {
    TestBed.inject(SeoService).update({
      title: 'Café',
      description: 'Café molido a $6.50',
      path: '/tienda/cafe',
      jsonLd: { '@type': 'Product', name: 'A </script> B' },
    });
    expect(TestBed.inject(Title).getTitle()).toBe('Café · Gestión Comercial');
    expect(doc.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      'Café molido a $6.50',
    );
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${location.origin}/tienda/cafe`, // SITE_URL en el navegador = origen de la página
    );
    expect(doc.head.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe(
      'Café · Gestión Comercial',
    );
    expect(robots()).toBe('index, follow');
    // "<" escapado: el JSON-LD no puede cerrar la etiqueta <script>
    expect(jsonLd()).toContain('A \\u003c/script> B');
    expect(JSON.parse(jsonLd()!)).toEqual({ '@type': 'Product', name: 'A </script> B' });
  });

  it('noIndex removes the public SEO data', () => {
    const seo = TestBed.inject(SeoService);
    seo.update({ title: 'X', description: 'Y', path: '/x', jsonLd: { a: 1 } });
    seo.noIndex();
    expect(robots()).toBe('noindex, nofollow');
    expect(doc.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(jsonLd()).toBeUndefined();
  });

  it('SeoTitleStrategy titles every route and marks non-public routes as noindex', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/privada');
    expect(TestBed.inject(Title).getTitle()).toBe('Pedidos · Gestión Comercial');
    expect(robots()).toBe('noindex, nofollow');

    TestBed.inject(SeoService).update({ title: 'Tienda', description: 'd', path: '/publica' });
    await router.navigateByUrl('/publica');
    expect(robots()).toBe('index, follow'); // la ruta pública no se toca
  });
});
