import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Save,
  CheckCircle2,
  Building2,
  Scale,
  Layers,
  Percent,
  Plus,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';
import { Proyecto, TipoCobro } from '../types';

export const TarifasProyectoView: React.FC = () => {
  const { proyectoActivo, guardarProyecto, proyectos, setProyectoActivoId } =
    useEstimation();

  const [formData, setFormData] = useState<Proyecto | null>(null);
  const [mensajeGuardado, setMensajeGuardado] = useState(false);
  const [modalNuevoProyecto, setModalNuevoProyecto] = useState(false);

  // New project state
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoCodigo, setNuevoCodigo] = useState('');
  const [nuevoCliente, setNuevoCliente] = useState('');
  const [nuevoTipoCobro, setNuevoTipoCobro] = useState<TipoCobro>('toneladas');
  const [nuevoPrecioTon, setNuevoPrecioTon] = useState('1300');
  const [nuevoPrecioM2, setNuevoPrecioM2] = useState('90');
  const [nuevaMoneda, setNuevaMoneda] = useState<'USD' | 'MXN'>('USD');

  useEffect(() => {
    if (proyectoActivo) {
      setFormData({ ...proyectoActivo });
    }
  }, [proyectoActivo]);

  if (!formData || !proyectoActivo) {
    return (
      <div className="p-8 text-center text-slate-400">
        Cargando configuración de proyecto...
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    guardarProyecto(formData);
    setMensajeGuardado(true);
    setTimeout(() => setMensajeGuardado(false), 3000);
  };

  const handleCrearProyecto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoNombre.trim() || !nuevoCodigo.trim()) return;

    const id = `PRJ-${Date.now().toString(36).toUpperCase()}`;
    const nuevo: Proyecto = {
      id,
      nombre: nuevoNombre.trim(),
      codigo: nuevoCodigo.trim().toUpperCase(),
      cliente: nuevoCliente.trim() || 'Cliente General',
      ubicacion: 'Nacional',
      estatus: 'ACTIVO',
      tipoCobro: nuevoTipoCobro,
      precioTon: parseFloat(nuevoPrecioTon) || 1200,
      precioM2: parseFloat(nuevoPrecioM2) || 85,
      moneda: nuevaMoneda,
      fondoGarantiaPorcentaje: 5,
      amortizacionAnticipoPorcentaje: 0,
      fechaInicio: new Date().toISOString().split('T')[0],
      fechaEntrega: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      volumenTotal: 100,
      responsableObra: 'Ingeniero Residente',
    };

    guardarProyecto(nuevo);
    setProyectoActivoId(id);
    setModalNuevoProyecto(false);
    setNuevoNombre('');
    setNuevoCodigo('');
    setNuevoCliente('');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-500" />
            Tarifas y Parámetros del Proyecto
          </h2>
          <p className="text-xs text-slate-400">
            Define la base de cobro por tonelada o m² que consume el Motor de Estimaciones en el Paso 1.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalNuevoProyecto(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Crear Nuevo Proyecto</span>
        </button>
      </div>

      {mensajeGuardado && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            Tarifas y parámetros actualizados con éxito. Los próximos cálculos utilizarán estos valores.
          </span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Billing Scheme Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 font-mono">
            1. Esquema de Cobro de Contrato
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Option Toneladas */}
            <label
              className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                formData.tipoCobro === 'toneladas'
                  ? 'bg-amber-500/15 border-amber-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs uppercase tracking-wide">
                  Por Tonelada
                </span>
                <input
                  type="radio"
                  name="tipoCobro"
                  value="toneladas"
                  checked={formData.tipoCobro === 'toneladas'}
                  onChange={() => setFormData({ ...formData, tipoCobro: 'toneladas' })}
                  className="accent-amber-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Multiplica el <code>peso_toneladas</code> por el <code>precioTon</code>. Típico para estructura pesada.
              </p>
            </label>

            {/* Option M2 */}
            <label
              className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                formData.tipoCobro === 'm2'
                  ? 'bg-cyan-500/15 border-cyan-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs uppercase tracking-wide">
                  Por Metros Cuadrados (m²)
                </span>
                <input
                  type="radio"
                  name="tipoCobro"
                  value="m2"
                  checked={formData.tipoCobro === 'm2'}
                  onChange={() => setFormData({ ...formData, tipoCobro: 'm2' })}
                  className="accent-cyan-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Multiplica el <code>area_m2</code> por el <code>precioM2</code>. Típico para pintura intumescente o cubierta.
              </p>
            </label>

            {/* Option Mixto */}
            <label
              className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                formData.tipoCobro === 'mixto'
                  ? 'bg-purple-500/15 border-purple-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs uppercase tracking-wide">
                  Mixto
                </span>
                <input
                  type="radio"
                  name="tipoCobro"
                  value="mixto"
                  checked={formData.tipoCobro === 'mixto'}
                  onChange={() => setFormData({ ...formData, tipoCobro: 'mixto' })}
                  className="accent-purple-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Aplica la regla mixta del motor (evalúa piezas por m² según especificación del contrato).
              </p>
            </label>
          </div>

          {/* Rates Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Precio por Tonelada (precioTon)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500 font-mono">$</span>
                <input
                  type="number"
                  step="1"
                  min="0"
                  required
                  value={formData.precioTon}
                  onChange={(e) =>
                    setFormData({ ...formData, precioTon: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-amber-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Precio por Metro Cuadrado (precioM2)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-500 font-mono">$</span>
                <input
                  type="number"
                  step="1"
                  min="0"
                  required
                  value={formData.precioM2}
                  onChange={(e) =>
                    setFormData({ ...formData, precioM2: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-2 text-cyan-400 font-mono font-bold focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Moneda de Contrato
              </label>
              <select
                value={formData.moneda}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    moneda: e.target.value as 'USD' | 'MXN',
                  })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="USD">USD - Dólares Americanos</option>
                <option value="MXN">MXN - Pesos Mexicanos</option>
              </select>
            </div>
          </div>
        </div>

        {/* Contract & Retentions Info */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">
            2. Datos Generales de la Obra y Retenciones
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Nombre de la Obra / Proyecto
              </label>
              <input
                type="text"
                required
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Código de Obra
              </label>
              <input
                type="text"
                required
                value={formData.codigo}
                onChange={(e) =>
                  setFormData({ ...formData, codigo: e.target.value.toUpperCase() })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Cliente / Contratante Principal
              </label>
              <input
                type="text"
                value={formData.cliente}
                onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Ubicación de la Obra
              </label>
              <input
                type="text"
                value={formData.ubicacion}
                onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Fondo de Garantía Retenido (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="30"
                value={formData.fondoGarantiaPorcentaje}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fondoGarantiaPorcentaje: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Responsable de Obra / Supervisión
              </label>
              <input
                type="text"
                value={formData.responsableObra}
                onChange={(e) =>
                  setFormData({ ...formData, responsableObra: e.target.value })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold uppercase tracking-wider transition-colors shadow-md shadow-amber-500/20 active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Configuración de Tarifas</span>
            </button>
          </div>
        </div>
      </form>

      {/* Modal Nuevo Proyecto */}
      {modalNuevoProyecto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-3">
              Crear Nuevo Proyecto de Estructura
            </h3>
            <form onSubmit={handleCrearProyecto} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Nombre del Proyecto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Planta Automotriz Silao"
                  value={nuevoNombre}
                  onChange={(e) => setNuevoNombre(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Código de Obra *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. PAS-01"
                    value={nuevoCodigo}
                    onChange={(e) => setNuevoCodigo(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Moneda
                  </label>
                  <select
                    value={nuevaMoneda}
                    onChange={(e) => setNuevaMoneda(e.target.value as 'USD' | 'MXN')}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="USD">USD</option>
                    <option value="MXN">MXN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Cliente
                </label>
                <input
                  type="text"
                  placeholder="Ej. Constructora del Norte"
                  value={nuevoCliente}
                  onChange={(e) => setNuevoCliente(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Precio Ton ($)
                  </label>
                  <input
                    type="number"
                    value={nuevoPrecioTon}
                    onChange={(e) => setNuevoPrecioTon(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-amber-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Precio m² ($)
                  </label>
                  <input
                    type="number"
                    value={nuevoPrecioM2}
                    onChange={(e) => setNuevoPrecioM2(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-cyan-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalNuevoProyecto(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Crear Proyecto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
