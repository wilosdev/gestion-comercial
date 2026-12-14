import { Injectable } from '@angular/core';

import { HttpApiService } from '@core/api/service/http.api.service';
import { ProductInput } from '../models/product-input.model';
import { Product } from '../models/product.model';

/** Cliente HTTP de productos (/api/products). Ámbito: ROOT. */
@Injectable({ providedIn: 'root' })
export class ProductService extends HttpApiService<Product, ProductInput> {
  constructor() {
    super('products');
  }
}
