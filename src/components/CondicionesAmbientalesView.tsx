import React, { useState, useMemo } from 'react';
import {
  CloudSun,
  Droplets,
  Thermometer,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  History,
  Info,
  Layers,
  Sparkles,
  Calculator,
  PlusCircle,
  Trash2,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';
import { DatosClima } from '../types';
import { validarClimaParaAplicacion, calcularPuntoRocio } from '../engine/climaEngine';

export const CondicionesAmbientalesView: React.FC = () => {
  const {
    proyectoActivo,
    lecturasClima,
    registrarLecturaClima,
    eliminarLecturaClima,
  } = useEstimation();

  // Estados de entrada para el psicrómetro / estación ambiental
  const [temperaturaAmbiente, setTemperaturaAmbiente] = useState<number>(23.5);
  const [temperaturaSustrato, setTemperaturaSustrato] = useState<number>(26.0);
  const [humedadRelativa, setHumedadRelativa] = useState<number>(58);
  const [puntoRocio, setPuntoRocio] = useState<number>(14.8);
  const [areaPintura, setAreaPintura] = useState<string>('Patio Exterior - Bahía Principal');
  const [inspector, setInspector] = useState<string>('Ing. M. Fonseca (Inspector NACE / SSPC)');
  const [notificacionRegistro, setNotificacionRegistro] = useState<string | null>(null);

  // Recálculo automático del punto de rocío si el usuario lo desea
  const autoPuntoRocio = useMemo(() => {
    return calcularPuntoRocio(temperaturaAmbiente, humedadRelativa);
  }, [temperaturaAmbiente, humedadRelativa]);

  const handleSincronizarPuntoRocio = () => {
    setPuntoRocio(autoPuntoRocio);
  };

  // Datos actuales armados
  const datosClimaActual: DatosClima = useMemo(() => ({
    temperaturaAmbiente: Number(temperaturaAmbiente),
    temperaturaSustrato: Number(temperaturaSustrato),
    humedadRelativa: Number(humedadRelativa),
    puntoRocio: Number(puntoRocio),
  }), [temperaturaAmbiente, temperaturaSustrato, humedadRelativa, puntoRocio]);

  // Ejecución en vivo de la función solicitada por el usuario
  const resultadoEvaluacion = useMemo(() => {
    return validarClimaParaAplicacion(datosClimaActual);
  }, [datosClimaActual]);

  const diferenciaSustratoRocio = useMemo(() => {
    return Math.round((temperaturaSustrato - puntoRocio) * 10) / 10;
  }, [temperaturaSustrato, puntoRocio]);

  // Aplicar preajustes de prueba rápida
  const aplicarPreajuste = (tipo: 'optimo' | 'humedad' | 'rocio' | 'lluvia') => {
    if (tipo === 'optimo') {
      setTemperaturaAmbiente(24.0);
      setTemperaturaSustrato(27.0);
      setHumedadRelativa(55);
      setPuntoRocio(14.3);
    } else if (tipo === 'humedad') {
      setTemperaturaAmbiente(20.0);
      setTemperaturaSustrato(22.0);
      setHumedadRelativa(89);
      setPuntoRocio(18.1);
    } else if (tipo === 'rocio') {
      setTemperaturaAmbiente(21.0);
      setTemperaturaSustrato(17.0);
      setHumedadRelativa(76);
      setPuntoRocio(16.6); // 17 - 16.6 = 0.4°C < 3°C
    } else if (tipo === 'lluvia') {
      setTemperaturaAmbiente(17.0);
      setTemperaturaSustrato(16.5);
      setHumedadRelativa(94);
      setPuntoRocio(16.0); // 16.5 - 16.0 = 0.5°C y HR 94%
    }
  };

  const handleRegistrarEnBitacora = () => {
    const res = registrarLecturaClima(datosClimaActual, areaPintura, inspector);
    setNotificacionRegistro(
      res.estatus === 'APROBADO_PARA_PINTAR'
        ? '✅ Lectura guardada exitosamente: Aprobada para aplicación de recubrimientos.'
        : '⚠️ Lectura guardada en bitácora: Aplicación suspendida por incumplimiento de norma.'
    );
    setTimeout(() => setNotificacionRegistro(null), 4000);
  };

  const lecturasDelProyecto = useMemo(() => {
    return lecturasClima.filter(
      (l) => !proyectoActivo || l.proyectoId === proyectoActivo.id
    );
  }, [lecturasClima, proyectoActivo]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs tracking-wider uppercase mb-1">
              <CloudSun className="w-4 h-4" />
              <span>Control de Calidad · Patio de Pintura & Recubrimientos</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              Validación de Condiciones Ambientales
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Inspección psicrométrica del acero y control de rocío bajo normas internacionales SSPC-PA 1 e ISO 8502-4.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-2 bg-slate-800/90 rounded-xl border border-slate-700/80 text-xs">
              <span className="text-slate-400 block text-[11px]">Proyecto Vinculado:</span>
              <strong className="text-white font-semibold">
                {proyectoActivo ? `${proyectoActivo.codigo} - ${proyectoActivo.nombre}` : 'General'}
              </strong>
            </div>

            <div
              className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                resultadoEvaluacion.estatus === 'APROBADO_PARA_PINTAR'
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-sm shadow-emerald-500/10'
                  : 'bg-rose-500/10 border-rose-500/40 text-rose-400 shadow-sm shadow-rose-500/10'
              }`}
            >
              {resultadoEvaluacion.estatus === 'APROBADO_PARA_PINTAR' ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>APROBADO PARA PINTAR</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  <span>BLOQUEADO POR CLIMA</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Ficha normativa rápida */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-800 text-xs">
          <div className="bg-slate-800/60 p-3 rounded-xl flex items-start gap-2.5">
            <Droplets className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-300 font-semibold block">Regla 1: Humedad Relativa</span>
              <span className="text-slate-400 text-[11px]">
                Máximo <strong>85% HR</strong> exigido para evitar condensación microscópica oculta bajo película.
              </span>
            </div>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl flex items-start gap-2.5">
            <Thermometer className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-300 font-semibold block">Regla 2: Sustrato vs Punto de Rocío</span>
              <span className="text-slate-400 text-[11px]">
                Temperatura del acero debe ser al menos <strong>+3.0°C mayor</strong> que el punto de rocío (ΔT ≥ +3.0°C).
              </span>
            </div>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-300 font-semibold block">Garantía de Recubrimiento</span>
              <span className="text-slate-400 text-[11px]">
                Evita ampollamiento temprano, oxidación prematura y rechazos en auditorías de cliente.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Principal: Estación Psicrométrica en Vivo + Resultado del Motor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Columna Izquierda: Captura de Mediciones y Simulador (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-5 gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Thermometer className="w-5 h-5 text-indigo-600" />
                  Estación Psicrométrica de Medición
                </h2>
                <p className="text-xs text-slate-500">
                  Ingreso de lecturas directas del termohigrómetro y pirómetro de contacto en el acero.
                </p>
              </div>

              {/* Botón sincronizar cálculo punto de rocío */}
              <button
                type="button"
                onClick={handleSincronizarPuntoRocio}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
                title="Calcular punto de rocío con fórmula Magnus-Tetens"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Auto-calcular Rocío ({autoPuntoRocio}°C)</span>
              </button>
            </div>

            {/* Selector de Presets / Escenarios Típicos */}
            <div className="mb-6 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-xs font-semibold text-slate-700 block mb-2">
                Simular escenarios comunes de patio de pintura:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => aplicarPreajuste('optimo')}
                  className="px-2.5 py-1.5 text-left rounded-lg bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-slate-700 text-xs font-medium transition"
                >
                  <span className="font-bold text-emerald-700 block">☀️ Óptimo</span>
                  <span className="text-[10px] text-slate-500 block">24°C / 55% HR</span>
                </button>

                <button
                  type="button"
                  onClick={() => aplicarPreajuste('humedad')}
                  className="px-2.5 py-1.5 text-left rounded-lg bg-white border border-slate-200 hover:border-rose-500 hover:bg-rose-50/40 text-slate-700 text-xs font-medium transition"
                >
                  <span className="font-bold text-rose-700 block">🌧️ Humedad Alta</span>
                  <span className="text-[10px] text-slate-500 block">89% HR (&gt; 85%)</span>
                </button>

                <button
                  type="button"
                  onClick={() => aplicarPreajuste('rocio')}
                  className="px-2.5 py-1.5 text-left rounded-lg bg-white border border-slate-200 hover:border-rose-500 hover:bg-rose-50/40 text-slate-700 text-xs font-medium transition"
                >
                  <span className="font-bold text-rose-700 block">❄️ Rocío Crítico</span>
                  <span className="text-[10px] text-slate-500 block">ΔT = 0.4°C (&lt; 3°C)</span>
                </button>

                <button
                  type="button"
                  onClick={() => aplicarPreajuste('lluvia')}
                  className="px-2.5 py-1.5 text-left rounded-lg bg-white border border-slate-200 hover:border-rose-500 hover:bg-rose-50/40 text-slate-700 text-xs font-medium transition"
                >
                  <span className="font-bold text-rose-800 block">⛈️ Fallo Doble</span>
                  <span className="text-[10px] text-slate-500 block">94% HR + Rocío</span>
                </button>
              </div>
            </div>

            {/* Controles de Entrada */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 1. Temperatura Ambiente */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4 text-amber-500" />
                    <span>Temperatura Ambiente</span>
                  </label>
                  <span className="text-xs font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {temperaturaAmbiente} °C
                  </span>
                </div>
                <input
                  type="range"
                  min={-5}
                  max={50}
                  step={0.5}
                  value={temperaturaAmbiente}
                  onChange={(e) => setTemperaturaAmbiente(parseFloat(e.target.value) || 0)}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>-5 °C</span>
                  <span>25 °C</span>
                  <span>50 °C</span>
                </div>
              </div>

              {/* 2. Temperatura del Sustrato (Acero) */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-orange-500" />
                    <span>Temperatura del Acero (Sustrato)</span>
                  </label>
                  <span className="text-xs font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {temperaturaSustrato} °C
                  </span>
                </div>
                <input
                  type="range"
                  min={-5}
                  max={60}
                  step={0.5}
                  value={temperaturaSustrato}
                  onChange={(e) => setTemperaturaSustrato(parseFloat(e.target.value) || 0)}
                  className="w-full accent-orange-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>-5 °C</span>
                  <span>30 °C</span>
                  <span>60 °C</span>
                </div>
              </div>

              {/* 3. Humedad Relativa */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-sky-500" />
                    <span>Humedad Relativa (%)</span>
                  </label>
                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                      humedadRelativa > 85
                        ? 'bg-rose-50 text-rose-700 border-rose-300'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    }`}
                  >
                    {humedadRelativa} %
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={1}
                  value={humedadRelativa}
                  onChange={(e) => setHumedadRelativa(parseFloat(e.target.value) || 0)}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>10%</span>
                  <span className="font-semibold text-rose-600">Límite 85%</span>
                  <span>100%</span>
                </div>
              </div>

              {/* 4. Punto de Rocío Calculado */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <CloudSun className="w-4 h-4 text-indigo-500" />
                    <span>Punto de Rocío (°C)</span>
                  </label>
                  <span className="text-xs font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {puntoRocio} °C
                  </span>
                </div>
                <input
                  type="range"
                  min={-10}
                  max={40}
                  step={0.5}
                  value={puntoRocio}
                  onChange={(e) => setPuntoRocio(parseFloat(e.target.value) || 0)}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>-10 °C</span>
                  <span>Auto: {autoPuntoRocio} °C</span>
                  <span>40 °C</span>
                </div>
              </div>
            </div>

            {/* Metadatos de Inspección para Bitácora */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Área o Bahía de Pintura:
                </label>
                <input
                  type="text"
                  value={areaPintura}
                  onChange={(e) => setAreaPintura(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Inspector de Calidad / Firma:
                </label>
                <input
                  type="text"
                  value={inspector}
                  onChange={(e) => setInspector(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Botón de Guardado en Bitácora */}
            <div className="mt-5 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Se registrará en el historial de calidad del proyecto activo.
              </span>
              <button
                type="button"
                onClick={handleRegistrarEnBitacora}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow transition"
              >
                <PlusCircle className="w-4 h-4 text-amber-400" />
                <span>Guardar Lectura en Bitácora</span>
              </button>
            </div>

            {notificacionRegistro && (
              <div className="mt-3 p-3 bg-slate-100 border border-slate-300 rounded-xl text-xs font-medium text-slate-800 flex items-center gap-2">
                <Info className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{notificacionRegistro}</span>
              </div>
            )}
          </div>
        </div>

        {/* Columna Derecha: Veredicto del Motor y Gauges Diferenciales (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-5">
                <div
                  className={`p-2 rounded-xl ${
                    resultadoEvaluacion.estatus === 'APROBADO_PARA_PINTAR'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  {resultadoEvaluacion.estatus === 'APROBADO_PARA_PINTAR' ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <ShieldAlert className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-800">
                    Veredicto del Motor Vertex.RT
                  </h2>
                  <p className="text-xs text-slate-500">
                    Función: <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600">validarClimaParaAplicacion()</code>
                  </p>
                </div>
              </div>

              {/* Tarjeta de Veredicto Principal */}
              <div
                className={`rounded-2xl p-5 mb-5 border ${
                  resultadoEvaluacion.estatus === 'APROBADO_PARA_PINTAR'
                    ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200'
                    : 'bg-gradient-to-br from-rose-50 to-red-50 border-rose-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {resultadoEvaluacion.estatus === 'APROBADO_PARA_PINTAR' ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        resultadoEvaluacion.estatus === 'APROBADO_PARA_PINTAR'
                          ? 'bg-emerald-200 text-emerald-800'
                          : 'bg-rose-200 text-rose-800'
                      }`}
                    >
                      {resultadoEvaluacion.estatus}
                    </span>
                    <h3
                      className={`text-sm font-bold mt-2 ${
                        resultadoEvaluacion.estatus === 'APROBADO_PARA_PINTAR'
                          ? 'text-emerald-950'
                          : 'text-rose-950'
                      }`}
                    >
                      {resultadoEvaluacion.mensaje}
                    </h3>
                  </div>
                </div>

                {/* Lista de Alertas si está Bloqueado */}
                {resultadoEvaluacion.detalles && resultadoEvaluacion.detalles.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-rose-200/80 space-y-2">
                    <span className="text-[11px] font-bold text-rose-900 uppercase tracking-wider block">
                      Motivos de Bloqueo por Norma:
                    </span>
                    {resultadoEvaluacion.detalles.map((alerta, idx) => (
                      <div
                        key={idx}
                        className="bg-white/80 border border-rose-200 rounded-lg p-2.5 text-xs text-rose-900 font-medium leading-relaxed"
                      >
                        {alerta}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Indicadores Clave de las 2 Reglas */}
              <div className="space-y-3 mb-4">
                {/* Indicador Regla 1: Humedad */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-700">1. Humedad Relativa</span>
                    <span
                      className={`font-mono font-bold ${
                        humedadRelativa <= 85 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {humedadRelativa}% (Máx 85%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        humedadRelativa <= 85 ? 'bg-emerald-500' : 'bg-rose-600'
                      }`}
                      style={{ width: `${Math.min(100, (humedadRelativa / 100) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>0%</span>
                    <span className="text-emerald-700 font-medium">Permitido &le; 85%</span>
                    <span className="text-rose-700 font-medium">&gt; 85% Bloqueo</span>
                  </div>
                </div>

                {/* Indicador Regla 2: Diferencia Sustrato vs Punto de Rocío */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-700">2. Delta de Rocío (ΔT Acero - Rocío)</span>
                    <span
                      className={`font-mono font-bold ${
                        diferenciaSustratoRocio >= 3 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {diferenciaSustratoRocio >= 0 ? `+${diferenciaSustratoRocio}` : diferenciaSustratoRocio} °C (Mín +3.0°C)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        diferenciaSustratoRocio >= 3 ? 'bg-emerald-500' : 'bg-rose-600'
                      }`}
                      style={{ width: `${Math.max(5, Math.min(100, (diferenciaSustratoRocio / 15) * 100))}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span className="text-rose-700 font-medium">&lt; 3.0°C Condensación</span>
                    <span className="text-emerald-700 font-medium">Seguro &ge; +3.0°C</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Aviso Técnico NACE / SSPC */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-500 flex items-start gap-2">
              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span>
                <strong>Norma de pintura:</strong> Si la diferencia acero-rocío es menor a 3°C, el aire en contacto con el metal se enfría y deposita una película de agua invisible que causa desprendimiento del primario.
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Historial de Bitácora Meteorológica de Calidad */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-4 gap-2">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-slate-700" />
            <h3 className="text-base font-bold text-slate-800">
              Bitácora de Monitoreo Ambiental en Obra
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              {lecturasDelProyecto.length} registros
            </span>
          </div>
          <span className="text-xs text-slate-500">
            Registros validados con sello de tiempo para el dossier de calidad
          </span>
        </div>

        {lecturasDelProyecto.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No hay lecturas registradas en la bitácora aún. Realiza una medición arriba y presiona &quot;Guardar Lectura en Bitácora&quot;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Fecha y Hora</th>
                  <th className="py-3 px-3">Área de Aplicación</th>
                  <th className="py-3 px-3">T. Amb</th>
                  <th className="py-3 px-3">T. Acero</th>
                  <th className="py-3 px-3">HR %</th>
                  <th className="py-3 px-3">P. Rocío</th>
                  <th className="py-3 px-3">ΔT (Acero-Rocío)</th>
                  <th className="py-3 px-3">Veredicto SSPC</th>
                  <th className="py-3 px-3">Inspector</th>
                  <th className="py-3 px-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lecturasDelProyecto.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-3 font-mono text-slate-700">
                      {new Date(l.fechaHora).toLocaleString('es-MX', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900">
                      {l.areaPintura}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700">
                      {l.temperaturaAmbiente}°C
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-slate-900">
                      {l.temperaturaSustrato}°C
                    </td>
                    <td className="py-3 px-3 font-mono">
                      <span className={l.humedadRelativa > 85 ? 'text-rose-600 font-bold' : 'text-slate-700'}>
                        {l.humedadRelativa}%
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700">
                      {l.puntoRocio}°C
                    </td>
                    <td className="py-3 px-3 font-mono">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          l.diferenciaSustratoRocio >= 3
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {l.diferenciaSustratoRocio >= 0 ? `+${l.diferenciaSustratoRocio}` : l.diferenciaSustratoRocio}°C
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          l.estatus === 'APROBADO_PARA_PINTAR'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {l.estatus === 'APROBADO_PARA_PINTAR' ? '✓ APROBADO' : '✕ BLOQUEADO'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      {l.inspector}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => eliminarLecturaClima(l.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition"
                        title="Eliminar lectura"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
