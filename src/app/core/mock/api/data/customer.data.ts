import { CustomerDto } from '../models/customer.dto';

/** Clientes en memoria (se pierden los cambios al recargar la página). */
export const CUSTOMERS: CustomerDto[] = [
  {
    id: 'c1',
    state: 'active',
    ruc: '1790012345001',
    name: 'Comercial Andina S.A.',
    email: 'compras@andina.ec',
    address: 'Av. Amazonas N34-12, Quito',
  },
  {
    id: 'c2',
    state: 'active',
    ruc: '0991234567001',
    name: 'Distribuidora del Pacífico',
    email: 'pedidos@pacifico.ec',
    address: 'Av. 9 de Octubre 1520, Guayaquil',
  },
  {
    id: 'c3',
    state: 'active',
    ruc: '0102345678001',
    name: 'Minimarket El Ejido',
    email: 'admin@elejido.ec',
    address: 'Calle Larga 7-45, Cuenca',
  },
  {
    id: 'c4',
    state: 'active',
    ruc: '1712345678001',
    name: 'Panadería La Espiga',
    email: 'contacto@laespiga.ec',
    address: 'Av. 6 de Diciembre N22-80, Quito',
  },
  {
    id: 'c5',
    state: 'active',
    ruc: '1391234567001',
    name: 'Supermercado Manabí',
    email: 'ventas@supermanabi.ec',
    address: 'Av. Malecón 210, Manta',
  },
  {
    id: 'c6',
    state: 'active',
    ruc: '1801234567001',
    name: 'Tienda Don Jorge',
    email: 'donjorge@correo.ec',
    address: 'Calle Bolívar 15-30, Ambato',
  },
  {
    id: 'c7',
    state: 'active',
    ruc: '0601234567001',
    name: 'Cafetería Volcán',
    email: 'hola@volcan.ec',
    address: 'Av. Daniel León Borja 22, Riobamba',
  },
  {
    id: 'c8',
    state: 'active',
    ruc: '1001234567001',
    name: 'Abarrotes Imbabura',
    email: 'imbabura@correo.ec',
    address: 'Calle Sucre 4-12, Ibarra',
  },
];
