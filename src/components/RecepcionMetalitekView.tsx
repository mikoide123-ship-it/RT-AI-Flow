import React, { useState, useMemo } from 'react';
import {
  Truck,
  ShieldAlert,
  ShieldCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  Plus,
  FileCheck,
  X,
  Play,
  RotateCcw,
  CloudSun,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';
import { calcularDiasRetraso, registrarLoteMetalitek } from '../engine/metalitekEngine';
import { DatosLoteMetalitek, LoteMetalitekRecepcionado } from '../types';

export const RecepcionMetalitekView: React.FC = () => {
  const {
    proyectoActivo,
    piezas,
    lotesMetalitek,
    lecturasClima,
    registrarRecepcionMetalitek,
    desbloquearLoteNDT,
    avanzarProcesoPinturaLote,
  } = useEstimation();

  const ultimaLecturaClima = lecturasClima && lecturasClima.length > 0 ? lecturasClima[0] : null;

  const [modalNuevoLote, setModalNuevoLote] = useState(false);
  const [modalDesbloquearId, setModalDesbloquearId] = useState<string | null>(null);
  const [reporteUTInput, setReporteUTInput] = useState('');

  // Form states for new lot
  const [idLote, setIdLote] = useState('');
  const [fechaProg, setFechaProg] = useState(new Date().toISOString().split('T')[0]);
  const [fechaReal, setFechaReal] = useState(new Date().toISOString().split('T')[0]);
  const [liberadoNDT, setLiberadoNDT] = useState(true);
  const [reporteUT, setReporteUT] = useState('UT-MTK-2026-');
  const [inspectorMetalitek, setInspectorMetalitek] = useState('Ing. Calidad Planta Metalitek');
  const [observaciones, setObservaciones] = useState('');
  const [piezasSeleccionadas, setPiezasSeleccionadas] = useState<string[]>([]);

  // Lotes filtrados por proyecto activo
  const lotesProyecto = useMemo(() => {
    return lotesMetalitek.filter((l) => l.proyectoId === proyectoActivo?.id);
  }, [lotesMetalitek, proyectoActivo?.id]);

  // Piezas disponibles para asignar a un lote
  const piezasDisponibles = useMemo(() => {
    return piezas.filter((p) => p.proyectoId === proyectoActivo?.id);
  }, [piezas, proyectoActivo?.id]);

  // Métricas de recepción
  const metricas = useMemo(() => {
    let bloqueados = 0;
    let conRetraso = 0;
    let aTiempo = 0;
    let totalDiasRetraso = 0;

    for (const l of lotesProyecto) {
      if (l.estatusRecepcion === 'BLOQUEADO' || !l.liberadoNDT) {
        bloqueados++;
      } else if (l.diasRetrasoPlanta > 0) {
        conRetraso++;
        totalDiasRetraso += l.diasRetrasoPlanta;
      } else {
        aTiempo++;
      }
    }

    return {
      total: lotesProyecto.length,
      bloqueados,
      conRetraso,
      aTiempo,
      totalDiasRetraso,
    };
  }, [lotesProyecto]);

  // Cálculo en vivo del veredicto del modal
  const veredictoEnVivo = useMemo(() => {
    if (!fechaProg || !fechaReal) return null;
    return registrarLoteMetalitek({
      idLote: idLote || 'LOTE-PREVIO',
      fechaProgramadaEntrega: fechaProg,
      fechaRealLlegada: fechaReal,
      piezas: piezasSeleccionadas,
      liberadoNDT,
    });
  }, [fechaProg, fechaReal, piezasSeleccionadas, liberadoNDT, idLote]);

  const handleAbrirModal = () => {
    const consecutivo = lotesProyecto.length + 101;
    setIdLote(`LOTE-MTK-${consecutivo}`);
    setFechaProg(new Date().toISOString().split('T')[0]);
    setFechaReal(new Date().toISOString().split('T')[0]);
    setLiberadoNDT(true);
    setReporteUT(`UT-MTK-2026-${String(consecutivo).padStart(3, '0')}`);
    setPiezasSeleccionadas(
      piezasDisponibles
        .filter((p) => p.estatus !== 'ESTIMADO_EN_CORTE')
        .slice(0, 2)
        .map((p) => p.id)
    );
    setModalNuevoLote(true);
  };

  const handleSubmitNuevoLote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proyectoActivo) return;

    const datosLote: DatosLoteMetalitek = {
      idLote: idLote.trim() || `LOTE-MTK-${Date.now().toString(36).toUpperCase()}`,
      proyectoId: proyectoActivo.id,
      fechaProgramadaEntrega: fechaProg,
      fechaRealLlegada: fechaReal,
      piezas: piezasSeleccionadas,
      liberadoNDT,
      reporteUTNumero: liberadoNDT ? reporteUT.trim() : undefined,
      inspectorMetalitek: inspectorMetalitek.trim(),
      observaciones: observaciones.trim(),
    };

    registrarRecepcionMetalitek(datosLote);
    setModalNuevoLote(false);
  };

  const handleDesbloquear = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalDesbloquearId || !reporteUTInput.trim()) return;
    desbloquearLoteNDT(modalDesbloquearId, reporteUTInput.trim());
    setModalDesbloquearId(null);
    setReporteUTInput('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Control de Embarques Metalitek
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Patio de Pintura & Sandblast
            </span>
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Truck className="w-5 h-5 text-amber-500" />
            Recepción de Piezas: Metalitek vs Patio de Pintura
          </h2>
          <p className="text-xs text-slate-400">
            Control de calidad de soldadura (Ultrasonido NDT) y bitácora de impacto de programa por retrasos de planta.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAbrirModal}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Recepción de Lote</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Lotes */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Lotes Recibidos</span>
            <Truck className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {metricas.total}{' '}
            <span className="text-xs text-slate-500 font-sans font-normal">embarques</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Bitácora oficial de llegada de estructura
          </div>
        </div>

        {/* Lotes Bloqueados por NDT */}
        <div
          className={`p-4 rounded-xl border ${
            metricas.bloqueados > 0
              ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Bloqueados (Sin Ultrasonido)</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 font-mono">
            {metricas.bloqueados}{' '}
            <span className="text-xs font-sans font-normal">
              {metricas.bloqueados === 1 ? 'lote retenido' : 'lotes retenidos'}
            </span>
          </div>
          <div className="text-[11px] mt-1">
            {metricas.bloqueados > 0
              ? '⚠️ Prohibido iniciar sandblast sin UT'
              : 'Ningún lote retenido'}
          </div>
        </div>

        {/* Retraso acumulado */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Retrasos de Planta</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {metricas.totalDiasRetraso}{' '}
            <span className="text-xs text-slate-400 font-sans font-normal">días acumulados</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {metricas.conRetraso} lotes con afectación a programa
          </div>
        </div>

        {/* Lotes a tiempo */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>A Tiempo y Conforme</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {metricas.aTiempo}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Entrega puntual y liberación inmediata
          </div>
        </div>
      </div>

      {/* Reglas Operativas Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-8 p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-bold text-amber-400 mb-1">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Políticas de Recepción Metalitek vs Patio de Pintura</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            <strong>Regla de Calidad:</strong> Ningún elemento de acero puede ingresar a la cabina de granallado / sandblast sin el reporte de Ultrasonido (UT) emitido y firmado por Metalitek. Los lotes sin UT quedan bloqueados en cuarentena. Los días de retraso entre la fecha programada y la llegada real se asientan automáticamente en la bitácora de impacto de programa de obra.
          </p>
        </div>

        {/* Condición ambiental SSPC para pintar */}
        <div className="lg:col-span-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-bold text-white flex items-center gap-1.5">
              <CloudSun className="w-4 h-4 text-amber-400" />
              Condición Ambiental Patio
            </span>
            {ultimaLecturaClima && (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  ultimaLecturaClima.estatus === 'APROBADO_PARA_PINTAR'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}
              >
                {ultimaLecturaClima.estatus === 'APROBADO_PARA_PINTAR' ? 'SSPC VÁLIDO' : 'SUSPENDIDO'}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {ultimaLecturaClima
              ? `${ultimaLecturaClima.mensaje.slice(0, 85)}...`
              : 'Verifica temperatura de sustrato y humedad antes de aplicar pintura.'}
          </p>
        </div>
      </div>

      {/* List of Lots */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">
          Bitácora de Lotes Recepcionados ({lotesProyecto.length})
        </h3>

        {lotesProyecto.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl">
            <Truck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-bold text-slate-200">
              No hay lotes de Metalitek registrados en este proyecto
            </h4>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Registra el primer lote de piezas entregadas por la planta para validar el ultrasonido y los tiempos de llegada.
            </p>
            <button
              onClick={handleAbrirModal}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl"
            >
              Registrar Lote Ahora
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {lotesProyecto.map((lote) => {
              const estaBloqueado = lote.estatusRecepcion === 'BLOQUEADO' || !lote.liberadoNDT;
              const piezasLote = piezas.filter((p) => lote.piezas.includes(p.id));

              return (
                <div
                  key={lote.idLote}
                  className={`rounded-2xl border p-5 transition-all shadow-sm ${
                    estaBloqueado
                      ? 'bg-rose-950/20 border-rose-500/40'
                      : lote.diasRetrasoPlanta > 0
                      ? 'bg-slate-900/90 border-amber-500/30'
                      : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base font-black text-white">
                          {lote.idLote}
                        </span>

                        {estaBloqueado ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            BLOQUEADO - SIN ULTRASONIDO (UT)
                          </span>
                        ) : lote.diasRetrasoPlanta > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                            <Clock className="w-3.5 h-3.5" />
                            RECIBIDO CON RESERVA ({lote.diasRetrasoPlanta} DÍAS RETRASO)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            RECIBIDO A TIEMPO Y CONFORME
                          </span>
                        )}

                        {lote.liberadoNDT && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                            UT: {lote.reporteUTNumero || 'Aprobado'}
                          </span>
                        )}
                      </div>

                      {/* Official message text */}
                      <p
                        className={`text-xs font-semibold leading-relaxed ${
                          estaBloqueado ? 'text-rose-300' : 'text-slate-200'
                        }`}
                      >
                        {lote.mensajeRecepcion}
                      </p>

                      {lote.observaciones && (
                        <p className="text-xs text-slate-400 italic">
                          Nota: {lote.observaciones}
                        </p>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center gap-2 self-start shrink-0">
                      {estaBloqueado ? (
                        <button
                          type="button"
                          onClick={() => {
                            setModalDesbloquearId(lote.idLote);
                            setReporteUTInput('UT-MTK-2026-');
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Validar Ultrasonido y Desbloquear</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          {lote.procesoActual === 'SANDBLAST_PENDIENTE' && (
                            <button
                              type="button"
                              onClick={() =>
                                avanzarProcesoPinturaLote(lote.idLote, 'EN_PINTURA')
                              }
                              className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
                            >
                              Iniciar Sandblast y Pintura
                            </button>
                          )}

                          {lote.procesoActual === 'EN_PINTURA' && (
                            <button
                              type="button"
                              onClick={() =>
                                avanzarProcesoPinturaLote(
                                  lote.idLote,
                                  'PINTURA_TERMINADA'
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                            >
                              Finalizar Pintura y Liberar Piezas
                            </button>
                          )}

                          {lote.procesoActual === 'PINTURA_TERMINADA' && (
                            <span className="text-[11px] font-mono text-emerald-400 font-bold px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20">
                              ✓ Pintura Concluida
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dates & Pipeline details */}
                  <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">
                        Fecha Programada
                      </span>
                      <span className="text-slate-300 font-bold">
                        {lote.fechaProgramadaEntrega}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">
                        Fecha Real Llegada
                      </span>
                      <span
                        className={`font-bold ${
                          lote.diasRetrasoPlanta > 0 ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {lote.fechaRealLlegada}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">
                        Días de Retraso Planta
                      </span>
                      <span
                        className={`font-bold ${
                          lote.diasRetrasoPlanta > 0 ? 'text-amber-400' : 'text-slate-400'
                        }`}
                      >
                        {lote.diasRetrasoPlanta} días
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">
                        Fase de Patio
                      </span>
                      <span className="text-slate-200 capitalize font-sans">
                        {lote.procesoActual.replace('_', ' ').toLowerCase()}
                      </span>
                    </div>
                  </div>

                  {/* Pieces amparadas en el lote */}
                  {piezasLote.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-800/60">
                      <div className="text-[11px] font-semibold text-slate-400 mb-2">
                        Piezas Transportadas en este Lote ({piezasLote.length}):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {piezasLote.map((p) => (
                          <div
                            key={p.id}
                            className="px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-xs font-mono flex items-center gap-2"
                          >
                            <span className="text-amber-400 font-bold">{p.marca}</span>
                            <span className="text-slate-400 text-[10px]">
                              {p.peso_toneladas} Ton
                            </span>
                            <span
                              className={`text-[9px] px-1 py-0.2 rounded font-sans uppercase ${
                                p.estatus === 'LIBERADA'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : p.estatus === 'ESTIMADO_EN_CORTE'
                                  ? 'bg-amber-500/20 text-amber-400'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {p.estatus}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Registrar Nuevo Lote Metalitek */}
      {modalNuevoLote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-white">
                  Registrar Embarque Metalitek en Patio de Pintura
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalNuevoLote(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitNuevoLote} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    ID / Folio de Lote *
                  </label>
                  <input
                    type="text"
                    required
                    value={idLote}
                    onChange={(e) => setIdLote(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Inspector Planta Metalitek
                  </label>
                  <input
                    type="text"
                    value={inspectorMetalitek}
                    onChange={(e) => setInspectorMetalitek(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-950 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Fecha Programada de Entrega *
                  </label>
                  <input
                    type="date"
                    required
                    value={fechaProg}
                    onChange={(e) => setFechaProg(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Fecha Real de Llegada a Patio *
                  </label>
                  <input
                    type="date"
                    required
                    value={fechaReal}
                    onChange={(e) => setFechaReal(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-amber-500"
                  />
                </div>
              </div>

              {/* NDT Toggle Gate */}
              <div
                className={`p-3.5 rounded-xl border transition-all ${
                  liberadoNDT
                    ? 'bg-slate-950 border-slate-800'
                    : 'bg-rose-500/15 border-rose-500/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {liberadoNDT ? (
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-rose-400" />
                    )}
                    <div>
                      <span className="font-bold text-white text-xs block">
                        Liberación de Soldadura por Ultrasonido (NDT / UT)
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {liberadoNDT
                          ? 'Reporte de UT verificado y firmado por Metalitek'
                          : 'Sin liberación de UT — El lote será rechazado y bloqueado'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLiberadoNDT(!liberadoNDT)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      liberadoNDT
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                        : 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm'
                    }`}
                  >
                    {liberadoNDT ? '✓ Soldadura UT Aprobada' : '✗ Sin Ultrasonido'}
                  </button>
                </div>

                {liberadoNDT && (
                  <div className="mt-2 pt-2 border-t border-slate-800">
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Número de Reporte UT (Ultrasonido):
                    </label>
                    <input
                      type="text"
                      value={reporteUT}
                      onChange={(e) => setReporteUT(e.target.value)}
                      placeholder="Ej. UT-MTK-2026-095"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              {/* Real-time Verdict Output according to user logic */}
              {veredictoEnVivo && (
                <div
                  className={`p-3 rounded-xl border text-xs font-mono leading-relaxed ${
                    veredictoEnVivo.estatus === 'BLOQUEADO'
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                      : veredictoEnVivo.diasRetrasoPlanta && veredictoEnVivo.diasRetrasoPlanta > 0
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  }`}
                >
                  <div className="font-bold uppercase text-[10px] mb-1 flex items-center justify-between">
                    <span>Veredicto del Motor Metalitek:</span>
                    <span className="font-mono">
                      {veredictoEnVivo.estatus}
                      {veredictoEnVivo.diasRetrasoPlanta
                        ? ` (${veredictoEnVivo.diasRetrasoPlanta} días)`
                        : ''}
                    </span>
                  </div>
                  <p>{veredictoEnVivo.alerta || veredictoEnVivo.mensaje}</p>
                </div>
              )}

              {/* Pieces Selector */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Piezas Amparadas en este Embarque ({piezasSeleccionadas.length} seleccionadas):
                </label>
                <div className="max-h-36 overflow-y-auto border border-slate-800 bg-slate-950 rounded-lg p-2 space-y-1">
                  {piezasDisponibles.map((p) => {
                    const isChecked = piezasSeleccionadas.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className={`flex items-center justify-between p-1.5 rounded cursor-pointer transition-colors ${
                          isChecked ? 'bg-slate-800' : 'hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              setPiezasSeleccionadas((prev) =>
                                isChecked ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                              );
                            }}
                            className="accent-amber-500"
                          />
                          <span className="font-mono font-bold text-amber-400">{p.marca}</span>
                          <span className="text-slate-400 text-[11px] truncate max-w-xs">
                            {p.descripcion}
                          </span>
                        </div>
                        <span className="text-slate-500 text-[10px] font-mono">
                          {p.peso_toneladas} T
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Observaciones / Bitácora de Patio
                </label>
                <input
                  type="text"
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Ej. Llegada en plataforma tráiler 3 ejes, flejado completo..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-amber-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalNuevoLote(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold uppercase tracking-wider"
                >
                  Registrar Recepción
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Desbloquear NDT */}
      {modalDesbloquearId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-2 mb-3 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">
                Validar Ultrasonido y Desbloquear Lote
              </h3>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Ingresa el número oficial de reporte de Ultrasonido (UT) emitido por el inspector NDT Nivel II para autorizar el paso a sandblast y pintura.
            </p>

            <form onSubmit={handleDesbloquear} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Número de Reporte UT Oficial *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. UT-MTK-2026-098"
                  value={reporteUTInput}
                  onChange={(e) => setReporteUTInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:border-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalDesbloquearId(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Confirmar Desbloqueo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
