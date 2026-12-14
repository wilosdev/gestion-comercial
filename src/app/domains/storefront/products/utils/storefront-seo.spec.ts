import { StorefrontProduct } from '../models/storefront-product.model';
import {
  itemListJsonLd,
  productDescription,
  productImageUrl,
  productJsonLd,
} from './storefront-seo';

const CAFE: StorefrontProduct = {
  slug: 'cafe-molido-500-g',
  sku: 'CAF-001',
  name: 'Café molido 500 g',
  category: 'Bebidas',
  price: 6.5,
  availability: 'low-stock',
  image: null,
};

describe('storefront SEO helpers', () => {
  it('builds a schema.org Product with an Offer in USD', () => {
    expect(productJsonLd(CAFE, 'https://tienda.ec')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Café molido 500 g',
      sku: 'CAF-001',
      category: 'Bebidas',
      url: 'https://tienda.ec/tienda/cafe-molido-500-g',
      offers: {
        '@type': 'Offer',
        price: '6.50',
        priceCurrency: 'USD',
        availability: 'https://schema.org/LimitedAvailability',
        url: 'https://tienda.ec/tienda/cafe-molido-500-g',
      },
    });
  });

  it('adds the absolute photo URL when the product has one', () => {
    const withPhoto = { ...CAFE, image: 'cafe-en-grano-1-kg' };
    expect(productImageUrl(CAFE, 'https://tienda.ec')).toBeNull();
    expect(productImageUrl(withPhoto, 'https://tienda.ec')).toBe(
      'https://tienda.ec/images/products/cafe-en-grano-1-kg-800.webp',
    );
    expect(productJsonLd(withPhoto, 'https://tienda.ec')).toMatchObject({
      image: 'https://tienda.ec/images/products/cafe-en-grano-1-kg-800.webp',
    });
  });

  it('writes a unique description under 160 characters', () => {
    const d = productDescription(CAFE);
    expect(d).toContain('Café molido 500 g');
    expect(d).toContain('$6.50');
    expect(d).toContain('Últimas unidades');
    expect(d.length).toBeLessThanOrEqual(160);
  });

  it('builds an ItemList with positions', () => {
    const list = itemListJsonLd([CAFE], 'https://tienda.ec') as { itemListElement: unknown[] };
    expect(list.itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        url: 'https://tienda.ec/tienda/cafe-molido-500-g',
        name: 'Café molido 500 g',
      },
    ]);
  });
});
