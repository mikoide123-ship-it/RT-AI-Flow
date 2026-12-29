import React, { useState, useMemo } from 'react';
import {
  Calculator,
  CheckSquare,
  Square,
  AlertCircle,
  FileCheck,
  TrendingUp,
  Layers,
  ArrowRight,
  ShieldCheck,
  DollarSign,
  Info,
  CheckCircle2,
  Scale,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';
import { calcularVistaPreviaEstimacion } from '../engine/estimatorEngine';
import { ResultadoEstimacionMotor } from '../types';

interface MotorEstimacionViewProps {
  onVerEstimacion?: (estimacionId: string) => void;
  onIrAPiezas?: () => void;
}

export const MotorEstimacionView: React.FC<MotorEstimacionViewProps> = ({
  onVerEstimacion,
  onIrAPiezas,
}) => {
  const {
    proyectoActivo,
    piezas,
    ejecutarCorteEstimacion,
    estimaciones,
  } = useEstimation();

  // Filtrar piezas del proyecto activo
  const piezasProyecto = useMemo(() => {
    return piezas.filter((p) => p.proyectoId === proyectoActivo?.id);
  }, [piezas, proyectoActivo?.id]);

  // Piezas liberadas listas para estimar
  const piezasLiberadas = useMemo(() => {
    return piezasProyecto.filter((p) => p.estatus === 'LIBERADA');
  }, [piezasProyecto]);

  // Piezas seleccionadas para el corte
  const [piezasSeleccionadas, setPiezasSeleccionadas] = useState<string[]>(() => {
    return piezasLiberadas.map((p) => p.id);
  });

  // Mantener sincronizado si cambian las piezas liberadas
  React.useEffect(() => {
    setPiezasSeleccionadas((prev) => {
      const validIds = new Set(piezasLiberadas.map((p) => p.id));
      const filtered = prev.filter((id) => validIds.has(id));
      // Si antes estaba vacío y ahora hay liberadas, seleccionarlas por comodidad
      if (filtered.length === 0 && piezasLiberadas.length > 0) {
        return piezasLiberadas.map((p) => p.id);
      }
      return filtered;
    });
  }, [piezasLiberadas]);

  const [observaciones, setObservaciones] = useState<string>('');
  const [ejecutando, setEjecutando] = useState<boolean>(false);
  const [modalResultado, setModalResultado] = useState<ResultadoEstimacionMotor | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filtro de búsqueda dentro de las piezas
  const [busqueda, setBusqueda] = useState<string>('');

  const piezasLiberadasFiltradas = useMemo(() => {
    if (!busqueda.trim()) return piezasLiberadas;
    const term = busqueda.toLowerCase();
    return piezasLiberadas.filter(
      (p) =>
        p.marca.toLowerCase().includes(term) ||
        p.descripcion.toLowerCase().includes(term) ||
        p.perfil.toLowerCase().includes(term)
    );
  }, [piezasLiberadas, busqueda]);

  // Objetos de piezas actualmente seleccionadas
  const piezasSeleccionadasObjetos = useMemo(() => {
    const set = new Set(piezasSeleccionadas);
    return piezasLiberadas.filter((p) => set.has(p.id));
  }, [piezasLiberadas, piezasSeleccionadas]);

  // Pre-cálculo de totales en vivo
  const totalesEnVivo = useMemo(() => {
    if (!proyectoActivo) {
      return {
        totalToneladas: 0,
        totalM2: 0,
        montoTotal: 0,
        retencionMonto: 0,
        montoNeto: 0,
        detalles: [],
      };
    }
    return calcularVistaPreviaEstimacion(
      piezasSeleccionadasObjetos,
      {
        tipoCobro: proyectoActivo.tipoCobro,
        precioTon: proyectoActivo.precioTon,
        precioM2: proyectoActivo.precioM2,
      },
      proyectoActivo.fondoGarantiaPorcentaje || 0
    );
  }, [piezasSeleccionadasObjetos, proyectoActivo]);

  const togglePieza = (id: string) => {
    setPiezasSeleccionadas((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const seleccionarTodas = () => {
    setPiezasSeleccionadas(piezasLiberadasFiltradas.map((p) => p.id));
  };

  const deseleccionarTodas = () => {
    setPiezasSeleccionadas([]);
  };

  const numeroProximoCorte = useMemo(() => {
    if (!proyectoActivo) return 1;
    const cortesPrevios = estimaciones.filter(
      (e) => e.proyectoId === proyectoActivo.id
    );
    return cortesPrevios.length + 1;
  }, [estimaciones, proyectoActivo]);

  const handleEjecutarCorte = async () => {
    if (!proyectoActivo) return;
    if (piezasSeleccionadas.length === 0) {
      setErrorMsg('Selecciona al menos una pieza liberada para ejecutar la estimación.');
      return;
    }

    setErrorMsg(null);
    setEjecutando(true);

    try {
      // Simular un pequeño retardo táctico de 400ms para feedback visual
      await new Promise((r) => setTimeout(r, 400));
      const resultado = await ejecutarCorteEstimacion(
        proyectoActivo.id,
        piezasSeleccionadas,
        observaciones
      );
      setModalResultado(resultado);
      setPiezasSeleccionadas([]);
      setObservaciones('');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error desconocido al ejecutar el motor.');
    } finally {
      setEjecutando(false);
    }
  };

  if (!proyectoActivo) {
    return (
      <div className="p-8 text-center text-slate-400">
        No hay proyecto seleccionado.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Rate and Engine Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-semibold uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Paso 1: Tarifas Activas de Cobro
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {proyectoActivo.codigo}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              {proyectoActivo.nombre}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Cliente: <span className="text-slate-300 font-medium">{proyectoActivo.cliente}</span> • Ubicación:{' '}
              <span className="text-slate-300">{proyectoActivo.ubicacion}</span>
            </p>
          </div>

          {/* Scheme Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-left">
              <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Esquema de Cobro
              </div>
              <div className="text-sm font-bold text-amber-400 font-mono uppercase">
                {proyectoActivo.tipoCobro === 'toneladas'
                  ? 'Por Tonelada'
                  : proyectoActivo.tipoCobro === 'm2'
                  ? 'Por Metros Cuadrados (m²)'
                  : 'Mixto (Ton / m²)'}
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-left">
              <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Precio Unitario
              </div>
              <div className="text-sm font-bold text-white font-mono">
                {proyectoActivo.tipoCobro === 'toneladas' && (
                  <span>
                    ${proyectoActivo.precioTon.toLocaleString('es-MX')} {proyectoActivo.moneda} / Ton
                  </span>
                )}
                {proyectoActivo.tipoCobro === 'm2' && (
                  <span>
                    ${proyectoActivo.precioM2.toLocaleString('es-MX')} {proyectoActivo.moneda} / m²
                  </span>
                )}
                {proyectoActivo.tipoCobro === 'mixto' && (
                  <span>
                    ${proyectoActivo.precioTon} T / ${proyectoActivo.precioM2} m²
                  </span>
                )}
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-left">
              <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Fondo de Garantía
              </div>
              <div className="text-sm font-bold text-slate-200 font-mono">
                {proyectoActivo.fondoGarantiaPorcentaje}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards: Live calculation of selected pieces */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Toneladas Acumuladas */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Toneladas a Estimar
            </span>
            <Scale className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-extrabold text-white font-mono tracking-tight">
              {totalesEnVivo.totalToneladas.toFixed(3)}
            </span>
            <span className="text-xs text-slate-400 font-mono">TON</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {piezasSeleccionadas.length} piezas seleccionadas
          </p>
        </div>

        {/* Metros Cuadrados Acumulados */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Área Total a Estimar
            </span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-extrabold text-white font-mono tracking-tight">
              {totalesEnVivo.totalM2.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 font-mono">m²</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Pintura y superficie amparada
          </p>
        </div>

        {/* Subtotal Bruto */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Subtotal Estimación
            </span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-extrabold text-white font-mono tracking-tight">
              ${totalesEnVivo.montoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-slate-400 font-mono">{proyectoActivo.moneda}</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Retención ({proyectoActivo.fondoGarantiaPorcentaje}%): -${totalesEnVivo.retencionMonto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* Monto Total Neto a Cobrar */}
        <div className="bg-gradient-to-br from-amber-500/20 via-slate-900 to-slate-900 border-2 border-amber-500/40 rounded-xl p-4 relative overflow-hidden shadow-lg shadow-amber-500/5">
          <div className="flex items-center justify-between text-amber-300 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">
              Monto Total a Cobrar (Neto)
            </span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl lg:text-3xl font-black text-amber-400 font-mono tracking-tight">
              ${totalesEnVivo.montoNeto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-amber-200 font-mono font-bold">{proyectoActivo.moneda}</span>
          </div>
          <p className="text-[11px] text-amber-200/80 mt-1 font-medium">
            Listo para corte semanal #{numeroProximoCorte}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Piece Selection Table & Action Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300">
              <Calculator className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Piezas Liberadas de la Semana
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {piezasLiberadas.length} disponibles
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Selecciona las piezas con liberación de calidad aprobada para incluir en este corte.
              </p>
            </div>
          </div>

          {/* Controls & Quick Select */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Buscar por marca, perfil o descripción..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 w-full sm:w-60"
            />

            {piezasLiberadas.length > 0 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={seleccionarTodas}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors border border-slate-700"
                >
                  Todas
                </button>
                <button
                  type="button"
                  onClick={deseleccionarTodas}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors border border-slate-700"
                >
                  Ninguna
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Pieces Table */}
        {piezasLiberadas.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mb-3">
              <FileCheck className="w-6 h-6" />
            </div>
            <h4 className="text-base font-semibold text-slate-200">
              No hay piezas liberadas pendientes de estimación
            </h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 mb-4">
              Todas las piezas de este proyecto ya están en estatus{' '}
              <span className="font-mono text-amber-400">ESTIMADO_EN_CORTE</span> o están en proceso de taller.
              Puedes liberar piezas en el módulo de Control de Piezas para generar un nuevo corte.
            </p>
            {onIrAPiezas && (
              <button
                onClick={onIrAPiezas}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-semibold text-amber-400 transition-colors"
              >
                <span>Ir al Control de Piezas para Liberar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th scope="col" className="px-4 py-3 w-10">
                    <span className="sr-only">Seleccionar</span>
                  </th>
                  <th scope="col" className="px-4 py-3">Marca / Código</th>
                  <th scope="col" className="px-4 py-3">Descripción y Perfil</th>
                  <th scope="col" className="px-4 py-3 text-right">Peso (Ton)</th>
                  <th scope="col" className="px-4 py-3 text-right">Área (m²)</th>
                  <th scope="col" className="px-4 py-3">Acero</th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Subtotal Estimado ({proyectoActivo.moneda})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {piezasLiberadasFiltradas.map((pieza) => {
                  const isSelected = piezasSeleccionadas.includes(pieza.id);
                  const subtotalPieza =
                    proyectoActivo.tipoCobro === 'toneladas'
                      ? pieza.peso_toneladas * proyectoActivo.precioTon
                      : pieza.area_m2 * proyectoActivo.precioM2;

                  return (
                    <tr
                      key={pieza.id}
                      onClick={() => togglePieza(pieza.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-amber-500/10 hover:bg-amber-500/15'
                          : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePieza(pieza.id);
                          }}
                          className="text-slate-400 hover:text-white"
                          aria-label={`Seleccionar pieza ${pieza.marca}`}
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-amber-400" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-600" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-bold text-white tracking-wide">
                        <div className="flex items-center gap-1.5">
                          <span className="text-amber-400">{pieza.marca}</span>
                          <span className="text-[10px] font-sans px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                            LIBERADA
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-sans">
                        <div className="text-slate-200 font-medium">{pieza.descripcion}</div>
                        <div className="text-slate-500 text-[11px] font-mono">
                          {pieza.perfil} • L = {pieza.longitud_m}m
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-200">
                        {pieza.peso_toneladas.toFixed(3)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-300">
                        {pieza.area_m2.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-sans text-slate-400 text-[11px]">
                        {pieza.calidadAcero}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-amber-400">
                        ${subtotalPieza.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Execution Footer */}
        {piezasLiberadas.length > 0 && (
          <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1 max-w-xl">
              <label
                htmlFor="observaciones-corte"
                className="block text-xs font-semibold text-slate-300 mb-1"
              >
                Notas / Observaciones del Corte Semanal:
              </label>
              <input
                id="observaciones-corte"
                type="text"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Ej. Corte correspondiente a montaje de columnas eje A y trabes principales..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <div className="text-[11px] text-slate-400 uppercase font-semibold">
                  Monto a Cobrar ({piezasSeleccionadas.length} pzas)
                </div>
                <div className="text-lg font-black text-amber-400 font-mono">
                  ${totalesEnVivo.montoNeto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                  <span className="text-xs text-slate-400">{proyectoActivo.moneda}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleEjecutarCorte}
                disabled={ejecutando || piezasSeleccionadas.length === 0}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-lg ${
                  ejecutando || piezasSeleccionadas.length === 0
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/25 cursor-pointer active:scale-95'
                }`}
              >
                <Calculator className="w-4 h-4" />
                <span>
                  {ejecutando
                    ? 'Procesando Corte...'
                    : `Generar Estimación Semanal (#${numeroProximoCorte})`}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Logic Transparency Card: Explaining the 4-step workflow implemented */}
      <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 text-xs text-slate-400">
        <div className="flex items-center gap-2 text-slate-300 font-bold mb-2">
          <Info className="w-4 h-4 text-amber-400" />
          <span>Lógica del Motor de Estimaciones Vertex.RT (4 Pasos Automatizados)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11px] leading-relaxed">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span className="font-mono text-amber-400 font-bold block mb-1">
              1. Tarifas de Proyecto
            </span>
            Lee el tipo de cobro configurado (<code>toneladas</code> a ${proyectoActivo.precioTon} o <code>m2</code> a ${proyectoActivo.precioM2}).
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span className="font-mono text-amber-400 font-bold block mb-1">
              2. Subtotales por Pieza
            </span>
            Multiplica cada pieza liberada por su tarifa y suma acumulados de toneladas y metros cuadrados.
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span className="font-mono text-amber-400 font-bold block mb-1">
              3. Bloqueo de Pieza
            </span>
            Actualiza el estatus a <code className="text-amber-300">ESTIMADO_EN_CORTE</code> previniendo doble cobro en semanas subsecuentes.
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
            <span className="font-mono text-amber-400 font-bold block mb-1">
              4. Paquete de Estimación
            </span>
            Registra el corte semanal formal con folio y estatus <code className="text-cyan-300">PENDIENTE_DE_APROBACION</code>.
          </div>
        </div>
      </div>

      {/* Success Modal with Execution Logs */}
      {modalResultado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  ¡Estimación Semanal Generada con Éxito!
                </h3>
                <p className="text-xs text-slate-400">
                  Folio: <span className="font-mono text-amber-400 font-bold">{modalResultado.nuevaEstimacion.folio}</span> • ID:{' '}
                  <span className="font-mono text-slate-300">{modalResultado.estimacionId}</span>
                </p>
              </div>
            </div>

            {/* Metrics summary */}
            <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/70 border border-slate-800 rounded-xl mb-4 font-mono text-center">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Piezas Amparadas</span>
                <span className="text-base font-bold text-white">
                  {modalResultado.piezasActualizadas.length}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Toneladas</span>
                <span className="text-base font-bold text-amber-400">
                  {modalResultado.totalToneladas.toFixed(3)} Ton
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Monto Total</span>
                <span className="text-base font-bold text-emerald-400">
                  ${modalResultado.montoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                  <span className="text-[10px]">{proyectoActivo.moneda}</span>
                </span>
              </div>
            </div>

            {/* Execution Trace Terminal */}
            <div className="mb-4">
              <div className="text-[11px] font-semibold text-slate-400 mb-1 uppercase tracking-wider flex items-center justify-between">
                <span>Traza de Ejecución del Motor:</span>
                <span className="text-[10px] font-mono text-emerald-400">Status: OK</span>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] font-mono max-h-40 overflow-y-auto space-y-1 text-slate-300">
                {modalResultado.logs.map((log, i) => (
                  <div
                    key={i}
                    className={`${
                      log.tipo === 'success'
                        ? 'text-emerald-400'
                        : log.tipo === 'error'
                        ? 'text-rose-400'
                        : log.tipo === 'warn'
                        ? 'text-amber-400'
                        : 'text-slate-400'
                    }`}
                  >
                    <span className="text-slate-600">[{log.timestamp}]</span> {log.mensaje}
                  </div>
                ))}
              </div>
            </div>

            {/* Protection Note */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300/90 mb-5 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Las {modalResultado.piezasActualizadas.length} piezas pasaron a estatus{' '}
                <strong>ESTIMADO_EN_CORTE</strong>. Quedan bloqueadas automáticamente contra doble
                cobro en semanas posteriores.
              </span>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalResultado(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Cerrar
              </button>
              {onVerEstimacion && (
                <button
                  type="button"
                  onClick={() => {
                    const id = modalResultado.estimacionId;
                    setModalResultado(null);
                    onVerEstimacion(id);
                  }}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-md shadow-amber-500/20"
                >
                  <span>Ver Carátula de Estimación</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
