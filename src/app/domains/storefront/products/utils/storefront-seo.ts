import { Availability, StorefrontProduct } from '../models/storefront-product.model';
import { productImageLoader } from './product-image.loader';

const SCHEMA_AVAILABILITY: Record<Availability, string> = {
  'in-stock': 'https://schema.org/InStock',
  'low-stock': 'https://schema.org/LimitedAvailability',
  'out-of-stock': 'https://schema.org/OutOfStock',
};

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  'in-stock': 'Disponible',
  'low-stock': 'Últimas unidades',
  'out-of-stock': 'Agotado',
};

const usd = (n: number) => n.toFixed(2);

/** Ruta pública de un producto. */
export const productPath = (slug: string) => `/tienda/${slug}`;

/** URL absoluta de la foto grande (para og:image y JSON-LD), o null si no tiene. */
export function productImageUrl(p: StorefrontProduct, siteUrl: string): string | null {
  return p.image ? siteUrl + productImageLoader({ src: p.image, width: 800 }) : null;
}

/** Meta description: única por producto y de menos de 160 caracteres. */
export function productDescription(p: StorefrontProduct): string {
  return `${p.name} (${p.category}) a $${usd(p.price)}. ${AVAILABILITY_LABEL[p.availability]}. Código ${p.sku}. Compra al por mayor y menor en Ecuador.`.slice(
    0,
    160,
  );
}

/**
 * JSON-LD schema.org/Product: lo que Google usa para mostrar precio y disponibilidad
 * en los resultados ("resultados enriquecidos"). Función pura → fácil de probar.
 */
export function productJsonLd(p: StorefrontProduct, siteUrl: string): object {
  const url = siteUrl + productPath(p.slug);
  const image = productImageUrl(p, siteUrl);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.sku,
    category: p.category,
    url,
    ...(image ? { image } : {}),
    offers: {
      '@type': 'Offer',
      price: usd(p.price),
      priceCurrency: 'USD',
      availability: SCHEMA_AVAILABILITY[p.availability],
      url,
    },
  };
}

/** JSON-LD schema.org/ItemList para el listado de la tienda. */
export function itemListJsonLd(items: StorefrontProduct[], siteUrl: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: siteUrl + productPath(p.slug),
      name: p.name,
    })),
  };
}
