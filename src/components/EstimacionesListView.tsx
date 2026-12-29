import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  ArrowRight,
  Filter,
  DollarSign,
  Scale,
  Building2,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';
import { EstimacionSemanal, EstatusPago } from '../types';
import { CaratulaEstimacionModal } from './CaratulaEstimacionModal';

interface EstimacionesListViewProps {
  onNuevoCorteClick: () => void;
  estimacionSeleccionadaId?: string | null;
}

export const EstimacionesListView: React.FC<EstimacionesListViewProps> = ({
  onNuevoCorteClick,
  estimacionSeleccionadaId,
}) => {
  const { estimaciones, proyectoActivo } = useEstimation();

  const [filtroEstatus, setFiltroEstatus] = useState<string>('TODOS');
  const [modalEstimacion, setModalEstimacion] = useState<EstimacionSemanal | null>(
    () => {
      if (estimacionSeleccionadaId) {
        return (
          estimaciones.find((e) => e.id === estimacionSeleccionadaId) || null
        );
      }
      return null;
    }
  );

  // Sincronizar si viene estimacionSeleccionadaId
  React.useEffect(() => {
    if (estimacionSeleccionadaId) {
      const found = estimaciones.find((e) => e.id === estimacionSeleccionadaId);
      if (found) {
        setModalEstimacion(found);
      }
    }
  }, [estimacionSeleccionadaId, estimaciones]);

  // Estimaciones del proyecto activo
  const estimacionesProyecto = useMemo(() => {
    return estimaciones.filter((e) => e.proyectoId === proyectoActivo?.id);
  }, [estimaciones, proyectoActivo?.id]);

  const estimacionesFiltradas = useMemo(() => {
    if (filtroEstatus === 'TODOS') return estimacionesProyecto;
    return estimacionesProyecto.filter((e) => e.estatusPago === filtroEstatus);
  }, [estimacionesProyecto, filtroEstatus]);

  const totalesProyecto = useMemo(() => {
    return estimacionesProyecto.reduce(
      (acc, e) => {
        acc.montoTotal += e.montoTotal;
        acc.montoNeto += e.montoNeto;
        acc.toneladas += e.acumuladoToneladas;
        acc.m2 += e.acumuladoM2;
        return acc;
      },
      { montoTotal: 0, montoNeto: 0, toneladas: 0, m2: 0 }
    );
  }, [estimacionesProyecto]);

  const badgeEstatus = (estatus: EstatusPago) => {
    switch (estatus) {
      case 'PENDIENTE_DE_APROBACION':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Clock className="w-3 h-3" />
            Pendiente de Aprobación
          </span>
        );
      case 'APROBADA':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
            <CheckCircle2 className="w-3 h-3" />
            Aprobada para Factura
          </span>
        );
      case 'FACTURADA':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30">
            Facturada
          </span>
        );
      case 'PAGADA':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" />
            Pagada
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300">
            {estatus}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Summary Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-amber-500" />
            Estimaciones Semanales de Obra
          </h2>
          <p className="text-xs text-slate-400">
            Historial de cortes semanales generados, carátulas formales y seguimiento de pagos para{' '}
            <strong className="text-slate-200">{proyectoActivo?.nombre}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={onNuevoCorteClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer self-start sm:self-auto"
        >
          <span>Nuevo Corte Semanal</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
            Total Estimado Acumulado
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            ${totalesProyecto.montoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
            <span className="text-xs text-slate-400 font-sans font-normal">
              {proyectoActivo?.moneda}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {estimacionesProyecto.length} cortes semanales registrados
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
            Toneladas Acumuladas
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {totalesProyecto.toneladas.toFixed(3)}{' '}
            <span className="text-xs text-slate-400 font-sans font-normal">Ton</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Total cubicado y cobrado en este proyecto
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
            Fondo de Garantía Retenido
          </div>
          <div className="text-2xl font-black text-cyan-400 font-mono">
            $
            {(totalesProyecto.montoTotal - totalesProyecto.montoNeto).toLocaleString('es-MX', {
              minimumFractionDigits: 2,
            })}{' '}
            <span className="text-xs text-slate-400 font-sans font-normal">
              {proyectoActivo?.moneda}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Retención promedio {proyectoActivo?.fondoGarantiaPorcentaje}%
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-slate-900/80 border border-slate-800 rounded-xl">
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          <span className="text-slate-400 px-2 font-medium flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Estado:
          </span>
          {['TODOS', 'PENDIENTE_DE_APROBACION', 'APROBADA', 'PAGADA'].map((estado) => (
            <button
              key={estado}
              onClick={() => setFiltroEstatus(estado)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filtroEstatus === estado
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {estado === 'TODOS'
                ? 'Todos'
                : estado === 'PENDIENTE_DE_APROBACION'
                ? 'Pendientes'
                : estado === 'APROBADA'
                ? 'Aprobadas'
                : 'Pagadas'}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400 font-mono px-2">
          {estimacionesFiltradas.length} de {estimacionesProyecto.length} cortes
        </div>
      </div>

      {/* Estimations Cards List */}
      {estimacionesFiltradas.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/50 border border-slate-800 rounded-2xl">
          <FileSpreadsheet className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-200">
            No hay estimaciones con el filtro seleccionado
          </h3>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Genera un corte semanal desde el Motor de Estimación para comenzar a documentar el cobro.
          </p>
          <button
            onClick={onNuevoCorteClick}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
          >
            Ir al Motor de Corte
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {estimacionesFiltradas.map((estimacion) => (
            <div
              key={estimacion.id}
              onClick={() => setModalEstimacion(estimacion)}
              className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 transition-all shadow-sm hover:shadow-lg hover:shadow-amber-500/5 cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="text-[11px] font-mono text-slate-400 block font-semibold">
                      {estimacion.periodoSemana}
                    </span>
                    <h3 className="text-lg font-black text-white group-hover:text-amber-400 transition-colors font-mono tracking-tight">
                      {estimacion.folio}
                    </h3>
                  </div>
                  <div>{badgeEstatus(estimacion.estatusPago)}</div>
                </div>

                <p className="text-xs text-slate-300 font-medium line-clamp-1 mb-3">
                  {estimacion.observaciones || 'Corte semanal amparado por motor Vertex.RT'}
                </p>

                {/* Metrics Pill Grid */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs font-mono mb-4">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Piezas</span>
                    <span className="font-bold text-white">
                      {estimacion.piezasIncluidas.length} pzas
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Toneladas</span>
                    <span className="font-bold text-slate-200">
                      {estimacion.acumuladoToneladas.toFixed(3)} T
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Área</span>
                    <span className="font-bold text-slate-300">
                      {estimacion.acumuladoM2.toFixed(1)} m²
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block font-semibold">
                    Total a Cobrar
                  </span>
                  <span className="text-base font-extrabold text-amber-400 font-mono">
                    ${estimacion.montoNeto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                    <span className="text-xs text-slate-400 font-sans font-normal">
                      {estimacion.moneda}
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 group-hover:text-amber-400 font-semibold transition-colors">
                  <Eye className="w-4 h-4" />
                  <span>Ver Carátula</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Carátula */}
      {modalEstimacion && (
        <CaratulaEstimacionModal
          estimacion={modalEstimacion}
          onClose={() => setModalEstimacion(null)}
        />
      )}
    </div>
  );
};
