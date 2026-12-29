import { DatosLoteMetalitek, ResultadoRegistroLote } from '../types';

/**
 * Calcula los días de retraso entre la fecha programada de entrega y la fecha real de llegada.
 * Si la fecha real es anterior o igual a la programada, el retraso es 0.
 */
export function calcularDiasRetraso(
  programada: string | Date,
  real: string | Date
): number {
  const progDate = new Date(programada);
  const realDate = new Date(real);
  const diferenciaMs = realDate.getTime() - progDate.getTime();
  const dias = Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24));
  return dias > 0 ? dias : 0;
}

/**
 * Módulo de Recepción de Piezas - Metalitek vs Patio de Pintura
 * Lógica canónica proporcionada por el usuario:
 * 1. Validar si la planta se retrasó
 * 2. Validar que la soldadura venga aprobada por ultrasonido (NDT / UT)
 * 3. Registrar el estatus de la recepción:
 *    - Si no está liberado NDT: BLOQUEADO (no se puede iniciar sandblast)
 *    - Si está liberado NDT: RECIBIDO_CON_RESERVA (con días de retraso si aplica) o A TIEMPO
 */
export function registrarLoteMetalitek(
  loteData: Pick<
    DatosLoteMetalitek,
    'idLote' | 'fechaProgramadaEntrega' | 'fechaRealLlegada' | 'piezas' | 'liberadoNDT'
  >
): ResultadoRegistroLote {
  const { fechaProgramadaEntrega, fechaRealLlegada, liberadoNDT } = loteData;

  // 1. Validar si la planta se retrasó
  const retrasoDias = calcularDiasRetraso(fechaProgramadaEntrega, fechaRealLlegada);

  // 2. Validar que la soldadura venga aprobada por ultrasonido
  if (!liberadoNDT) {
    return {
      estatus: 'BLOQUEADO',
      alerta:
        '⚠️ LOTE RECHAZADO EN RECEPCIÓN: Las piezas no cuentan con su liberación de Ultrasonido (UT) por parte de Metalitek. No se puede iniciar sandblast.',
    };
  }

  // 3. Registrar el estatus de la recepción
  return {
    estatus: 'RECIBIDO_CON_RESERVA',
    diasRetrasoPlanta: retrasoDias,
    mensaje:
      retrasoDias > 0
        ? `⚠️ Lote recibido con ${retrasoDias} días de retraso imputables a producción de Metalitek. Se registra en bitácora de impacto de programa.`
        : '✅ Lote recibido a tiempo y liberado para proceso de pintura.',
  };
}
