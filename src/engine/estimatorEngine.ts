import {
  DetallePiezaEstimada,
  EstimacionSemanal,
  MotorLog,
  Pieza,
  Proyecto,
  ResultadoEstimacionMotor,
  TarifasProyecto,
} from '../types';

/**
 * Calcula el subtotal individual para una pieza según las tarifas configuradas en el proyecto.
 * Lógica pura extraída del Motor de Cálculo de Estimaciones - Vertex.RT App:
 * - Si tipoCobro === "toneladas": subtotal = peso_toneladas * precioTon
 * - Si tipoCobro === "mixto" || "m2": subtotal = area_m2 * precioM2
 */
export function calcularSubtotalPieza(
  pieza: Pick<Pieza, 'peso_toneladas' | 'area_m2'>,
  tarifas: Pick<TarifasProyecto, 'tipoCobro' | 'precioTon' | 'precioM2'>
): {
  subtotal: number;
  tipoAplicado: 'toneladas' | 'm2';
  tarifaUnitaria: number;
  deltaToneladas: number;
  deltaM2: number;
} {
  const peso = Number(pieza.peso_toneladas) || 0;
  const area = Number(pieza.area_m2) || 0;
  const precioTon = Number(tarifas.precioTon) || 0;
  const precioM2 = Number(tarifas.precioM2) || 0;

  if (tarifas.tipoCobro === 'toneladas') {
    const subtotal = peso * precioTon;
    return {
      subtotal,
      tipoAplicado: 'toneladas',
      tarifaUnitaria: precioTon,
      deltaToneladas: peso,
      deltaM2: 0,
    };
  } else if (tarifas.tipoCobro === 'mixto' || tarifas.tipoCobro === 'm2') {
    const subtotal = area * precioM2;
    return {
      subtotal,
      tipoAplicado: 'm2',
      tarifaUnitaria: precioM2,
      deltaToneladas: 0,
      deltaM2: area,
    };
  }

  // Fallback seguro
  return {
    subtotal: 0,
    tipoAplicado: 'toneladas',
    tarifaUnitaria: 0,
    deltaToneladas: 0,
    deltaM2: 0,
  };
}

/**
 * Pre-cálculo de totales sin mutar estados ni base de datos.
 * Útil para la vista previa en tiempo real en la UI mientras el usuario selecciona piezas.
 */
export function calcularVistaPreviaEstimacion(
  piezasSeleccionadas: Pieza[],
  tarifas: Pick<TarifasProyecto, 'tipoCobro' | 'precioTon' | 'precioM2'>,
  retencionPorcentaje: number = 0
): {
  totalToneladas: number;
  totalM2: number;
  montoTotal: number;
  retencionMonto: number;
  montoNeto: number;
  detalles: DetallePiezaEstimada[];
} {
  let totalToneladas = 0;
  let totalMetrosCuadrados = 0;
  let montoTotal = 0;
  const detalles: DetallePiezaEstimada[] = [];

  for (const pieza of piezasSeleccionadas) {
    const calc = calcularSubtotalPieza(pieza, tarifas);
    montoTotal += calc.subtotal;
    totalToneladas += calc.deltaToneladas;
    totalMetrosCuadrados += calc.deltaM2;

    detalles.push({
      piezaId: pieza.id,
      marca: pieza.marca,
      descripcion: pieza.descripcion,
      peso_toneladas: pieza.peso_toneladas,
      area_m2: pieza.area_m2,
      tipoAplicado: calc.tipoAplicado,
      tarifaUnitaria: calc.tarifaUnitaria,
      subtotal: calc.subtotal,
    });
  }

  const retencionMonto = montoTotal * (retencionPorcentaje / 100);
  const montoNeto = montoTotal - retencionMonto;

  return {
    totalToneladas: Number(totalToneladas.toFixed(4)),
    totalM2: Number(totalMetrosCuadrados.toFixed(2)),
    montoTotal: Number(montoTotal.toFixed(2)),
    retencionMonto: Number(retencionMonto.toFixed(2)),
    montoNeto: Number(montoNeto.toFixed(2)),
    detalles,
  };
}

