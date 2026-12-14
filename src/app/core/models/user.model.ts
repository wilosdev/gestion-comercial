/** Usuario autenticado en la aplicación. */
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'seller';
}
