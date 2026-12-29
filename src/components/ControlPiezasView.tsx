import React, { useState, useMemo } from 'react';
import {
  Layers,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Lock,
  Filter,
  CheckSquare,
  Square,
  ShieldAlert,
  ArrowUpRight,
  Scale,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';
import { EstatusPieza, Pieza } from '../types';
import { NuevaPiezaModal } from './NuevaPiezaModal';

interface ControlPiezasViewProps {
  onIrAEstimacion?: (estimacionId: string) => void;
  onIrACorte?: () => void;
}

export const ControlPiezasView: React.FC<ControlPiezasViewProps> = ({
  onIrAEstimacion,
  onIrACorte,
}) => {
  const {
    proyectoActivo,
    piezas,
    actualizarEstatusPieza,
    liberarPiezas,
  } = useEstimation();

  const [filtroEstatus, setFiltroEstatus] = useState<string>('TODAS');
  const [busqueda, setBusqueda] = useState<string>('');
  const [modalNuevaPieza, setModalNuevaPieza] = useState<boolean>(false);
  const [piezasSeleccionadas, setPiezasSeleccionadas] = useState<string[]>([]);

  // Piezas del proyecto activo
  const piezasProyecto = useMemo(() => {
    return piezas.filter((p) => p.proyectoId === proyectoActivo?.id);
  }, [piezas, proyectoActivo?.id]);

  const piezasFiltradas = useMemo(() => {
    return piezasProyecto.filter((p) => {
      const cumpleFiltro =
        filtroEstatus === 'TODAS' || p.estatus === filtroEstatus;
      if (!cumpleFiltro) return false;

      if (!busqueda.trim()) return true;
      const term = busqueda.toLowerCase();
      return (
        p.marca.toLowerCase().includes(term) ||
        p.descripcion.toLowerCase().includes(term) ||
        p.perfil.toLowerCase().includes(term) ||
        p.calidadAcero.toLowerCase().includes(term)
      );
    });
  }, [piezasProyecto, filtroEstatus, busqueda]);

  // Contadores
  const conteos = useMemo(() => {
    const c = {
      total: piezasProyecto.length,
      liberadas: 0,
      estimadas: 0,
      enProceso: 0,
      pendientes: 0,
      toneladasTotal: 0,
      toneladasEstimadas: 0,
    };

    for (const p of piezasProyecto) {
      c.toneladasTotal += p.peso_toneladas;
      if (p.estatus === 'LIBERADA') c.liberadas++;
      if (p.estatus === 'ESTIMADO_EN_CORTE') {
        c.estimadas++;
        c.toneladasEstimadas += p.peso_toneladas;
      }
      if (p.estatus === 'EN_PROCESO') c.enProceso++;
      if (p.estatus === 'PENDIENTE') c.pendientes++;
    }

    return c;
  }, [piezasProyecto]);

  const toggleSeleccion = (id: string) => {
    setPiezasSeleccionadas((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const seleccionarTodas = () => {
    setPiezasSeleccionadas(piezasFiltradas.map((p) => p.id));
  };

  const deseleccionarTodas = () => {
    setPiezasSeleccionadas([]);
  };

  const handleLiberarSeleccionadas = () => {
    if (piezasSeleccionadas.length === 0) return;
    liberarPiezas(piezasSeleccionadas);
    setPiezasSeleccionadas([]);
  };

  const renderBadgeEstatus = (pieza: Pieza) => {
    switch (pieza.estatus) {
      case 'LIBERADA':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" />
            LIBERADA
          </span>
        );
      case 'ESTIMADO_EN_CORTE':
        return (
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Lock className="w-3 h-3" />
              ESTIMADO_EN_CORTE
            </span>
            {pieza.estimacionId && onIrAEstimacion && (
              <button
                type="button"
                onClick={() => onIrAEstimacion(pieza.estimacionId!)}
                title="Ver estimación donde fue cobrada"
                className="text-[10px] font-mono text-slate-400 hover:text-amber-400 underline"
              >
                Corte
              </button>
            )}
          </div>
        );
      case 'EN_PROCESO':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
            <Clock className="w-3 h-3" />
            EN_PROCESO
          </span>
        );
      case 'PENDIENTE':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            PENDIENTE
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-500" />
            Control de Piezas y Liberación de Calidad
          </h2>
          <p className="text-xs text-slate-400">
            Inventario estructural, pesos, áreas superficiales y estatus de cobro para{' '}
            <strong className="text-slate-200">{proyectoActivo?.nombre}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {conteos.liberadas > 0 && onIrACorte && (
            <button
              type="button"
              onClick={onIrACorte}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <span>Ir al Motor de Corte ({conteos.liberadas})</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setModalNuevaPieza(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-amber-500/20 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Pieza</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-slate-400 font-semibold uppercase">
            Total Elementos
          </div>
          <div className="text-2xl font-bold text-white font-mono mt-0.5">
            {conteos.total} <span className="text-xs text-slate-500">pzas</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            {conteos.toneladasTotal.toFixed(2)} Ton totales
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-emerald-400 font-semibold uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Liberadas para Estimar
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-0.5">
            {conteos.liberadas}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Listas para corte semanal
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-amber-400 font-semibold uppercase flex items-center gap-1">
            <Lock className="w-3 h-3" />
            Estimadas en Corte
          </div>
          <div className="text-2xl font-bold text-amber-400 font-mono mt-0.5">
            {conteos.estimadas}
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">
            {conteos.toneladasEstimadas.toFixed(2)} Ton amparadas
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-sky-400 font-semibold uppercase flex items-center gap-1">
            <Clock className="w-3 h-3" />
            En Proceso / Taller
          </div>
          <div className="text-2xl font-bold text-sky-400 font-mono mt-0.5">
            {conteos.enProceso + conteos.pendientes}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            En habilitado o armado
          </div>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Status Filters */}
        <div className="flex items-center gap-1 overflow-x-auto text-xs">
          {[
            { id: 'TODAS', label: 'Todas' },
            { id: 'LIBERADA', label: `Liberadas (${conteos.liberadas})` },
            { id: 'ESTIMADO_EN_CORTE', label: `Estimadas (${conteos.estimadas})` },
            { id: 'EN_PROCESO', label: `En Proceso (${conteos.enProceso})` },
            { id: 'PENDIENTE', label: `Pendientes (${conteos.pendientes})` },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFiltroEstatus(item.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 ${
                filtroEstatus === item.id
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Search & Batch Actions */}
        <div className="flex items-center gap-2">
          {piezasSeleccionadas.length > 0 && (
            <button
              type="button"
              onClick={handleLiberarSeleccionadas}
              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Liberar ({piezasSeleccionadas.length})</span>
            </button>
          )}

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar marca o perfil..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 w-44 sm:w-60"
            />
          </div>
        </div>
      </div>

      {/* Pieces Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th scope="col" className="px-4 py-3 w-10">
                  <span className="sr-only">Seleccionar</span>
                </th>
                <th scope="col" className="px-4 py-3">Marca / Clave</th>
                <th scope="col" className="px-4 py-3">Descripción y Perfil</th>
                <th scope="col" className="px-4 py-3 text-right">Peso (Ton)</th>
                <th scope="col" className="px-4 py-3 text-right">Área (m²)</th>
                <th scope="col" className="px-4 py-3">Acero</th>
                <th scope="col" className="px-4 py-3">Estatus de Cobro</th>
                <th scope="col" className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {piezasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No se encontraron piezas con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                piezasFiltradas.map((pieza) => {
                  const isSelected = piezasSeleccionadas.includes(pieza.id);
                  return (
                    <tr
                      key={pieza.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleSeleccion(pieza.id)}
                          className="text-slate-400 hover:text-white"
                          aria-label={`Seleccionar ${pieza.marca}`}
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-amber-400" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-600" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-bold text-white tracking-wide">
                        <span className="text-amber-400">{pieza.marca}</span>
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
                      <td className="px-4 py-3">{renderBadgeEstatus(pieza)}</td>
                      <td className="px-4 py-3 text-right">
                        {pieza.estatus !== 'LIBERADA' && (
                          <button
                            type="button"
                            onClick={() => actualizarEstatusPieza(pieza.id, 'LIBERADA')}
                            className="px-2.5 py-1 text-[11px] font-sans font-semibold rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-colors"
                          >
                            Liberar
                          </button>
                        )}
                        {pieza.estatus === 'LIBERADA' && (
                          <span className="text-[11px] font-sans text-slate-500">
                            Lista para corte
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalNuevaPieza && (
        <NuevaPiezaModal onClose={() => setModalNuevaPieza(false)} />
      )}
    </div>
  );
};