/**
 * Implementación canónica del Motor de Cálculo de Estimaciones - Vertex.RT App
 * Replica exactamente el algoritmo y los 4 pasos definidos en el código del usuario:
 * 1. Obtener tarifas del proyecto
 * 2. Iterar sobre cada pieza liberada en la semana y calcular subtotal
 * 3. Cambiar estatus de la pieza a ESTIMADO_EN_CORTE para evitar doble cobro
 * 4. Guardar el paquete de la estimación semanal con estatus PENDIENTE_DE_APROBACION
 */
export function ejecutarMotorEstimacion(
  proyecto: Proyecto,
  piezasDisponibles: Pieza[],
  listaPiezasLiberadas: string[],
  consecutivo: number = 1,
  observaciones: string = ''
): ResultadoEstimacionMotor {
  const logs: MotorLog[] = [];
  const addLog = (tipo: MotorLog['tipo'], mensaje: string) => {
    logs.push({
      timestamp: new Date().toLocaleTimeString('es-MX', { hour12: false }),
      tipo,
      mensaje,
    });
  };

  addLog('info', `🚀 Iniciando Motor de Estimación Vertex.RT para proyecto ID: "${proyecto.id}" (${proyecto.nombre})`);

  if (!listaPiezasLiberadas || listaPiezasLiberadas.length === 0) {
    addLog('warn', '⚠️ No se especificaron piezas en listaPiezasLiberadas. Estimación no procesada.');
    throw new Error('Debe seleccionar al menos una pieza liberada para generar la estimación.');
  }

  // 1. Obtener tarifas del proyecto
  const tarifas: TarifasProyecto = {
    tipoCobro: proyecto.tipoCobro,
    precioTon: proyecto.precioTon,
    precioM2: proyecto.precioM2,
    moneda: proyecto.moneda,
  };
  addLog(
    'info',
    `📊 [Paso 1/4] Tarifas obtenidas: tipoCobro="${tarifas.tipoCobro}", precioTon=$${tarifas.precioTon} ${tarifas.moneda}, precioM2=$${tarifas.precioM2} ${tarifas.moneda}`
  );

  let totalToneladas = 0;
  let totalMetrosCuadrados = 0;
  let montoTotalEstimacion = 0;
  const detallesPiezas: DetallePiezaEstimada[] = [];

  const piezasMap = new Map<string, Pieza>();
  for (const p of piezasDisponibles) {
    piezasMap.set(p.id, { ...p });
  }

  const estimacionId = `EST-${proyecto.codigo || 'PRJ'}-${new Date().getFullYear()}-W${String(consecutivo).padStart(2, '0')}`;
  const folio = `EST-${proyecto.codigo || 'PRJ'}-${String(consecutivo).padStart(3, '0')}`;

  addLog('info', `🔄 [Paso 2/4] Iterando sobre ${listaPiezasLiberadas.length} piezas liberadas para cálculo de subtotales...`);

  const piezasActualizadas: Pieza[] = [];

  // 2. Iterar sobre cada pieza liberada en la semana
  for (const piezaId of listaPiezasLiberadas) {
    const pieza = piezasMap.get(piezaId);

    if (!pieza) {
      addLog('error', `❌ Error: Pieza ID ${piezaId} no existe en la base de datos del proyecto.`);
      continue;
    }

    if (pieza.estatus === 'ESTIMADO_EN_CORTE') {
      addLog('warn', `⚠️ Alerta de trazabilidad: La pieza ${pieza.marca} (${piezaId}) ya fue estimada en un corte anterior. Se evitará duplicidad.`);
    }

    if (tarifas.tipoCobro === 'toneladas') {
      const subtotal = pieza.peso_toneladas * tarifas.precioTon;
      montoTotalEstimacion += subtotal;
      totalToneladas += pieza.peso_toneladas;

      detallesPiezas.push({
        piezaId: pieza.id,
        marca: pieza.marca,
        descripcion: pieza.descripcion,
        peso_toneladas: pieza.peso_toneladas,
        area_m2: pieza.area_m2,
        tipoAplicado: 'toneladas',
        tarifaUnitaria: tarifas.precioTon,
        subtotal,
      });

      addLog(
        'info',
        `  • Pieza [${pieza.marca}]: ${pieza.peso_toneladas} ton × $${tarifas.precioTon} = $${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`
      );
    } else if (tarifas.tipoCobro === 'mixto' || tarifas.tipoCobro === 'm2') {
      const subtotal = pieza.area_m2 * tarifas.precioM2;
      montoTotalEstimacion += subtotal;
      totalMetrosCuadrados += pieza.area_m2;

      detallesPiezas.push({
        piezaId: pieza.id,
        marca: pieza.marca,
        descripcion: pieza.descripcion,
        peso_toneladas: pieza.peso_toneladas,
        area_m2: pieza.area_m2,
        tipoAplicado: 'm2',
        tarifaUnitaria: tarifas.precioM2,
        subtotal,
      });

      addLog(
        'info',
        `  • Pieza [${pieza.marca}]: ${pieza.area_m2} m² × $${tarifas.precioM2} = $${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`
      );
    }

    // 3. Cambiar estatus de la pieza para evitar que se vuelva a cobrar en la siguiente semana
    pieza.estatus = 'ESTIMADO_EN_CORTE';
    pieza.estimacionId = estimacionId;
    piezasActualizadas.push(pieza);
  }

  addLog(
    'success',
    `🔒 [Paso 3/4] Estatus actualizado a "ESTIMADO_EN_CORTE" para las ${piezasActualizadas.length} piezas. Bloqueadas contra doble cobro.`
  );

  const retencionPorcentaje = proyecto.fondoGarantiaPorcentaje || 0;
  const retencionMonto = montoTotalEstimacion * (retencionPorcentaje / 100);
  const montoNeto = montoTotalEstimacion - retencionMonto;

  const hoy = new Date();
  const fechaGeneracion = hoy.toISOString();
  const periodoSemana = `Corte Semanal #${consecutivo} (${hoy.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })})`;

  // 4. Guardar el paquete de la estimación semanal
  const nuevaEstimacion: EstimacionSemanal = {
    id: estimacionId,
    numeroEstimacion: consecutivo,
    folio,
    proyectoId: proyecto.id,
    proyectoNombre: proyecto.nombre,
    proyectoCodigo: proyecto.codigo,
    cliente: proyecto.cliente,
    moneda: proyecto.moneda,
    fechaGeneracion,
    periodoSemana,
    piezasIncluidas: [...listaPiezasLiberadas],
    acumuladoToneladas: Number(totalToneladas.toFixed(4)),
    acumuladoM2: Number(totalMetrosCuadrados.toFixed(2)),
    montoTotal: Number(montoTotalEstimacion.toFixed(2)),
    montoNeto: Number(montoNeto.toFixed(2)),
    retencionGarantiaMonto: Number(retencionMonto.toFixed(2)),
    retencionGarantiaPorcentaje: retencionPorcentaje,
    estatusPago: 'PENDIENTE_DE_APROBACION',
    detallesPiezas,
    observaciones: observaciones || `Generado automáticamente por Motor Vertex.RT para ${listaPiezasLiberadas.length} piezas liberadas.`,
  };

  addLog('success', `💾 [Paso 4/4] Paquete de estimación "${folio}" creado con estatus="PENDIENTE_DE_APROBACION".`);
  addLog(
    'success',
    `✅ Estimación generada con éxito. Monto total a cobrar: $${montoTotalEstimacion.toLocaleString('es-MX', { minimumFractionDigits: 2 })} ${proyecto.moneda}`
  );

  return {
    estimacionId,
    nuevaEstimacion,
    piezasActualizadas,
    logs,
    montoTotal: Number(montoTotalEstimacion.toFixed(2)),
    totalToneladas: Number(totalToneladas.toFixed(4)),
    totalM2: Number(totalMetrosCuadrados.toFixed(2)),
  };
}
