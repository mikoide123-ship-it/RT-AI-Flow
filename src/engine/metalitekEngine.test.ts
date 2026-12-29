import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcularDiasRetraso,
  registrarLoteMetalitek,
} from './metalitekEngine';

test('calcularDiasRetraso calcula 0 cuando la entrega es el mismo día o antes', () => {
  assert.equal(calcularDiasRetraso('2026-11-01', '2026-11-01'), 0);
  assert.equal(calcularDiasRetraso('2026-11-05', '2026-11-02'), 0);
});

test('calcularDiasRetraso calcula correctamente los días de retraso positivos', () => {
  assert.equal(calcularDiasRetraso('2026-11-01', '2026-11-04'), 3);
  assert.equal(calcularDiasRetraso('2026-11-01', '2026-11-08'), 7);
});

test('registrarLoteMetalitek bloquea el lote si no cuenta con liberación de ultrasonido NDT', () => {
  const loteSinNDT = {
    idLote: 'LOTE-MTK-01',
    fechaProgramadaEntrega: '2026-11-01',
    fechaRealLlegada: '2026-11-01',
    piezas: ['PZ-001', 'PZ-002'],
    liberadoNDT: false,
  };

  const resultado = registrarLoteMetalitek(loteSinNDT);

  assert.equal(resultado.estatus, 'BLOQUEADO');
  assert.match(
    resultado.alerta || '',
    /LOTE RECHAZADO EN RECEPCIÓN: Las piezas no cuentan con su liberación de Ultrasonido \(UT\)/
  );
  assert.match(resultado.alerta || '', /No se puede iniciar sandblast/);
});

test('registrarLoteMetalitek aprueba a tiempo cuando liberadoNDT es true y no hay retraso', () => {
  const loteATiempo = {
    idLote: 'LOTE-MTK-02',
    fechaProgramadaEntrega: '2026-11-05',
    fechaRealLlegada: '2026-11-05',
    piezas: ['PZ-003'],
    liberadoNDT: true,
  };

  const resultado = registrarLoteMetalitek(loteATiempo);

  assert.equal(resultado.estatus, 'RECIBIDO_CON_RESERVA');
  assert.equal(resultado.diasRetrasoPlanta, 0);
  assert.match(
    resultado.mensaje || '',
    /Lote recibido a tiempo y liberado para proceso de pintura/
  );
});

test('registrarLoteMetalitek registra días de retraso imputables a Metalitek cuando llega tarde', () => {
  const loteConRetraso = {
    idLote: 'LOTE-MTK-03',
    fechaProgramadaEntrega: '2026-11-01',
    fechaRealLlegada: '2026-11-06',
    piezas: ['PZ-004'],
    liberadoNDT: true,
  };

  const resultado = registrarLoteMetalitek(loteConRetraso);

  assert.equal(resultado.estatus, 'RECIBIDO_CON_RESERVA');
  assert.equal(resultado.diasRetrasoPlanta, 5);
  assert.match(
    resultado.mensaje || '',
    /Lote recibido con 5 días de retraso imputables a producción de Metalitek/
  );
  assert.match(
    resultado.mensaje || '',
    /Se registra en bitácora de impacto de programa/
  );
});
