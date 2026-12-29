import React, { useState } from 'react';
import {
  Terminal,
  Play,
  RotateCcw,
  CheckCircle2,
  Code2,
  Copy,
  Check,
  Cpu,
  Truck,
  Calculator,
  ShieldAlert,
  TrendingUp,
  CloudSun,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';
import { registrarLoteMetalitek } from '../engine/metalitekEngine';
import { MotorEstimaciones } from '../engine/proyeccionesEngine';
import { validarClimaParaAplicacion } from '../engine/climaEngine';

export const ConsolaMotorView: React.FC = () => {
  const {
    proyectoActivo,
    piezas,
    ejecutarCorteEstimacion,
    ultimosLogsMotor,
    limpiarLogsMotor,
    registrarRecepcionMetalitek,
    registrarLecturaClima,
  } = useEstimation();

  const [codigoActivo, setCodigoActivo] = useState<'estimacion' | 'metalitek' | 'proyecciones' | 'clima'>('clima');
  const [copiado, setCopiado] = useState(false);
  const [ejecutando, setEjecutando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  // Código 1: Motor de Cálculo de Estimaciones
  const codigoEstimacion = `// Motor de Cálculo de Estimaciones - Vertex.RT App
async function generarEstimacionSemanal(proyectoId, listaPiezasLiberadas) {
    let totalToneladas = 0;
    let totalMetrosCuadrados = 0;
    let montoTotalEstimacion = 0;

    // 1. Obtener tarifas del proyecto desde la base de datos
    const proyectoRef = await database.collection('proyectos').doc(proyectoId).get();
    const tarifas = proyectoRef.data(); 
    // Ejemplo: tarifas = { tipoCobro: "toneladas", precioTon: 1200, precioM2: 85 }

    // 2. Iterar sobre cada pieza liberada en la semana
    for (let piezaId of listaPiezasLiberadas) {
        const piezaDoc = await database.collection('piezas').doc(piezaId).get();
        const pieza = piezaDoc.data();

        if (tarifas.tipoCobro === "toneladas") {
            const subtotal = pieza.peso_toneladas * tarifas.precioTon;
            montoTotalEstimacion += subtotal;
            totalToneladas += pieza.peso_toneladas;
        } 
        else if (tarifas.tipoCobro === "mixto" || tarifas.tipoCobro === "m2") {
            const subtotal = pieza.area_m2 * tarifas.precioM2;
            montoTotalEstimacion += subtotal;
            totalMetrosCuadrados += pieza.area_m2;
        }

        // 3. Cambiar estatus de la pieza para evitar que se vuelva a cobrar en la siguiente semana
        await database.collection('piezas').doc(piezaId).update({
            estatus: "ESTIMADO_EN_CORTE"
        });
    }

    // 4. Guardar el paquete de la estimación semanal
    const nuevaEstimacion = {
        fechaGeneracion: new Date(),
        piezasIncluidas: listaPiezasLiberadas,
        acumuladoToneladas: totalToneladas,
        acumuladoM2: totalMetrosCuadrados,
        montoTotal: montoTotalEstimacion,
        estatusPago: "PENDIENTE_DE_APROBACION"
    };

    const estimacionId = await database.collection('proyectos').doc(proyectoId).collection('estimaciones').add(nuevaEstimacion);
    
    console.log(\`✅ Estimación generada con éxito. Monto total a cobrar: $\${montoTotalEstimacion}\`);
    return estimacionId;
}`;

  // Código 2: Módulo de Recepción Metalitek vs Patio de Pintura
  const codigoMetalitek = `// Módulo de Recepción de Piezas - Metalitek vs Patio de Pintura
export function registrarLoteMetalitek(loteData) {
    const { idLote, fechaProgramadaEntrega, fechaRealLlegada, piezas, liberadoNDT } = loteData;

    // 1. Validar si la planta se retrasó
    const retrasoDias = calcularDiasRetraso(fechaProgramadaEntrega, fechaRealLlegada);

    // 2. Validar que la soldadura venga aprobada por ultrasonido
    if (!liberadoNDT) {
        return {
            estatus: "BLOQUEADO",
            alerta: "⚠️ LOTE RECHAZADO EN RECEPCIÓN: Las piezas no cuentan con su liberación de Ultrasonido (UT) por parte de Metalitek. No se puede iniciar sandblast."
        };
    }

    // 3. Registrar el estatus de la recepción
    return {
        estatus: "RECIBIDO_CON_RESERVA",
        diasRetrasoPlanta: retrasoDias,
        mensaje: retrasoDias > 0 
            ? \`⚠️ Lote recibido con \${retrasoDias} días de retraso imputables a producción de Metalitek. Se registra en bitácora de impacto de programa.\` 
            : \`✅ Lote recibido a tiempo y liberado para proceso de pintura.\`
    };
}

function calcularDiasRetraso(programada, real) {
    const progDate = new Date(programada);
    const realDate = new Date(real);
    const diferenciaMs = realDate - progDate;
    const dias = Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24));
    return dias > 0 ? dias : 0;
}`;

  // Código 3: Motor Financiero y de Proyecciones de Obra
  const codigoProyecciones = `// Motor Financiero y de Proyecciones de Obra - Vertex.RT
export class MotorEstimaciones {
    constructor(datosContrato) {
        this.nombreProyecto = datosContrato.nombre;
        this.volumenTotal = datosContrato.volumenTotal; // Ej. 150 (Ton o m2)
        this.tipoCobro = datosContrato.tipoCobro; // "toneladas" o "m2"
        this.tarifaUnitaria = datosContrato.tarifa; // Precio pactado
        this.fechaInicio = new Date(datosContrato.fechaInicio);
        this.fechaEntregaPactada = new Date(datosContrato.fechaEntrega);
    }

    // 1. Calcular el dinero de las piezas liberadas en la semana
    calcularCorteSemanal(piezasLiberadas) {
        let acumuladoVolumen = 0;

        piezasLiberadas.forEach(pieza => {
            acumuladoVolumen += (this.tipoCobro === "toneladas") ? pieza.pesoTon : pieza.areaM2;
        });

        const montoTotalBruto = acumuladoVolumen * this.tarifaUnitaria;

        return {
            volumenProcesado: acumuladoVolumen,
            unidad: this.tipoCobro,
            montoTotal: montoTotalBruto,
            mensaje: \`Estimación calculada con éxito para \${piezasLiberadas.length} elementos.\`
        };
    }

    // 2. Simulador Financiero "¿Qué tal si genero X cantidad?"
    simularIngresos(volumenSimulado) {
        const ingresoProyectado = volumenSimulado * this.tarifaUnitaria;
        const porcentajeAvance = (volumenSimulado / this.volumenTotal) * 100;

        return {
            ingresoEstimado: ingresoProyectado,
            impactoContratoPorcentaje: porcentajeAvance.toFixed(2) + "%"
        };
    }

    // 3. IA de Ritmo de Entrega (Metas Semanales)
    analizarRitmoProduccion(volumenActualLiberado, fechaActual = new Date()) {
        const diasTotalesContrato = (this.fechaEntregaPactada - this.fechaInicio) / (1000 * 60 * 60 * 24);
        const semanasTotales = diasTotalesContrato / 7;
        
        const diasTranscurridos = (fechaActual - this.fechaInicio) / (1000 * 60 * 60 * 24);
        const semanasTranscurridas = diasTranscurridos / 7;

        const volumenRestante = this.volumenTotal - volumenActualLiberado;
        const semanasRestantes = semanasTotales - semanasTranscurridas;

        if (semanasRestantes <= 0) {
            return { estatus: "ATRASADO_VENCIDO", mensaje: "El plazo del contrato ha expirado." };
        }

        const metaRequeridaPorSemana = volumenRestante / semanasRestantes;

        return {
            metaSemanalRequerida: metaRequeridaPorSemana.toFixed(2),
            unidadMedida: this.tipoCobro,
            semanasRestantesParaEntrega: semanasRestantes.toFixed(1),
            alerta: \`Para entregar a tiempo el \${this.fechaEntregaPactada.toDateString()}, debes mantener un ritmo mínimo de \${metaRequeridaPorSemana.toFixed(2)} \${this.tipoCobro} por semana.\`
        };
    }
}`;

  // Código 4: Módulo de Validación de Condiciones Ambientales
  const codigoClima = `// Módulo de Validación de Condiciones Ambientales - Vertex.RT
export function validarClimaParaAplicacion(datosClima) {
    const { 
        temperaturaAmbiente, // °C
        temperaturaSustrato,  // °C (Temperatura del acero)
        humedadRelativa,      // % (Ej. 75%)
        puntoRocio            // °C calculado
    } = datosClima;

    let alertas = [];
    let aprobado = true;

    // 1. Regla de Humedad Relativa (Norma internacional: máximo 85%)
    if (humedadRelativa > 85) {
        aprobado = false;
        alertas.push(\`❌ HUMEDAD ALTA: Está en \${humedadRelativa}%. La norma exige un máximo de 85% para evitar condensación oculta.\`);
    }

    // 2. Regla del Sustrato vs Punto de Rocío (El acero debe estar al menos 3°C arriba del punto de rocío)
    const diferenciaSustratoRocio = temperaturaSustrato - puntoRocio;
    if (diferenciaSustratoRocio < 3) {
        aprobado = false;
        alertas.push(\`❌ PUNTO DE ROCÍO CRÍTICO: La diferencia es de \${diferenciaSustratoRocio.toFixed(1)}°C. El acero debe estar al menos 3°C arriba del punto de rocío para pintar.\`);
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
}`;

  const codigoActual =
    codigoActivo === 'clima'
      ? codigoClima
      : codigoActivo === 'proyecciones'
      ? codigoProyecciones
      : codigoActivo === 'metalitek'
      ? codigoMetalitek
      : codigoEstimacion;

  const handleCopiarCodigo = () => {
    navigator.clipboard.writeText(codigoActual);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const piezasLiberadas = piezas.filter(
    (p) => p.proyectoId === proyectoActivo?.id && p.estatus === 'LIBERADA'
  );

  const handleEjecutarPruebaClima = (tipo: 'optimo' | 'humedad' | 'rocio') => {
    setEjecutando(true);
    setMensajeExito(null);

    try {
      let datosPrueba: import('../types').DatosClima;
      if (tipo === 'optimo') {
        datosPrueba = {
          temperaturaAmbiente: 24.5,
          temperaturaSustrato: 27.5,
          humedadRelativa: 55,
          puntoRocio: 14.5, // 27.5 - 14.5 = 13°C >= 3°C
        };
      } else if (tipo === 'humedad') {
        datosPrueba = {
          temperaturaAmbiente: 19.0,
          temperaturaSustrato: 21.0,
          humedadRelativa: 89, // > 85%
          puntoRocio: 17.1,
        };
      } else {
        datosPrueba = {
          temperaturaAmbiente: 21.0,
          temperaturaSustrato: 16.5,
          humedadRelativa: 75,
          puntoRocio: 16.0, // 16.5 - 16.0 = 0.5°C < 3°C
        };
      }

      const res = registrarLecturaClima(datosPrueba, 'Consola Demo - Bahía Prueba', 'Ing. Auditor Vertex.RT');
      setMensajeExito(
        res.estatus === 'APROBADO_PARA_PINTAR'
          ? `⚡ [SSPC APROBADO]: ${res.mensaje}`
          : `⛔ [SSPC BLOQUEO]: ${res.mensaje} -> ${res.detalles?.join(' | ')}`
      );
    } finally {
      setEjecutando(false);
    }
  };

  const handleEjecutarPruebaProyecciones = (tipo: 'ritmo' | 'simulador' | 'corte') => {
    if (!proyectoActivo) return;
    setEjecutando(true);
    setMensajeExito(null);

    try {
      const motor = new MotorEstimaciones({
        nombre: proyectoActivo.nombre,
        volumenTotal: proyectoActivo.volumenTotal || 150,
        tipoCobro: proyectoActivo.tipoCobro === 'mixto' ? 'toneladas' : proyectoActivo.tipoCobro,
        tarifa: proyectoActivo.tipoCobro === 'toneladas' ? proyectoActivo.precioTon : proyectoActivo.precioM2,
        fechaInicio: proyectoActivo.fechaInicio || '2026-01-01',
        fechaEntrega: proyectoActivo.fechaEntrega || '2026-10-31',
      });

      if (tipo === 'ritmo') {
        const volLiberado = piezas
          .filter((p) => p.proyectoId === proyectoActivo.id && (p.estatus === 'LIBERADA' || p.estatus === 'ESTIMADO_EN_CORTE'))
          .reduce((sum, p) => sum + (proyectoActivo.tipoCobro === 'toneladas' ? p.peso_toneladas : p.area_m2), 0);
        const res = motor.analizarRitmoProduccion(volLiberado);
        setMensajeExito(
          res.estatus === 'ATRASADO_VENCIDO'
            ? `⚠️ [IA Ritmo]: ${res.mensaje}`
            : `📈 [IA Ritmo]: Meta Semanal = ${res.metaSemanalRequerida} ${res.unidadMedida}/sem (Quedan ${res.semanasRestantesParaEntrega} semanas)`
        );
      } else if (tipo === 'simulador') {
        const res = motor.simularIngresos(25);
        setMensajeExito(
          `💵 [Simulador 25 ${proyectoActivo.tipoCobro}]: Ingreso = $${res.ingresoEstimado.toLocaleString('es-MX')} ${proyectoActivo.moneda} (Impacto: ${res.impactoContratoPorcentaje})`
        );
      } else {
        const pzas = piezasLiberadas.map((p) => ({
          id: p.id,
          pesoTon: p.peso_toneladas,
          areaM2: p.area_m2,
        }));
        const res = motor.calcularCorteSemanal(pzas);
        setMensajeExito(
          `⚡ [Corte Semanal]: Volumen = ${res.volumenProcesado} ${res.unidad} | Monto Bruto = $${res.montoTotal.toLocaleString('es-MX')} ${proyectoActivo.moneda} (${res.mensaje})`
        );
      }
    } finally {
      setEjecutando(false);
    }
  };

  const handleEjecutarPruebaEstimacion = async () => {
    if (!proyectoActivo) return;
    if (piezasLiberadas.length === 0) {
      alert(
        'No hay piezas en estatus LIBERADA en este proyecto para la prueba. Ve a "Control de Piezas" y libera una o más piezas.'
      );
      return;
    }

    setEjecutando(true);
    setMensajeExito(null);

    try {
      const ids = piezasLiberadas.slice(0, 3).map((p) => p.id);
      const res = await ejecutarCorteEstimacion(
        proyectoActivo.id,
        ids,
        'Ejecución desde simulador interactivo de consola Vertex.RT'
      );
      setMensajeExito(
        `✅ Estimación ${res.nuevaEstimacion.folio} generada. Monto total a cobrar: $${res.montoTotal.toLocaleString(
          'es-MX',
          { minimumFractionDigits: 2 }
        )} ${proyectoActivo.moneda}`
      );
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Error al ejecutar prueba');
    } finally {
      setEjecutando(false);
    }
  };

  const handleEjecutarPruebaMetalitek = (conNDT: boolean, conRetraso: boolean) => {
    if (!proyectoActivo) return;
    setEjecutando(true);

    const hoy = new Date();
    const fechaReal = hoy.toISOString().split('T')[0];
    const fechaProg = conRetraso
      ? new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 4 días antes
      : fechaReal;

    const loteDemo = {
      idLote: `LOTE-DEMO-${Date.now().toString(36).toUpperCase()}`,
      proyectoId: proyectoActivo.id,
      fechaProgramadaEntrega: fechaProg,
      fechaRealLlegada: fechaReal,
      piezas: piezas.slice(0, 2).map((p) => p.id),
      liberadoNDT: conNDT,
      reporteUTNumero: conNDT ? 'UT-MTK-DEMO-01' : undefined,
      inspectorMetalitek: 'Ing. Supervisor Demo',
      observaciones: conNDT
        ? 'Prueba de recepción en vivo desde consola'
        : 'Prueba de bloqueo por falta de ultrasonido',
    };

    const res = registrarRecepcionMetalitek(loteDemo);
    setMensajeExito(
      res.estatus === 'BLOQUEADO'
        ? `⛔ Veredicto: ${res.estatus} -> ${res.alerta}`
        : `⚡ Veredicto: ${res.estatus} -> ${res.mensaje}`
    );
    setEjecutando(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-amber-500" />
            Consola y Código de los Motores Vertex.RT
          </h2>
          <p className="text-xs text-slate-400">
            Inspección de las funciones de cálculo semanal y recepción de planta Metalitek vs patio de pintura.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Selector de script */}
          <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-1 text-xs font-medium overflow-x-auto">
            <button
              onClick={() => setCodigoActivo('clima')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all whitespace-nowrap ${
                codigoActivo === 'clima'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CloudSun className="w-3.5 h-3.5" />
              <span>Condiciones Ambientales</span>
            </button>
            <button
              onClick={() => setCodigoActivo('proyecciones')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all whitespace-nowrap ${
                codigoActivo === 'proyecciones'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Proyecciones & Ritmo</span>
            </button>
            <button
              onClick={() => setCodigoActivo('metalitek')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all whitespace-nowrap ${
                codigoActivo === 'metalitek'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Recepción Metalitek</span>
            </button>
            <button
              onClick={() => setCodigoActivo('estimacion')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all whitespace-nowrap ${
                codigoActivo === 'estimacion'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Cálculo Estimación</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopiarCodigo}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
          >
            {copiado ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-amber-400" />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Action testing strip */}
      <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-slate-400 font-mono font-semibold">
          Simular ejecución de lógica en vivo:
        </span>

        {codigoActivo === 'clima' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleEjecutarPruebaClima('optimo')}
              disabled={ejecutando}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors shadow-sm"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Probar Óptimo (24.5°C, HR 55%)</span>
            </button>
            <button
              type="button"
              onClick={() => handleEjecutarPruebaClima('humedad')}
              disabled={ejecutando}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold transition-colors shadow-sm"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Probar Humedad Alta (HR 89%)</span>
            </button>
            <button
              type="button"
              onClick={() => handleEjecutarPruebaClima('rocio')}
              disabled={ejecutando}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition-colors shadow-sm"
            >
              <ShieldAlert className="w-3 h-3" />
              <span>Probar Rocío Crítico (ΔT 0.5°C)</span>
            </button>
          </div>
        ) : codigoActivo === 'proyecciones' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleEjecutarPruebaProyecciones('ritmo')}
              disabled={ejecutando}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors shadow-sm"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>IA Ritmo Semanal</span>
            </button>
            <button
              type="button"
              onClick={() => handleEjecutarPruebaProyecciones('simulador')}
              disabled={ejecutando}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors shadow-sm"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Simular 25 {proyectoActivo?.tipoCobro === 'toneladas' ? 'Ton' : 'm²'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleEjecutarPruebaProyecciones('corte')}
              disabled={ejecutando || piezasLiberadas.length === 0}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold transition-colors shadow-sm disabled:opacity-50"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Corte {piezasLiberadas.length} Pzas en Cola</span>
            </button>
          </div>
        ) : codigoActivo === 'metalitek' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleEjecutarPruebaMetalitek(true, false)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Probar Lote A Tiempo + Con UT</span>
            </button>

            <button
              type="button"
              onClick={() => handleEjecutarPruebaMetalitek(true, true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold transition-colors"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Probar Lote Con 4 Días Retraso</span>
            </button>

            <button
              type="button"
              onClick={() => handleEjecutarPruebaMetalitek(false, false)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition-colors"
            >
              <ShieldAlert className="w-3 h-3" />
              <span>Probar Bloqueo (Sin UT)</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleEjecutarPruebaEstimacion}
            disabled={ejecutando || piezasLiberadas.length === 0}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg font-bold uppercase transition-all shadow-md ${
              ejecutando || piezasLiberadas.length === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20 active:scale-95'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>
              {ejecutando
                ? 'Ejecutando...'
                : `Probar con ${Math.min(piezasLiberadas.length, 3)} Pzas Liberadas`}
            </span>
          </button>
        )}
      </div>

      {mensajeExito && (
        <div className="p-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-xs flex items-center gap-2 font-mono">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{mensajeExito}</span>
        </div>
      )}

      {/* Grid: Code Viewer & Terminal Output */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Code Block */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-lg">
          <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-amber-400" />
              <span className="text-slate-200 font-bold">
                {codigoActivo === 'clima'
                  ? 'climaEngine.js (validarClimaParaAplicacion)'
                  : codigoActivo === 'proyecciones'
                  ? 'proyeccionesEngine.js (MotorEstimaciones)'
                  : codigoActivo === 'metalitek'
                  ? 'recepcionMetalitek.js'
                  : 'generarEstimacionSemanal.js'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500">Node.js / Cloud Functions</span>
          </div>

          <div className="p-4 overflow-x-auto text-[11px] font-mono leading-relaxed text-slate-300 max-h-[500px]">
            <pre>
              <code>{codigoActual}</code>
            </pre>
          </div>
        </div>

        {/* Live Terminal Output */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-lg">
          <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-200 font-bold">Consola y Traza de BD</span>
            </div>
            {ultimosLogsMotor.length > 0 && (
              <button
                type="button"
                onClick={limpiarLogsMotor}
                className="text-[11px] text-slate-400 hover:text-white transition-colors"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="p-4 font-mono text-xs text-slate-300 flex-1 overflow-y-auto max-h-[500px] space-y-2">
            {ultimosLogsMotor.length === 0 ? (
              <div className="h-48 flex flex-col items-center justify-center text-slate-600 text-center">
                <Cpu className="w-8 h-8 mb-2 opacity-50" />
                <p>Consola en espera de ejecución del motor.</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Genera un corte semanal o presiona uno de los botones de prueba para visualizar los logs.
                </p>
              </div>
            ) : (
              ultimosLogsMotor.map((log, index) => (
                <div
                  key={index}
                  className={`p-1.5 rounded ${
                    log.tipo === 'success'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : log.tipo === 'warn'
                      ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                      : log.tipo === 'error'
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      : 'text-slate-300'
                  }`}
                >
                  <span className="text-slate-500 text-[10px] mr-2">
                    [{log.timestamp}]
                  </span>
                  <span>{log.mensaje}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
