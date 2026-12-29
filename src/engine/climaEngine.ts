import { DatosClima, ResultadoValidacionClima } from '../types';

/**
 * Módulo de Validación de Condiciones Ambientales - Vertex.RT
 * Verifica si las condiciones psicrométricas y de sustrato cumplen con
 * la normativa internacional SSPC / NACE / ISO 8502-4 para aplicación de recubrimientos.
 * 
 * Regla 1: Humedad Relativa <= 85%
 * Regla 2: Temperatura del Sustrato >= Punto de Rocío + 3°C
 */
export function validarClimaParaAplicacion(datosClima: DatosClima): ResultadoValidacionClima {
  const { 
    temperaturaAmbiente, // °C
    temperaturaSustrato,  // °C (Temperatura del acero)
    humedadRelativa,      // % (Ej. 75%)
    puntoRocio            // °C calculado
  } = datosClima;

  let alertas: string[] = [];
  let aprobado = true;

  // 1. Regla de Humedad Relativa (Norma internacional: máximo 85%)
  if (humedadRelativa > 85) {
    aprobado = false;
    alertas.push(`❌ HUMEDAD ALTA: Está en ${humedadRelativa}%. La norma exige un máximo de 85% para evitar condensación oculta.`);
  }

  // 2. Regla del Sustrato vs Punto de Rocío (El acero debe estar al menos 3°C arriba del punto de rocío)
  const diferenciaSustratoRocio = temperaturaSustrato - puntoRocio;
  if (diferenciaSustratoRocio < 3) {
    aprobado = false;
    alertas.push(`❌ PUNTO DE ROCÍO CRÍTICO: La diferencia es de ${diferenciaSustratoRocio.toFixed(1)}°C. El acero debe estar al menos 3°C arriba del punto de rocío para pintar.`);
  }

  if (aprobado) {
    return {
      estatus: "APROBADO_PARA_PINTAR",
      mensaje: "✅ Condiciones climáticas óptimas bajo norma SSPC. Se autoriza la aplicación de recubrimiento."
    };
  } else {
    return {
      estatus: "BLOQUEADO_POR_CLIMA",
      detalles: alertas,
      mensaje: "⚠️ APLICACIÓN SUSPENDIDA: Pintar bajo estas condiciones invalidaría la garantía y provocaría un fallo prematuro del recubrimiento."
    };
  }
}

/**
 * Función utilitaria para calcular el Punto de Rocío (°C)
 * a partir de Temperatura Ambiente (°C) y Humedad Relativa (%)
 * utilizando la fórmula de Magnus-Tetens.
 */
export function calcularPuntoRocio(temperaturaAmbiente: number, humedadRelativa: number): number {
  const a = 17.27;
  const b = 237.7;
  const alpha = ((a * temperaturaAmbiente) / (b + temperaturaAmbiente)) + Math.log(Math.max(0.01, humedadRelativa) / 100);
  const puntoRocio = (b * alpha) / (a - alpha);
  return Math.round(puntoRocio * 10) / 10;
}
