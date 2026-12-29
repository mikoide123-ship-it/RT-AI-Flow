import React from 'react';
import {
  Calculator,
  FileSpreadsheet,
  Layers,
  Sliders,
  Terminal,
  Building2,
  CheckCircle2,
  Scale,
  RotateCcw,
  Truck,
  TrendingUp,
  CloudSun,
  Sparkles,
} from 'lucide-react';
import { useEstimation } from '../context/EstimationContext';

interface NavbarProps {
  tabActiva: string;
  setTabActiva: (tab: string) => void;
  onCambiarModoCampo?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ tabActiva, setTabActiva, onCambiarModoCampo }) => {
  const {
    proyectos,
    proyectoActivoId,
    setProyectoActivoId,
    proyectoActivo,
    piezas,
    estimaciones,
    lotesMetalitek,
    lecturasClima,
    restablecerDatos,
  } = useEstimation();

  const ultimaLectura = lecturasClima && lecturasClima.length > 0 ? lecturasClima[0] : null;

  // Métricas rápidas del proyecto activo
  const piezasProyecto = piezas.filter((p) => p.proyectoId === proyectoActivoId);
  const piezasLiberadas = piezasProyecto.filter((p) => p.estatus === 'LIBERADA');
  const estimacionesProyecto = estimaciones.filter(
    (e) => e.proyectoId === proyectoActivoId
  );
  const lotesProyecto = lotesMetalitek.filter(
    (l) => l.proyectoId === proyectoActivoId
  );
  const lotesBloqueados = lotesProyecto.filter(
    (l) => l.estatusRecepcion === 'BLOQUEADO' || !l.liberadoNDT
  );
  const totalFacturado = estimacionesProyecto.reduce(
    (sum, e) => sum + e.montoTotal,
    0
  );

  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-40">
      {/* Top Banner: Brand & Project Selector */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3 border-b border-slate-800/60">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-sm shadow-amber-500/10">
              <Scale className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-wider text-white">
                  VERTEX<span className="text-amber-500">.RT</span>
                </span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold tracking-wide">
                  Motor de Estimaciones
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Cálculo y Corte Semanal de Estructura Metálica y Obra
              </p>
            </div>
          </div>

          {/* Project Switcher & Quick KPIs */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Project Selector */}
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5">
              <Building2 className="w-4 h-4 text-slate-400" />
              <label htmlFor="proyecto-selector" className="text-xs text-slate-400 sr-only">
                Seleccionar Proyecto
              </label>
              <select
                id="proyecto-selector"
                value={proyectoActivoId}
                onChange={(e) => setProyectoActivoId(e.target.value)}
                className="bg-transparent text-sm text-slate-100 font-medium focus:outline-none cursor-pointer max-w-[200px] sm:max-w-[240px] truncate"
              >
                {proyectos.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    {p.codigo} - {p.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Rate Tag */}
            {proyectoActivo && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/60 text-xs font-mono text-slate-300">
                <span className="text-slate-400">Tarifa:</span>
                <span className="text-amber-400 font-bold uppercase">
                  {proyectoActivo.tipoCobro === 'toneladas'
                    ? `$${proyectoActivo.precioTon.toLocaleString()} ${proyectoActivo.moneda}/Ton`
                    : proyectoActivo.tipoCobro === 'm2'
                    ? `$${proyectoActivo.precioM2} ${proyectoActivo.moneda}/m²`
                    : `Mixto ($${proyectoActivo.precioTon}/T | $${proyectoActivo.precioM2}/m²)`}
                </span>
              </div>
            )}

            {/* Modo Campo RT AI FLOW Button */}
            {onCambiarModoCampo && (
              <button
                onClick={onCambiarModoCampo}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                title="Abrir aplicación de campo RT AI FLOW (Ing. Ismael)"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                <span>RT AI FLOW (Modo Campo)</span>
              </button>
            )}

            {/* Reset Seed Data Button */}
            <button
              onClick={() => {
                if (
                  window.confirm(
                    '¿Deseas restablecer los datos de demostración a su estado inicial?'
                  )
                ) {
                  restablecerDatos();
                }
              }}
              title="Restablecer datos de muestra"
              className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Restablecer datos iniciales de proyectos y piezas"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs & Status Metrics */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-2 pb-2 gap-2">
          {/* Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none" aria-label="Navegación principal">
            <button
              onClick={() => setTabActiva('corte')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                tabActiva === 'corte'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Motor de Corte</span>
              {piezasLiberadas.length > 0 && (
                <span
                  className={`px-1.5 py-0.2 text-[10px] font-mono rounded-full font-bold ${
                    tabActiva === 'corte'
                      ? 'bg-slate-950 text-amber-400'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {piezasLiberadas.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setTabActiva('estimaciones')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                tabActiva === 'estimaciones'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Estimaciones Semanales</span>
              {estimacionesProyecto.length > 0 && (
                <span
                  className={`px-1.5 py-0.2 text-[10px] font-mono rounded-full font-bold ${
                    tabActiva === 'estimaciones'
                      ? 'bg-slate-950 text-amber-400'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {estimacionesProyecto.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setTabActiva('recepcion')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                tabActiva === 'recepcion'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Recepción Metalitek</span>
              {lotesBloqueados.length > 0 ? (
                <span className="px-1.5 py-0.2 text-[10px] font-mono rounded-full font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  {lotesBloqueados.length} !
                </span>
              ) : lotesProyecto.length > 0 ? (
                <span className="px-1.5 py-0.2 text-[10px] font-mono rounded-full font-bold bg-slate-800 text-slate-300">
                  {lotesProyecto.length}
                </span>
              ) : null}
            </button>

            <button
              onClick={() => setTabActiva('clima')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                tabActiva === 'clima'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <CloudSun className="w-4 h-4" />
              <span>Condiciones Ambientales</span>
              {ultimaLectura && (
                <span
                  className={`px-1.5 py-0.2 text-[10px] font-mono rounded-full font-bold ${
                    ultimaLectura.estatus === 'APROBADO_PARA_PINTAR'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {ultimaLectura.estatus === 'APROBADO_PARA_PINTAR' ? 'SSPC ✓' : 'ALERTA !'}
                </span>
              )}
            </button>

            <button
              onClick={() => setTabActiva('piezas')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                tabActiva === 'piezas'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Control de Piezas</span>
              <span className="text-[11px] text-slate-400 font-mono">
                ({piezasProyecto.length})
              </span>
            </button>

            <button
              onClick={() => setTabActiva('proyecciones')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                tabActiva === 'proyecciones'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Proyecciones & Ritmo</span>
            </button>

            <button
              onClick={() => setTabActiva('tarifas')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                tabActiva === 'tarifas'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Tarifas y Obra</span>
            </button>

            <button
              onClick={() => setTabActiva('consola')}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-all ${
                tabActiva === 'consola'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>Consola del Motor</span>
            </button>
          </nav>

          {/* Quick Stats Pill */}
          <div className="hidden lg:flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Liberadas para estimar:</span>
              <strong className="text-emerald-400 font-mono">
                {piezasLiberadas.length} pzas
              </strong>
            </div>
            <div className="w-px h-4 bg-slate-800" />
            <div className="flex items-center gap-1.5 text-slate-400">
              <span>Total Estimado Proyecto:</span>
              <strong className="text-amber-400 font-mono">
                ${totalFacturado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                {proyectoActivo?.moneda}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
