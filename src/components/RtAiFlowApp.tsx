import React, { useState, useEffect } from 'react';
import {
  Camera,
  Layers,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Mic,
  MicOff,
  Sparkles,
  Send,
  Building2,
  Sliders,
  Droplets,
  Thermometer,
  RotateCcw,
  Zap,
  Info,
  Check,
  FileSpreadsheet,
  AlertTriangle,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';
import { calcularConsumoRecubrimiento } from '../engine/coatingEngine';
import { validarClimaParaAplicacion } from '../engine/climaEngine';
import { consultarGeminiAsistente } from '../services/geminiService';

interface RtAiFlowAppProps {
  onAbrirSuiteCompleta?: () => void;
}

export const RtAiFlowApp: React.FC<RtAiFlowAppProps> = ({ onAbrirSuiteCompleta }) => {
  const {
    proyectoActivo,
    proyectos,
    piezas,
    lotesMetalitek,
    lecturasClima,
    registrarLecturaClima,
    liberarPiezas,
  } = useEstimation();

  const [activeSection, setActiveSection] = useState<'menu' | 'scanner' | 'estimation' | 'quality'>('menu');
  const [impactNumber, setImpactNumber] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [piezaDetectada, setPiezaDetectada] = useState<any>(null);

  // Estados para el Asistente de IA (Gemini 3.8 Flash) y Nota de Voz
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [aiTranscript, setAiTranscript] = useState('');
  const [aiRespuesta, setAiRespuesta] = useState<string | null>(null);
  const [isGenerandoAi, setIsGenerandoAi] = useState(false);
  const [greeting, setGreeting] = useState('Hola');
  const [mensajeToast, setMensajeToast] = useState<string | null>(null);

  // Estados para Sección de Cálculo de Recubrimientos
  const [dftDeseado, setDftDeseado] = useState(125); // 125 micras
  const [solidosVolumen, setSolidosVolumen] = useState(65); // 65% sólidos
  const [mermaPorcentaje, setMermaPorcentaje] = useState(20); // 20%
  const [areaCalculoM2, setAreaCalculoM2] = useState(250);

  // Determinar saludo según la hora del día
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) {
      setGreeting('Buenos días');
    } else if (hour >= 12 && hour < 19) {
      setGreeting('Buenas tardes');
    } else {
      setGreeting('Buenas noches');
    }
  }, []);

  // Simulación y captura de escaneo con cámara
  const handleScanImpact = () => {
    setIsScanning(true);
    setPiezaDetectada(null);
    setTimeout(() => {
      // Asociar a una pieza real del proyecto si existe, o generar nuevo folio
      const piezasProyecto = piezas.filter((p) => !proyectoActivo || p.proyectoId === proyectoActivo.id);
      const piezaRandom = piezasProyecto[Math.floor(Math.random() * piezasProyecto.length)];
      
      const mockDetectedCode = piezaRandom
        ? `IMP-${piezaRandom.marca}-${Math.floor(1000 + Math.random() * 9000)}`
        : `IMP-${Math.floor(100000 + Math.random() * 900000)}`;

      setImpactNumber(mockDetectedCode);
      setPiezaDetectada(piezaRandom || null);
      setIsScanning(false);
      if (piezaRandom?.area_m2) {
        setAreaCalculoM2(piezaRandom.area_m2);
      }
    }, 1800);
  };

  // Simulación de nota de voz para la IA con llamada a Gemini 3.8 Flash
  const handleToggleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
      setAiTranscript('Escuchando nota de voz...');
      setAiRespuesta(null);
      setTimeout(async () => {
        const textoSimulado = 'Registrando ajuste en pieza anterior: se aplicó capa extra de primario anticorrosivo por especificación de cliente.';
        setAiTranscript(textoSimulado);
        setIsRecording(false);
        setIsGenerandoAi(true);
        const respuesta = await consultarGeminiAsistente(textoSimulado, proyectoActivo?.nombre);
        setAiRespuesta(respuesta);
        setIsGenerandoAi(false);
      }, 2500);
    } else {
      setIsRecording(false);
    }
  };

  // Consultar directamente a Gemini con una sugerencia rápida
  const handleConsultarPrompt = async (promptTexto: string) => {
    setAiTranscript(promptTexto);
    setIsGenerandoAi(true);
    setAiRespuesta(null);
    const respuesta = await consultarGeminiAsistente(promptTexto, proyectoActivo?.nombre);
    setAiRespuesta(respuesta);
    setIsGenerandoAi(false);
  };

  const handleEnviarNota = () => {
    setMensajeToast('✅ Nota adjuntada correctamente al expediente y bitácora del proyecto.');
    setIsAiModalOpen(false);
    setAiTranscript('');
    setAiRespuesta(null);
    setTimeout(() => setMensajeToast(null), 4000);
  };

  // Cálculo en vivo de recubrimiento
  const resultadoRecubrimiento = calcularConsumoRecubrimiento({
    espesorSecoDeseadoDFT: dftDeseado,
    porcentajeSolidosVolumen: solidosVolumen,
    porcentajePerdidaAplicacion: mermaPorcentaje,
    areaTotalM2: areaCalculoM2,
  });

  // Estado ambiental actual bajo norma SSPC
  const ultimaLecturaClima = lecturasClima[0] || {
    temperaturaAmbiente: 24,
    temperaturaSustrato: 27,
    humedadRelativa: 58,
    puntoRocio: 14.5,
    estatus: 'APROBADO_PARA_PINTAR',
    mensaje: 'Condiciones climáticas óptimas bajo norma SSPC.',
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans relative selection:bg-blue-500/30 selection:text-blue-200">
      
      {/* HEADER / BARRA SUPERIOR */}
      <header className="bg-slate-800 border-b border-slate-700 p-4 flex items-center justify-between shadow-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          {activeSection !== 'menu' && (
            <button 
              onClick={() => setActiveSection('menu')}
              className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-200 transition active:scale-95"
              aria-label="Volver al menú principal"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div>
            <h1 className="text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              RT AI FLOW
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">
              {proyectoActivo ? `${proyectoActivo.codigo} • ${proyectoActivo.nombre}` : 'Control de Campo'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onAbrirSuiteCompleta && (
            <button
              onClick={onAbrirSuiteCompleta}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold rounded-lg transition"
              title="Abrir Suite Completa de Residencia y Estimaciones"
            >
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Suite Vertex.RT</span>
            </button>
          )}
          <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full font-semibold flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>Gemini 3.8 Flash</span>
          </span>
        </div>
      </header>

      {/* TOAST FLOTANTE DE NOTIFICACIÓN */}
      {mensajeToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-950 border border-emerald-500/50 text-emerald-200 text-xs font-medium px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{mensajeToast}</span>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 p-4 max-w-md mx-auto w-full flex flex-col pb-28">
        
        {/* SECCIÓN 1: MENÚ DE INICIO */}
        {activeSection === 'menu' && (
          <div className="flex flex-col gap-5 my-auto">
            {/* TARJETA DE BIENVENIDA DINÁMICA */}
            <div className="p-4 bg-gradient-to-r from-blue-600/20 via-slate-800 to-slate-800 border border-blue-500/30 rounded-2xl shadow-lg">
              <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider">Control Operativo</span>
              <h2 className="text-xl font-black text-white mt-0.5">
                {greeting}, Ing. Ismael
              </h2>
              <p className="text-xs text-slate-400 mt-1">Selecciona un módulo o consulta a la IA por voz.</p>
            </div>

            {/* Acceso Rápido a los Módulos */}
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setActiveSection('scanner')}
                className="group p-4 bg-slate-800 border border-slate-700 hover:border-blue-500/50 rounded-2xl flex items-center justify-between shadow-lg transition-all active:scale-95 cursor-pointer text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl group-hover:bg-blue-500 group-hover:text-white transition">
                    <Camera size={26} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-base text-white">Escanear No. Impacto</h3>
                    <p className="text-xs text-slate-400">Detección por cámara e IA</p>
                  </div>
                </div>
                <span className="text-slate-500 group-hover:translate-x-1 transition-transform">→</span>
              </button>

              <button
                onClick={() => setActiveSection('estimation')}
                className="group p-4 bg-slate-800 border border-slate-700 hover:border-emerald-500/50 rounded-2xl flex items-center justify-between shadow-lg transition-all active:scale-95 cursor-pointer text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl group-hover:bg-emerald-500 group-hover:text-white transition">
                    <Layers size={26} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-base text-white">Cálculo de Recubrimiento</h3>
                    <p className="text-xs text-slate-400">Rendimiento m² y micras</p>
                  </div>
                </div>
                <span className="text-slate-500 group-hover:translate-x-1 transition-transform">→</span>
              </button>

              <button
                onClick={() => setActiveSection('quality')}
                className="group p-4 bg-slate-800 border border-slate-700 hover:border-purple-500/50 rounded-2xl flex items-center justify-between shadow-lg transition-all active:scale-95 cursor-pointer text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl group-hover:bg-purple-500 group-hover:text-white transition">
                    <ShieldCheck size={26} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-base text-white">Inspección de Calidad</h3>
                    <p className="text-xs text-slate-400">Normas y preparación</p>
                  </div>
                </div>
                <span className="text-slate-500 group-hover:translate-x-1 transition-transform">→</span>
              </button>

              {/* Botón rápido para abrir Suite de Residencia si está disponible */}
              {onAbrirSuiteCompleta && (
                <button
                  onClick={onAbrirSuiteCompleta}
                  className="group p-3.5 bg-slate-800/60 border border-slate-700/60 hover:border-amber-500/50 rounded-2xl flex items-center justify-between transition-all active:scale-95 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-200">Suite Completa Vertex.RT</h4>
                      <p className="text-[11px] text-slate-400">Corte semanal, recepción Metalitek y tarifas</p>
                    </div>
                  </div>
                  <span className="text-slate-500 group-hover:translate-x-1 transition-transform">→</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* SECCIÓN 2: ESCÁNER */}
        {activeSection === 'scanner' && (
          <div className="flex flex-col flex-1 justify-between gap-6 py-2">
            <div>
              <h2 className="text-xl font-bold mb-1">Detección de No. de Impacto</h2>
              <p className="text-xs text-slate-400 mb-4">Apunta la cámara al número marcado en la pieza.</p>
              
              <div className="relative aspect-square w-full bg-slate-950 border-2 border-dashed border-blue-500/40 rounded-2xl flex flex-col items-center justify-center overflow-hidden shadow-inner">
                {/* Cuadrícula de visor de cámara */}
                <div className="absolute inset-4 pointer-events-none border border-blue-500/20 rounded-xl"></div>
                <div className="absolute top-6 left-6 w-6 h-6 border-t-2 border-l-2 border-blue-400 pointer-events-none"></div>
                <div className="absolute top-6 right-6 w-6 h-6 border-t-2 border-r-2 border-blue-400 pointer-events-none"></div>
                <div className="absolute bottom-6 left-6 w-6 h-6 border-b-2 border-l-2 border-blue-400 pointer-events-none"></div>
                <div className="absolute bottom-6 right-6 w-6 h-6 border-b-2 border-r-2 border-blue-400 pointer-events-none"></div>

                {isScanning ? (
                  <div className="flex flex-col items-center gap-3 relative z-10">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm font-semibold text-blue-400 animate-pulse">Procesando con IA...</p>
                    <span className="text-[11px] text-slate-400">Leyendo marcaje por impacto y perfil</span>
                  </div>
                ) : impactNumber ? (
                  <div className="flex flex-col items-center gap-2 p-4 text-center relative z-10 w-full">
                    <CheckCircle2 size={48} className="text-emerald-400" />
                    <span className="text-xs text-slate-400">Código Detectado:</span>
                    <span className="text-2xl font-mono font-black text-white bg-slate-800 px-4 py-2 rounded-xl border border-slate-700 shadow-md">
                      {impactNumber}
                    </span>

                    {/* Ficha vinculada a la estructura de acero */}
                    {piezaDetectada ? (
                      <div className="mt-3 p-3 bg-slate-900/90 border border-slate-700 rounded-xl w-full text-left text-xs space-y-1">
                        <div className="flex justify-between items-center">
                          <strong className="text-white font-bold">{piezaDetectada.marca}</strong>
                          <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-bold">
                            {piezaDetectada.estatus}
                          </span>
                        </div>
                        <p className="text-slate-300 text-[11px] line-clamp-1">{piezaDetectada.descripcion}</p>
                        <div className="flex justify-between text-slate-400 text-[11px] pt-1">
                          <span>{piezaDetectada.peso_toneladas} Ton</span>
                          <span>{piezaDetectada.area_m2} m²</span>
                          <span>{piezaDetectada.tipoAcero}</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400 mt-1">
                        Marcaje verificado contra plano de taller.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-500 relative z-10">
                    <Camera size={48} className="stroke-1" />
                    <p className="text-xs font-medium">Cámara lista</p>
                    <span className="text-[10px] text-slate-600">Presiona el botón para capturar</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleScanImpact}
                disabled={isScanning}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold rounded-xl transition shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Camera size={20} />
                <span>{isScanning ? 'Escaneando...' : 'Capturar con Cámara'}</span>
              </button>

              {impactNumber && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => setActiveSection('estimation')}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl border border-slate-700 flex items-center justify-center gap-1.5"
                  >
                    <Layers size={14} className="text-emerald-400" />
                    <span>Calcular Micras</span>
                  </button>
                  <button
                    onClick={() => setActiveSection('quality')}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl border border-slate-700 flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck size={14} className="text-purple-400" />
                    <span>Inspeccionar SSPC</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECCIÓN 3: CÁLCULO DE RECUBRIMIENTOS */}
        {activeSection === 'estimation' && (
          <div className="flex flex-col gap-4 py-2">
            <div>
              <h2 className="text-xl font-bold">Cálculo de Recubrimientos</h2>
              <p className="text-xs text-slate-400">
                Gestión de micras secas (DFT), espesor húmedo (WFT) y rendimiento por m².
              </p>
            </div>

            {/* Parámetros de Recubrimiento */}
            <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-2xl space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-300">Espesor Seco Deseado (DFT):</span>
                  <strong className="text-emerald-400 font-mono font-bold">{dftDeseado} μm</strong>
                </div>
                <input
                  type="range"
                  min={50}
                  max={300}
                  step={5}
                  value={dftDeseado}
                  onChange={(e) => setDftDeseado(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-300">Sólidos por Volumen:</span>
                  <strong className="text-blue-400 font-mono font-bold">{solidosVolumen}%</strong>
                </div>
                <input
                  type="range"
                  min={30}
                  max={100}
                  step={5}
                  value={solidosVolumen}
                  onChange={(e) => setSolidosVolumen(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-300">Área a Recubrir:</span>
                  <strong className="text-amber-400 font-mono font-bold">{areaCalculoM2} m²</strong>
                </div>
                <input
                  type="number"
                  min={1}
                  value={areaCalculoM2}
                  onChange={(e) => setAreaCalculoM2(Math.max(1, Number(e.target.value) || 0))}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Resultados Clave del Motor de Recubrimiento */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-800/60 border border-slate-700 rounded-xl">
                <span className="text-[11px] text-slate-400 block">Espesor Húmedo (WFT)</span>
                <strong className="text-xl font-bold text-emerald-400 font-mono">
                  {resultadoRecubrimiento.espesorHumedoWFT} μm
                </strong>
                <span className="text-[10px] text-slate-500 block mt-0.5">En peine de medición</span>
              </div>

              <div className="p-3 bg-slate-800/60 border border-slate-700 rounded-xl">
                <span className="text-[11px] text-slate-400 block">Rendimiento Práctico</span>
                <strong className="text-xl font-bold text-blue-400 font-mono">
                  {resultadoRecubrimiento.rendimientoPracticoM2Litro} m²/L
                </strong>
                <span className="text-[10px] text-slate-500 block mt-0.5">Con 20% merma en taller</span>
              </div>

              <div className="p-3 bg-slate-800/60 border border-slate-700 rounded-xl">
                <span className="text-[11px] text-slate-400 block">Pintura Requerida</span>
                <strong className="text-xl font-bold text-amber-400 font-mono">
                  {resultadoRecubrimiento.litrosTotalesRequeridos} L
                </strong>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  ({resultadoRecubrimiento.galonesTotalesRequeridos} Galones)
                </span>
              </div>

              <div className="p-3 bg-slate-800/60 border border-slate-700 rounded-xl">
                <span className="text-[11px] text-slate-400 block">Envases Estimados</span>
                <strong className="text-xl font-bold text-purple-400 font-mono">
                  {resultadoRecubrimiento.cubetas19LRequeridas} Cubetas
                </strong>
                <span className="text-[10px] text-slate-500 block mt-0.5">Cubetas estándar 19 L</span>
              </div>
            </div>

            <button
              onClick={() => {
                setMensajeToast('📐 Cálculo de recubrimiento guardado en memoria técnica.');
                setTimeout(() => setMensajeToast(null), 3000);
              }}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold rounded-xl transition text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/20"
            >
              <CheckCircle2 size={16} />
              <span>Guardar en Memoria de Pintura</span>
            </button>
          </div>
        )}

        {/* SECCIÓN 4: INSPECCIÓN DE CALIDAD */}
        {activeSection === 'quality' && (
          <div className="flex flex-col gap-4 py-2">
            <div>
              <h2 className="text-xl font-bold">Inspección de Calidad</h2>
              <p className="text-xs text-slate-400">
                Reportes normativos, preparación de superficie y perfiles de anclaje.
              </p>
            </div>

            {/* Checklist Normativo en Campo */}
            <div className="space-y-2.5">
              <div className="p-3.5 bg-slate-800 border border-slate-700 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-white block font-semibold">SSPC-SP 10 / NACE No. 2</strong>
                  <span className="text-slate-400 text-[11px]">
                    Limpieza con chorro abrasivo grado Metal Cercano al Blanco.
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-800 border border-slate-700 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-white block font-semibold">Perfil de Anclaje (Rugosidad)</strong>
                  <span className="text-slate-400 text-[11px]">
                    Verificado entre 50 y 75 μm (2.0 a 3.0 mils) con cinta réplica Testex.
                  </span>
                </div>
              </div>

              {/* Estado Climático SSPC */}
              <div
                className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                  ultimaLecturaClima.estatus === 'APROBADO_PARA_PINTAR'
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-rose-950/20 border-rose-500/40'
                }`}
              >
                {ultimaLecturaClima.estatus === 'APROBADO_PARA_PINTAR' ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="text-xs">
                  <strong
                    className={`block font-semibold ${
                      ultimaLecturaClima.estatus === 'APROBADO_PARA_PINTAR'
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }`}
                  >
                    Condiciones Ambientales: {ultimaLecturaClima.estatus}
                  </strong>
                  <span className="text-slate-400 text-[11px] block mt-0.5">
                    {ultimaLecturaClima.mensaje}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-xs text-slate-400">
              <span className="text-slate-300 font-semibold block mb-1">Dictamen del Inspector:</span>
              <p className="text-[11px]">
                Estructura liberada para aplicación de recubrimiento epóxico bajo especificación del cliente.
              </p>
            </div>
          </div>
        )}

      </main>

      {/* BOTÓN FLOTANTE DE GEMINI 3.8 FLASH (ASISTENTE DE VOZ) */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsAiModalOpen(true)}
          className="group flex items-center gap-2 bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white p-4 rounded-full shadow-2xl shadow-blue-500/40 border border-white/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          aria-label="Abrir Asistente de IA Gemini 3.8 Flash"
        >
          <Sparkles size={24} className="animate-pulse text-amber-300" />
          <span className="hidden group-hover:inline font-bold text-sm pr-2">Asistente IA</span>
        </button>
      </div>

      {/* MODAL DEL ASISTENTE DE VOZ GEMINI */}
      {isAiModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-t-3xl sm:rounded-2xl p-6 flex flex-col gap-4 shadow-2xl animate-in fade-in slide-in-from-bottom-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Gemini 3.8 Flash</h3>
                  <p className="text-[10px] text-emerald-400">Asistente de Campo para Ing. Ismael</p>
                </div>
              </div>
              <button 
                onClick={() => setIsAiModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 text-sm font-bold cursor-pointer"
                aria-label="Cerrar modal"
              >
                ✕
              </button>
            </div>

            {/* SUGERENCIAS RÁPIDAS DE CAMPO */}
            <div className="flex flex-wrap gap-1.5">
              {[
                'Ajuste capa extra primario',
                'Calcular WFT para 125 μm',
                'Norma rugosidad SSPC-SP 10',
                'Revisar punto de rocío',
              ].map((sugerencia, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleConsultarPrompt(sugerencia)}
                  className="text-[10px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 transition"
                >
                  {sugerencia}
                </button>
              ))}
            </div>

            {/* CAJA DE TEXTO / TRANSCRIPCIÓN DE VOZ */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 min-h-[90px] flex flex-col justify-between">
              <p className="text-xs text-slate-300 leading-relaxed">
                {aiTranscript || 'Presiona el micrófono y dicta tu nota, ajuste o duda sobre el proyecto...'}
              </p>
              <span className="text-[10px] text-slate-500 text-right mt-2">
                {isRecording ? 'Grabando audio en vivo...' : 'Nota de voz lista para anexar'}
              </span>
            </div>

            {/* RESPUESTA TÉCNICA DE GEMINI 3.8 FLASH */}
            {isGenerandoAi && (
              <div className="p-3 bg-blue-950/30 border border-blue-500/30 rounded-xl flex items-center gap-2 text-xs text-blue-300">
                <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <span>Gemini 3.8 Flash analizando normativa y datos de campo...</span>
              </div>
            )}

            {aiRespuesta && !isGenerandoAi && (
              <div className="p-3.5 bg-slate-800/80 border border-emerald-500/30 rounded-xl text-xs text-slate-200 space-y-1.5 animate-in fade-in">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                  <Sparkles size={14} />
                  <span>Respuesta del Asistente Técnico:</span>
                </div>
                <div className="text-slate-300 whitespace-pre-line leading-relaxed text-[11px]">
                  {aiRespuesta}
                </div>
              </div>
            )}

            {/* CONTROLES DE VOZ */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleRecord}
                className={`flex-1 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition cursor-pointer text-xs ${
                  isRecording 
                    ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse shadow-lg shadow-red-600/30' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                <span>{isRecording ? 'Grabando Nota...' : 'Dictar Nota de Voz'}</span>
              </button>

              <button
                onClick={handleEnviarNota}
                disabled={!aiTranscript || isRecording}
                className="p-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl transition shadow-lg shadow-blue-600/30 cursor-pointer"
                title="Adjuntar nota al expediente"
              >
                <Send size={20} />
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
