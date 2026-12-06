import { NoEncontrado } from '../../../errors/errores.js';
import { RechazarPropuestaDto } from '../../../dtos/rechazar-propuesta.dto.js';

export class RechazarPropuesta {
  constructor(propuestaRepository) {
    this.propuestas = propuestaRepository;
  }

  // SC-002: el motivo se valida antes de tocar la base de datos
  async execute(id_cliente, id_propuesta, datos = {}) {
    const { motivo_rechazo } = new RechazarPropuestaDto(datos).validar();

    const propuesta = await this.propuestas.rechazar(id_propuesta, id_cliente, motivo_rechazo);
    if (!propuesta) {
      throw new NoEncontrado('Propuesta no encontrada, no pertenece a uno de tus proyectos, o ya no está pendiente');
    }
    return propuesta;
  }
}
