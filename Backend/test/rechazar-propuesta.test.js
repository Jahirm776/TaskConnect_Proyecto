// CP-18 — Rechazo de propuesta con motivo obligatorio (SC-002, RF-011)
// Pruebas automatizadas del caso de uso RechazarPropuesta con un repositorio
// falso en memoria (puerto PropuestaRepository). No requieren base de datos.
// Ejecutar desde Backend/:  npm test
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { RechazarPropuesta } from '../src/application/use-cases/commands/propuesta/rechazar-propuesta.js';
import { PropuestaRepository } from '../src/domain/ports/propuesta-repository.js';
import { ErrorValidacion, NoEncontrado } from '../src/application/errors/errores.js';

// ---- Adaptador falso que respeta el puerto del dominio ----
class PropuestaRepositoryEnMemoria extends PropuestaRepository {
  constructor() {
    super();
    // propuesta 1 y 2 pertenecen a proyectos del cliente 7; la 2 ya fue aceptada
    this.filas = new Map([
      [1, { id_propuesta: 1, id_cliente: 7, estado: 'pendiente', motivo_rechazo: null }],
      [2, { id_propuesta: 2, id_cliente: 7, estado: 'aceptada', motivo_rechazo: null }]
    ]);
    this.llamadas = 0;
  }

  async rechazar(id_propuesta, id_cliente, motivo_rechazo) {
    this.llamadas++;
    const fila = this.filas.get(id_propuesta);
    if (!fila || fila.id_cliente !== id_cliente || fila.estado !== 'pendiente') return undefined;
    fila.estado = 'rechazada';
    fila.motivo_rechazo = motivo_rechazo;
    return { ...fila };
  }
}

const MOTIVO_VALIDO = 'El presupuesto propuesto no se ajusta al alcance del proyecto';

describe('CP-18 · RechazarPropuesta con motivo obligatorio (SC-002)', () => {
  let repo;
  let rechazar;

  beforeEach(() => {
    repo = new PropuestaRepositoryEnMemoria();
    rechazar = new RechazarPropuesta(repo);
  });

  test('CP-18.1 rechaza la solicitud sin motivo (400) y no toca el repositorio', async () => {
    await assert.rejects(() => rechazar.execute(7, 1, {}), (e) => e instanceof ErrorValidacion && e.status === 400);
    assert.equal(repo.llamadas, 0);
    assert.equal(repo.filas.get(1).estado, 'pendiente');
  });

  test('CP-18.2 rechaza un motivo de solo espacios (400)', async () => {
    await assert.rejects(() => rechazar.execute(7, 1, { motivo_rechazo: '          ' }), ErrorValidacion);
  });

  test('CP-18.3 rechaza un motivo de 9 caracteres (límite inferior - 1)', async () => {
    await assert.rejects(() => rechazar.execute(7, 1, { motivo_rechazo: 'x'.repeat(9) }), /al menos 10/);
  });

  test('CP-18.4 acepta un motivo de 10 caracteres (límite inferior)', async () => {
    const r = await rechazar.execute(7, 1, { motivo_rechazo: 'x'.repeat(10) });
    assert.equal(r.estado, 'rechazada');
  });

  test('CP-18.5 acepta un motivo de 300 caracteres (límite superior)', async () => {
    const r = await rechazar.execute(7, 1, { motivo_rechazo: 'x'.repeat(300) });
    assert.equal(r.motivo_rechazo.length, 300);
  });

  test('CP-18.6 rechaza un motivo de 301 caracteres (límite superior + 1)', async () => {
    await assert.rejects(() => rechazar.execute(7, 1, { motivo_rechazo: 'x'.repeat(301) }), /no puede superar los 300/);
  });

  test('CP-18.7 con motivo válido cambia el estado y guarda el motivo normalizado', async () => {
    const r = await rechazar.execute(7, 1, { motivo_rechazo: `   ${MOTIVO_VALIDO.replace(' ', '    ')}  ` });
    assert.equal(r.estado, 'rechazada');
    assert.equal(r.motivo_rechazo, MOTIVO_VALIDO);
  });

  test('CP-18.8 un cliente ajeno no puede rechazar (404) — se mantiene RF-011', async () => {
    await assert.rejects(() => rechazar.execute(8, 1, { motivo_rechazo: MOTIVO_VALIDO }), NoEncontrado);
    assert.equal(repo.filas.get(1).estado, 'pendiente');
  });

  test('CP-18.9 no se puede rechazar una propuesta que ya no está pendiente (404)', async () => {
    await assert.rejects(() => rechazar.execute(7, 2, { motivo_rechazo: MOTIVO_VALIDO }), NoEncontrado);
    assert.equal(repo.filas.get(2).estado, 'aceptada');
  });
});
