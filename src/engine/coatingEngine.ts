/**
 * Motor de Cálculo de Recubrimientos y Rendimiento - RT AI FLOW / Vertex.RT
 * Implementa fórmulas estándar de ingeniería de corrosión (SSPC / NACE / ASTM)
 * para espesor de película húmeda (WFT), espesor seco (DFT) y volumen de pintura.
 */

export interface ParametrosRecubrimiento {
  espesorSecoDeseadoDFT: number; // en micras (μm)
  porcentajeSolidosVolumen: number; // porcentaje (ej. 65 para 65%)
  porcentajePerdidaAplicacion?: number; // porcentaje de desperdicio (ej. 20%)
  areaTotalM2: number; // metros cuadrados de acero a recubrir
}

export interface ResultadoCalculoRecubrimiento {
  espesorHumedoWFT: number; // micras (μm)
  rendimientoTeoricoM2Litro: number; // m²/L
  rendimientoPracticoM2Litro: number; // m²/L
  litrosTotalesRequeridos: number; // Litros
  galonesTotalesRequeridos: number; // Galones (3.785 L/gal)
  cubetas19LRequeridas: number; // Cubetas de 19 Litros
}

/**
 * Calcula el espesor húmedo (WFT) requerido para alcanzar el espesor seco (DFT)
 */
export function calcularEspesorHumedoWFT(dftMicras: number, solidosVolumenPorcentaje: number): number {
  if (solidosVolumenPorcentaje <= 0) return 0;
  const wft = dftMicras / (solidosVolumenPorcentaje / 100);
  return Math.round(wft * 10) / 10;
}

/**
 * Calcula el rendimiento teórico en m² por litro
 * Fórmula: (Sólidos en volumen % * 10) / DFT micras
 */
export function calcularRendimientoTeorico(solidosVolumenPorcentaje: number, dftMicras: number): number {
  if (dftMicras <= 0) return 0;
  const rend = (solidosVolumenPorcentaje * 10) / dftMicras;
  return Math.round(rend * 100) / 100;
}

/**
 * Calcula el rendimiento práctico considerando el factor de merma / pérdida por aplicación (viento, sobreaspersión, rugosidad)
 */
export function calcularRendimientoPractico(
  rendimientoTeorico: number,
  porcentajePerdida: number = 20
): number {
  const factor = Math.max(0, 1 - (porcentajePerdida / 100));
  const rendPractico = rendimientoTeorico * factor;
  return Math.round(rendPractico * 100) / 100;
}

/**
 * Cálculo integral de recubrimiento
 */
export function calcularConsumoRecubrimiento(
  params: ParametrosRecubrimiento
): ResultadoCalculoRecubrimiento {
  const {
    espesorSecoDeseadoDFT,
    porcentajeSolidosVolumen,
    porcentajePerdidaAplicacion = 20,
    areaTotalM2,
  } = params;

  const espesorHumedoWFT = calcularEspesorHumedoWFT(espesorSecoDeseadoDFT, porcentajeSolidosVolumen);
  const rendimientoTeoricoM2Litro = calcularRendimientoTeorico(porcentajeSolidosVolumen, espesorSecoDeseadoDFT);
  const rendimientoPracticoM2Litro = calcularRendimientoPractico(
    rendimientoTeoricoM2Litro,
    porcentajePerdidaAplicacion
  );

  const litrosTotalesRequeridos =
    rendimientoPracticoM2Litro > 0
      ? Math.round((areaTotalM2 / rendimientoPracticoM2Litro) * 10) / 10
      : 0;

  const galonesTotalesRequeridos = Math.round((litrosTotalesRequeridos / 3.785) * 10) / 10;
  const cubetas19LRequeridas = Math.ceil(litrosTotalesRequeridos / 19);

  return {
    espesorHumedoWFT,
    rendimientoTeoricoM2Litro,
    rendimientoPracticoM2Litro,
    litrosTotalesRequeridos,
    galonesTotalesRequeridos,
    cubetas19LRequeridas,
  };
}
