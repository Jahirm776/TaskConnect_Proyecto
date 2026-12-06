import { validarTexto, normalizarEspacios } from '../validations/validaciones.js';
import { ErrorValidacion } from '../errors/errores.js';

// SC-002 / RF-011: al rechazar una propuesta el cliente debe indicar un motivo
export const MOTIVO_RECHAZO_MIN = 10;
export const MOTIVO_RECHAZO_MAX = 300;

export class RechazarPropuestaDto {
  constructor(datos = {}) {
    this.motivo_rechazo = datos.motivo_rechazo;
  }

  validar() {
    const error = validarTexto(this.motivo_rechazo, 'El motivo de rechazo', MOTIVO_RECHAZO_MIN, MOTIVO_RECHAZO_MAX);
    if (error) throw new ErrorValidacion(error);

    this.motivo_rechazo = normalizarEspacios(this.motivo_rechazo);
    return this;
  }
}
