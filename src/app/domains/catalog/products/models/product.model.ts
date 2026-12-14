import { BaseModel } from '@core/models/base.model';

/** Producto del catálogo. */
export interface Product extends BaseModel {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}
