import { IconName } from '@shared/components/icon/icon';

export interface NavChild {
  label: string;
  route: string;
  badge?: string;
}

export interface NavItem {
  label: string;
  icon: IconName;
  /** Ítem simple: lleva route. Ítem con submenú: lleva children. */
  route?: string;
  badge?: string;
  children?: NavChild[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

/**
 * El menú es data: agregar una opción = agregar un objeto aquí.
 * Lo usan el sidebar y la paleta de comandos (Ctrl+K).
 *
 * Regla: cada opción debe apuntar a una ruta que exista en `domains/`.
 * Para agregar una: crear el dominio, registrar su ruta en app.routes.ts y añadirla aquí.
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    title: 'General',
    items: [
      { label: 'Dashboard', route: '/dashboard', icon: 'home' },
      { label: 'Tienda pública', route: '/tienda', icon: 'store' },
    ],
  },
  {
    title: 'Gestión',
    items: [
      {
        label: 'Ventas',
        icon: 'cart',
        children: [
          { label: 'Pedidos', route: '/sales/orders' },
          { label: 'Clientes', route: '/sales/customers' },
        ],
      },
      {
        label: 'Inventario',
        icon: 'cube',
        children: [
          { label: 'Existencias', route: '/inventory/stock' },
          { label: 'Movimientos', route: '/inventory/movements' },
        ],
      },
      { label: 'Catálogo', route: '/catalog/products', icon: 'tag' },
    ],
  },
  {
    title: 'Sistema',
    items: [{ label: 'Configuración', route: '/settings', icon: 'settings' }],
  },
];
