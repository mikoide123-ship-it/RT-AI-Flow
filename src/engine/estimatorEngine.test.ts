import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcularSubtotalPieza,
  calcularVistaPreviaEstimacion,
  ejecutarMotorEstimacion,
} from './estimatorEngine';
import { Proyecto, Pieza } from '../types';

const mockProyectoToneladas: Proyecto = {
  id: 'PRJ-001',
  nombre: 'Nave Industrial Monterrey',
  codigo: 'NIM-01',
  cliente: 'Steel Solutions S.A.',
  ubicacion: 'Apodaca, N.L.',
  estatus: 'ACTIVO',
  tipoCobro: 'toneladas',
  precioTon: 1200,
  precioM2: 85,
  moneda: 'USD',
  fondoGarantiaPorcentaje: 5,
  amortizacionAnticipoPorcentaje: 0,
  fechaInicio: '2026-01-15',
  fechaEntrega: '2026-08-30',
  volumenTotal: 150,
  responsableObra: 'Ing. Alejandro Vega',
};

const mockProyectoM2: Proyecto = {
  ...mockProyectoToneladas,
  id: 'PRJ-002',
  tipoCobro: 'm2',
  precioTon: 1000,
  precioM2: 85,
};

const mockPiezas: Pieza[] = [
  {
    id: 'PZ-1',
    marca: 'V-101',
    descripcion: 'Viga IPR 18x50',
    proyectoId: 'PRJ-001',
    peso_toneladas: 1.5,
    area_m2: 20,
    longitud_m: 8,
    perfil: 'W 18x50',
    calidadAcero: 'A572 Gr. 50',
    estatus: 'LIBERADA',
  },
  {
    id: 'PZ-2',
    marca: 'COL-201',
    descripcion: 'Columna HSS 12x12x1/2',
    proyectoId: 'PRJ-001',
    peso_toneladas: 2.5,
    area_m2: 30,
    longitud_m: 10,
    perfil: 'HSS 12x12x1/2',
    calidadAcero: 'A500 Gr. B',
    estatus: 'LIBERADA',
  },
];

test('calcularSubtotalPieza con tipoCobro "toneladas" multiplica peso_toneladas por precioTon', () => {
  const res = calcularSubtotalPieza(mockPiezas[0], {
    tipoCobro: 'toneladas',
    precioTon: 1200,
    precioM2: 85,
  });

  assert.equal(res.subtotal, 1.5 * 1200); // 1800
  assert.equal(res.tipoAplicado, 'toneladas');
  assert.equal(res.deltaToneladas, 1.5);
  assert.equal(res.deltaM2, 0);
});

test('calcularSubtotalPieza con tipoCobro "m2" multiplica area_m2 por precioM2', () => {
  const res = calcularSubtotalPieza(mockPiezas[0], {
    tipoCobro: 'm2',
    precioTon: 1200,
    precioM2: 85,
  });

  assert.equal(res.subtotal, 20 * 85); // 1700
  assert.equal(res.tipoAplicado, 'm2');
  assert.equal(res.deltaToneladas, 0);
  assert.equal(res.deltaM2, 20);
});

test('calcularSubtotalPieza con tipoCobro "mixto" utiliza precioM2 para el cálculo de subtotal', () => {
  const res = calcularSubtotalPieza(mockPiezas[1], {
    tipoCobro: 'mixto',
    precioTon: 1200,
    precioM2: 85,
  });

  assert.equal(res.subtotal, 30 * 85); // 2550
  assert.equal(res.tipoAplicado, 'm2');
  assert.equal(res.deltaM2, 30);
});

test('calcularVistaPreviaEstimacion calcula acumulados y retención de fondo de garantía', () => {
  const preview = calcularVistaPreviaEstimacion(
    mockPiezas,
    { tipoCobro: 'toneladas', precioTon: 1200, precioM2: 85 },
    5 // 5% fondo de garantía
  );

  // Pieza 1: 1.5 * 1200 = 1800
  // Pieza 2: 2.5 * 1200 = 3000
  // Total = 4800
  assert.equal(preview.totalToneladas, 4.0);
  assert.equal(preview.montoTotal, 4800);
  assert.equal(preview.retencionMonto, 240); // 5% de 4800
  assert.equal(preview.montoNeto, 4560);
  assert.equal(preview.detalles.length, 2);
});

test('ejecutarMotorEstimacion ejecuta los 4 pasos canónicos y cambia estatus a ESTIMADO_EN_CORTE', () => {
  const resultado = ejecutarMotorEstimacion(
    mockProyectoToneladas,
    mockPiezas,
    ['PZ-1', 'PZ-2'],
    1,
    'Estimación de prueba semana 1'
  );

  // Verificaciones de acumulados
  assert.equal(resultado.totalToneladas, 4.0);
  assert.equal(resultado.montoTotal, 4800);

  // Verificación del estatus de las piezas para evitar doble cobro (Paso 3)
  assert.equal(resultado.piezasActualizadas.length, 2);
  for (const pieza of resultado.piezasActualizadas) {
    assert.equal(pieza.estatus, 'ESTIMADO_EN_CORTE');
    assert.ok(pieza.estimacionId);
  }

  // Verificación del paquete de estimación (Paso 4)
  assert.equal(resultado.nuevaEstimacion.estatusPago, 'PENDIENTE_DE_APROBACION');
  assert.equal(resultado.nuevaEstimacion.piezasIncluidas.length, 2);
  assert.equal(resultado.nuevaEstimacion.acumuladoToneladas, 4.0);
  assert.equal(resultado.nuevaEstimacion.montoTotal, 4800);
  assert.equal(resultado.nuevaEstimacion.retencionGarantiaMonto, 240);
  assert.equal(resultado.nuevaEstimacion.montoNeto, 4560);

  // Verificación de logs descriptivos
  assert.ok(resultado.logs.length >= 4);
  const logMensajes = resultado.logs.map((l) => l.mensaje).join('\n');
  assert.match(logMensajes, /Estimación generada con éxito/);
  assert.match(logMensajes, /ESTIMADO_EN_CORTE/);
});

test('ejecutarMotorEstimacion con tipoCobro "m2" acumula metros cuadrados correctamente', () => {
  const resultado = ejecutarMotorEstimacion(
    mockProyectoM2,
    mockPiezas,
    ['PZ-1'],
    2
  );

  // Pieza 1: 20 m2 * 85 = 1700
  assert.equal(resultado.totalM2, 20);
  assert.equal(resultado.totalToneladas, 0);
  assert.equal(resultado.montoTotal, 1700);
  assert.equal(resultado.piezasActualizadas[0].estatus, 'ESTIMADO_EN_CORTE');
});

test('ejecutarMotorEstimacion lanza error si la lista de piezas está vacía', () => {
  assert.throws(
    () => {
      ejecutarMotorEstimacion(mockProyectoToneladas, mockPiezas, [], 1);
    },
    { message: /Debe seleccionar al menos una pieza liberada/ }
  );
});
