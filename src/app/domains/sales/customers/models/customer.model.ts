import { BaseModel } from '@core/models/base.model';

/** Cliente al que se le venden pedidos. */
export interface Customer extends BaseModel {
  ruc: string;
  name: string;
  email: string;
  address: string;
}
