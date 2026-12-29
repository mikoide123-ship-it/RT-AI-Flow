import test from 'node:test';
import assert from 'node:assert/strict';
import { MotorEstimaciones } from './proyeccionesEngine.ts';

test('MotorEstimaciones - calcularCorteSemanal con tarifa por toneladas', () => {
  const motor = new MotorEstimaciones({
    nombre: 'Plataforma Marina NIQ-E2',
    volumenTotal: 150,
    tipoCobro: 'toneladas',
    tarifa: 1200,
    fechaInicio: '2026-01-01',
    fechaEntrega: '2026-06-30'
  });

  const piezas = [
    { id: 'p1', pesoTon: 3.5, areaM2: 25 },
    { id: 'p2', pesoTon: 4.5, areaM2: 30 }
  ];

  const resultado = motor.calcularCorteSemanal(piezas);
  assert.equal(resultado.volumenProcesado, 8.0);
  assert.equal(resultado.unidad, 'toneladas');
  assert.equal(resultado.montoTotal, 8.0 * 1200); // 9600
  assert.match(resultado.mensaje, /Estimación calculada con éxito para 2 elementos/);
});

test('MotorEstimaciones - calcularCorteSemanal con tarifa por m2', () => {
  const motor = new MotorEstimaciones({
    nombre: 'Tanque Criogénico TCR-450',
    volumenTotal: 1200,
    tipoCobro: 'm2',
    tarifa: 85,
    fechaInicio: '2026-01-01',
    fechaEntrega: '2026-06-30'
  });

  const piezas = [
    { id: 'p1', pesoTon: 2, areaM2: 50 },
    { id: 'p2', pesoTon: 3, areaM2: 70 }
  ];

  const resultado = motor.calcularCorteSemanal(piezas);
  assert.equal(resultado.volumenProcesado, 120);
  assert.equal(resultado.unidad, 'm2');
  assert.equal(resultado.montoTotal, 120 * 85); // 10200
});

test('MotorEstimaciones - simularIngresos calcula ingreso proyectado y porcentaje', () => {
  const motor = new MotorEstimaciones({
    nombre: 'Nave Industrial',
    volumenTotal: 200,
    tipoCobro: 'toneladas',
    tarifa: 1500,
    fechaInicio: '2026-01-01',
    fechaEntrega: '2026-12-31'
  });

  const sim = motor.simularIngresos(50);
  assert.equal(sim.ingresoEstimado, 75000);
  assert.equal(sim.impactoContratoPorcentaje, '25.00%');
});

test('MotorEstimaciones - analizarRitmoProduccion calcula meta semanal requerida', () => {
  // Contrato de 10 semanas (70 días): del día 0 al día 70.
  // En el día 21 (3 semanas transcurridas), faltan 7 semanas.
  // Volumen total: 100 ton. Liberado: 30 ton. Restan: 70 ton.
  // Meta semanal: 70 / 7 = 10.00 ton/sem.
  const fechaInicio = new Date('2026-01-01T00:00:00Z');
  const fechaEntrega = new Date('2026-03-12T00:00:00Z'); // 70 días
  const fechaActual = new Date('2026-01-22T00:00:00Z'); // 21 días

  const motor = new MotorEstimaciones({
    nombre: 'Test Ritmo',
    volumenTotal: 100,
    tipoCobro: 'toneladas',
    tarifa: 1000,
    fechaInicio,
    fechaEntrega
  });

  const analisis = motor.analizarRitmoProduccion(30, fechaActual);
  assert.equal(analisis.estatus, undefined);
  assert.equal(analisis.unidadMedida, 'toneladas');
  assert.equal(analisis.semanasRestantesParaEntrega, '7.0');
  assert.equal(analisis.metaSemanalRequerida, '10.00');
  assert.match(analisis.alerta!, /debes mantener un ritmo mínimo de 10.00 toneladas por semana/);
});

test('MotorEstimaciones - analizarRitmoProduccion detecta contrato vencido', () => {
  const fechaInicio = new Date('2025-01-01T00:00:00Z');
  const fechaEntrega = new Date('2025-06-01T00:00:00Z');
  const fechaActual = new Date('2025-07-01T00:00:00Z'); // Posterior a fecha de entrega

  const motor = new MotorEstimaciones({
    nombre: 'Test Vencido',
    volumenTotal: 100,
    tipoCobro: 'toneladas',
    tarifa: 1000,
    fechaInicio,
    fechaEntrega
  });

  const analisis = motor.analizarRitmoProduccion(50, fechaActual);
  assert.equal(analisis.estatus, 'ATRASADO_VENCIDO');
  assert.match(analisis.mensaje!, /El plazo del contrato ha expirado/);
});
