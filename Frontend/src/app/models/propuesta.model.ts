export type EstadoPropuesta = 'pendiente' | 'aceptada' | 'rechazada';

export interface Propuesta {
  id_propuesta: number;
  id_proyecto: number;
  id_freelancer: number;
  nombre_freelancer?: string;
  estado_freelancer?: 'activo' | 'inactivo';
  titulo_proyecto?: string;
  mensaje: string;
  monto_propuesto: number;
  fecha_propuesta: string;
  estado: EstadoPropuesta;
  presupuesto_proyecto?: number;
  /** SC-002: motivo indicado por el cliente al rechazar (null si fue rechazo automático) */
  motivo_rechazo?: string | null;
}