import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Target, 
  Calendar, 
  DollarSign, 
  Calculator, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Sliders, 
  Layers, 
  Flame, 
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { Proyecto, Pieza } from '../types';
import { MotorEstimaciones } from '../engine/proyeccionesEngine';

interface ProyeccionesViewProps {
  proyectos: Proyecto[];
  piezas: Pieza[];
  proyectoSeleccionadoId: string;
  onSelectProyecto: (id: string) => void;
  onIrAEstimador?: () => void;
}

export const ProyeccionesView: React.FC<ProyeccionesViewProps> = ({
  proyectos,
  piezas,
  proyectoSeleccionadoId,
  onSelectProyecto,
  onIrAEstimador,
}) => {
  const proyecto = useMemo(
    () => proyectos.find((p) => p.id === proyectoSeleccionadoId) || proyectos[0],
    [proyectos, proyectoSeleccionadoId]
  );

  // Fecha de referencia para simulación del ritmo
  const [fechaReferencia, setFechaReferencia] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Piezas del proyecto
  const piezasProyecto = useMemo(
    () => piezas.filter((p) => p.proyectoId === proyecto?.id),
    [piezas, proyecto]
  );

  // Piezas liberadas acumuladas (las que ya están liberadas o estimadas)
  const piezasLiberadasTotal = useMemo(
    () => piezasProyecto.filter((p) => p.estatus === 'LIBERADA' || p.estatus === 'ESTIMADO_EN_CORTE'),
    [piezasProyecto]
  );

  // Piezas actualmente liberadas y listas para el próximo corte semanal
  const piezasLiberadasSemana = useMemo(
    () => piezasProyecto.filter((p) => p.estatus === 'LIBERADA'),
    [piezasProyecto]
  );

  // Volumen actual liberado acumulado
  const volumenActualLiberado = useMemo(() => {
    if (!proyecto) return 0;
    return piezasLiberadasTotal.reduce((acc, p) => {
      return acc + (proyecto.tipoCobro === 'toneladas' ? p.peso_toneladas : p.area_m2);
    }, 0);
  }, [piezasLiberadasTotal, proyecto]);

  // Instanciar Motor de Estimaciones de Vertex.RT
  const motor = useMemo(() => {
    if (!proyecto) return null;
    return new MotorEstimaciones({
      nombre: proyecto.nombre,
      volumenTotal: proyecto.volumenTotal || 100,
      tipoCobro: proyecto.tipoCobro === 'mixto' ? 'toneladas' : proyecto.tipoCobro,
      tarifa: proyecto.tipoCobro === 'toneladas' ? proyecto.precioTon : proyecto.precioM2,
      fechaInicio: proyecto.fechaInicio || '2026-01-01',
      fechaEntrega: proyecto.fechaEntrega || '2026-12-31',
    });
  }, [proyecto]);

  // Análisis de ritmo de producción
  const analisisRitmo = useMemo(() => {
    if (!motor) return null;
    const refDate = new Date(fechaReferencia + 'T00:00:00');
    return motor.analizarRitmoProduccion(volumenActualLiberado, refDate);
  }, [motor, volumenActualLiberado, fechaReferencia]);

  // Estado del simulador "¿Qué tal si genero X cantidad?"
  const [volumenSimulado, setVolumenSimulado] = useState<number>(() => {
    return proyecto?.volumenTotal ? Math.round(proyecto.volumenTotal * 0.15) : 15;
  });

  // Resultado de simular ingresos
  const resultadoSimulacion = useMemo(() => {
    if (!motor) return null;
    return motor.simularIngresos(volumenSimulado);
  }, [motor, volumenSimulado]);

  // Cálculo de corte semanal para las piezas listas
  const corteSemanalActual = useMemo(() => {
    if (!motor) return null;
    const piezasFormateadas = piezasLiberadasSemana.map((p) => ({
      id: p.id,
      pesoTon: p.peso_toneladas,
      areaM2: p.area_m2,
    }));
    return motor.calcularCorteSemanal(piezasFormateadas);
  }, [motor, piezasLiberadasSemana]);

  if (!proyecto || !motor) {
    return (
      <div className="p-8 text-center text-slate-500">
        No se encontró proyecto seleccionado.
      </div>
    );
  }

  const unidadLabel = proyecto.tipoCobro === 'toneladas' ? 'Ton' : 'm²';
  const unidadFull = proyecto.tipoCobro === 'toneladas' ? 'toneladas' : 'metros cuadrados (m²)';
  const tarifaVal = proyecto.tipoCobro === 'toneladas' ? proyecto.precioTon : proyecto.precioM2;
  const volTotal = proyecto.volumenTotal || 100;
  const porcentajeAvanceReal = Math.min(100, (volumenActualLiberado / volTotal) * 100);

  // Formateador de moneda
  const formatMoneda = (val: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: proyecto.moneda,
      minimumFractionDigits: 2,
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Encabezado y selector de proyecto */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>Motor Financiero y Proyecciones de Obra · Vertex.RT</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Proyecciones & Ritmo IA
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Simulador financiero y cálculo algorítmico del ritmo semanal para garantizar entrega en tiempo contractual.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-medium text-slate-300">Proyecto Activo:</label>
            <select
              value={proyecto.id}
              onChange={(e) => onSelectProyecto(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-white text-sm rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              {proyectos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.codigo} - {p.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Ficha rápida contractual */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs">
          <div className="bg-slate-800/60 p-3 rounded-xl">
            <span className="text-slate-400 block">Tipo Cobro & Tarifa</span>
            <span className="font-semibold text-white text-sm">
              {formatMoneda(tarifaVal)} / {unidadLabel}
            </span>
            <span className="text-slate-400 text-[11px] block capitalize">{proyecto.tipoCobro}</span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl">
            <span className="text-slate-400 block">Volumen Total Contractual</span>
            <span className="font-semibold text-indigo-300 text-sm">
              {volTotal.toLocaleString()} {unidadLabel}
            </span>
            <span className="text-slate-400 text-[11px] block">
              {(volTotal * tarifaVal).toLocaleString('es-MX', { style: 'currency', currency: proyecto.moneda })} contrato
            </span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl">
            <span className="text-slate-400 block">Plazo de Obra</span>
            <span className="font-semibold text-white text-sm">
              {proyecto.fechaInicio} ➔ {proyecto.fechaEntrega}
            </span>
            <span className="text-slate-400 text-[11px] block">Fecha límite contractual</span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl">
            <span className="text-slate-400 block">Volumen Ya Liberado</span>
            <span className="font-semibold text-emerald-400 text-sm">
              {volumenActualLiberado.toFixed(2)} {unidadLabel} ({porcentajeAvanceReal.toFixed(1)}%)
            </span>
            <span className="text-slate-400 text-[11px] block">
              {piezasLiberadasTotal.length} piezas procesadas
            </span>
          </div>
        </div>
      </div>

      {/* Grid principal: 1. Ritmo de Producción IA + 2. Simulador Financiero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLUMNA IZQUIERDA: IA DE RITMO DE ENTREGA (7 columnas) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">
                    IA de Ritmo de Entrega (Metas Semanales)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Algoritmo matemático: <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600">volumenRestante / semanasRestantes</code>
                  </p>
                </div>
              </div>

              {/* Selector de fecha de referencia para simulaciones */}
              <div className="flex items-center gap-1.5 text-xs bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500 font-medium">Fecha corte:</span>
                <input
                  type="date"
                  value={fechaReferencia}
                  onChange={(e) => setFechaReferencia(e.target.value)}
                  className="bg-transparent font-semibold text-slate-700 outline-none text-xs"
                />
              </div>
            </div>

            {/* Banner de alerta de IA */}
            {analisisRitmo && (
              <>
                {analisisRitmo.estatus === 'ATRASADO_VENCIDO' ? (
                  <div className="mb-5 bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-rose-800">Plazo Contractual Vencido</h4>
                      <p className="text-xs text-rose-700 mt-0.5">{analisisRitmo.mensaje}</p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-5 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-4 flex items-start gap-3">
                    <Zap className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                        Diagnóstico de Ritmo Requerido
                      </h4>
                      <p className="text-sm text-indigo-950 font-medium mt-1 leading-relaxed">
                        {analisisRitmo.alerta}
                      </p>
                    </div>
                  </div>
                )}

                {/* Métricas clave del algoritmo */}
                {analisisRitmo.estatus !== 'ATRASADO_VENCIDO' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                      <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-xs font-medium">Meta Semanal</span>
                        <Flame className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="text-2xl font-black text-slate-800">
                        {analisisRitmo.metaSemanalRequerida}{' '}
                        <span className="text-xs font-semibold text-slate-500">{unidadLabel}/sem</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Ritmo mínimo para cumplir entrega
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                      <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-xs font-medium">Semanas Restantes</span>
                        <Clock className="w-4 h-4 text-indigo-500" />
                      </div>
                      <div className="text-2xl font-black text-slate-800">
                        {analisisRitmo.semanasRestantesParaEntrega}{' '}
                        <span className="text-xs font-semibold text-slate-500">sem</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Hasta el {proyecto.fechaEntrega}
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                      <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-xs font-medium">Volumen Pendiente</span>
                        <Layers className="w-4 h-4 text-slate-500" />
                      </div>
                      <div className="text-2xl font-black text-slate-800">
                        {Math.max(0, volTotal - volumenActualLiberado).toFixed(2)}{' '}
                        <span className="text-xs font-semibold text-slate-500">{unidadLabel}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Por liberar en taller / patio
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Barra de progreso de contrato */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Avance Total de Volumen Contractual</span>
                <span className="font-bold text-indigo-600">{porcentajeAvanceReal.toFixed(2)}%</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${porcentajeAvanceReal}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                <span>0 {unidadLabel} (Inicio {proyecto.fechaInicio})</span>
                <span>Objetivo: {volTotal} {unidadLabel} ({proyecto.fechaEntrega})</span>
              </div>
            </div>

            {/* Comparación con la semana actual */}
            <div className="mt-6 pt-5 border-t border-slate-100 bg-slate-50/70 rounded-xl p-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Corte Semanal en Cola vs Meta Semanal
              </h4>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-600">
                    Actualmente tienes <strong className="text-slate-900">{piezasLiberadasSemana.length} piezas liberadas</strong> listas para estimar por un volumen de{' '}
                    <strong className="text-emerald-700">
                      {corteSemanalActual?.volumenProcesado.toFixed(2)} {unidadLabel}
                    </strong>{' '}
                    ({formatMoneda(corteSemanalActual?.montoTotal || 0)}).
                  </p>
                  {analisisRitmo?.metaSemanalRequerida && (
                    <p className="text-[11px] text-slate-500 mt-1">
                      {corteSemanalActual && corteSemanalActual.volumenProcesado >= Number(analisisRitmo.metaSemanalRequerida) ? (
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          ✓ ¡Excelente! Superas la meta semanal requerida de {analisisRitmo.metaSemanalRequerida} {unidadLabel}.
                        </span>
                      ) : (
                        <span className="text-amber-700 font-semibold flex items-center gap-1">
                          ⚠️ Falta {(Number(analisisRitmo.metaSemanalRequerida) - (corteSemanalActual?.volumenProcesado || 0)).toFixed(2)} {unidadLabel} para alcanzar la meta semanal calculada.
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {onIrAEstimador && piezasLiberadasSemana.length > 0 && (
                  <button
                    onClick={onIrAEstimador}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition"
                  >
                    <span>Generar Estimación</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: SIMULADOR FINANCIERO "¿QUÉ TAL SI GENERO X CANTIDAD?" (5 columnas) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">
                    Simulador Financiero
                  </h2>
                  <p className="text-xs text-slate-500">
                    &quot;¿Qué tal si genero X cantidad?&quot; · Proyección en vivo
                  </p>
                </div>
              </div>

              {/* Control deslizante / Input */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-slate-400" />
                    <span>Volumen a Simular:</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={volTotal * 1.5}
                      step={proyecto.tipoCobro === 'toneladas' ? 0.5 : 5}
                      value={volumenSimulado}
                      onChange={(e) => setVolumenSimulado(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-24 text-right px-2.5 py-1 text-sm font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                    <span className="text-xs font-bold text-slate-600">{unidadLabel}</span>
                  </div>
                </div>

                <input
                  type="range"
                  min={0}
                  max={volTotal}
                  step={proyecto.tipoCobro === 'toneladas' ? 0.5 : 5}
                  value={volumenSimulado}
                  onChange={(e) => setVolumenSimulado(parseFloat(e.target.value) || 0)}
                  className="w-full accent-emerald-600 cursor-pointer"
                />

                {/* Accesos rápidos de simulación */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-slate-400 mr-1">Preajustes:</span>
                  {[
                    { label: '+5', val: 5 },
                    { label: '+15', val: 15 },
                    { label: '+30', val: 30 },
                    { 
                      label: 'Meta Semanal', 
                      val: Number(analisisRitmo?.metaSemanalRequerida) || 10 
                    },
                    { label: '50% Total', val: Math.round(volTotal * 0.5) },
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setVolumenSimulado(preset.val)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition border ${
                        volumenSimulado === preset.val
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tarjetas de resultados de simularIngresos */}
              {resultadoSimulacion && (
                <div className="space-y-3 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 border border-emerald-200/60 rounded-2xl p-5 mb-4">
                  <div>
                    <span className="text-xs font-medium text-emerald-800 block">
                      Ingreso Estimado Proyectado
                    </span>
                    <div className="text-3xl font-black text-emerald-950 mt-1 tracking-tight">
                      {formatMoneda(resultadoSimulacion.ingresoEstimado)}
                    </div>
                    <p className="text-[11px] text-emerald-700 mt-1">
                      Calculado a tarifa pactada de {formatMoneda(tarifaVal)} por {unidadLabel}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-emerald-200/50 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-medium text-slate-600 block">
                        Impacto en el Contrato
                      </span>
                      <span className="text-lg font-bold text-slate-900">
                        {resultadoSimulacion.impactoContratoPorcentaje}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] font-medium text-slate-600 block">
                        Equivalente Físico
                      </span>
                      <span className="text-xs font-semibold text-slate-800">
                        {volumenSimulado} {unidadFull}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Micro guía de uso */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-500 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Regla de negocio:</strong> El simulador utiliza la fórmula exacta de <code className="text-slate-700">MotorEstimaciones.simularIngresos</code> para proyectar flujo de caja antes de liberar piezas al corte semanal.
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
