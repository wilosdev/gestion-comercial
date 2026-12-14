/** Campos que comparten todas las entidades del sistema. */
export interface BaseModel {
  id: string;
  /** Estado del registro, p. ej. 'active' | 'inactive' */
  state: string;
}
