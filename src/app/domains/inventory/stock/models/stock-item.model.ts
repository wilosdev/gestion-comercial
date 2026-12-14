import { BaseModel } from '@core/models/base.model';

/**
 * Un producto visto desde INVENTARIO: lo que importa es cuánto hay y cuánto vale.
 * Es un tipo propio del dominio (no importa el modelo de catalog), aunque la API sea /products.
 */
export interface StockItem extends BaseModel {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

/** Nivel de stock para filtrar: sin stock, bajo (< 10) o normal. */
export type StockLevel = 'out' | 'low' | 'ok';
