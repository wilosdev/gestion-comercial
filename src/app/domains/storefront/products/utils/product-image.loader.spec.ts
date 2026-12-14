import { productImageLoader } from './product-image.loader';

describe('productImageLoader', () => {
  it('picks the smallest file that covers the requested width', () => {
    expect(productImageLoader({ src: 'arroz-extra-5-kg', width: 320 })).toBe(
      '/images/products/arroz-extra-5-kg-400.webp',
    );
    expect(productImageLoader({ src: 'arroz-extra-5-kg', width: 640 })).toBe(
      '/images/products/arroz-extra-5-kg-800.webp',
    );
  });

  it('uses the largest file for bigger widths or when no width is given', () => {
    expect(productImageLoader({ src: 'x', width: 1600 })).toBe('/images/products/x-800.webp');
    expect(productImageLoader({ src: 'x' })).toBe('/images/products/x-800.webp');
  });
});
