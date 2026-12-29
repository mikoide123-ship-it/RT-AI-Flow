import React, { useState } from 'react';
import { EstimationProvider } from './context/EstimationContext';
import { Navbar } from './components/Navbar';
import { MotorEstimacionView } from './components/MotorEstimacionView';
import { EstimacionesListView } from './components/EstimacionesListView';
import { ControlPiezasView } from './components/ControlPiezasView';
import { TarifasProyectoView } from './components/TarifasProyectoView';
import { ConsolaMotorView } from './components/ConsolaMotorView';
import { RecepcionMetalitekView } from './components/RecepcionMetalitekView';
import { ProyeccionesView } from './components/ProyeccionesView';
import { CondicionesAmbientalesView } from './components/CondicionesAmbientalesView';
import { RtAiFlowApp } from './components/RtAiFlowApp';
import { useEstimation } from './context/EstimationContext';

function AppContent() {
  const { proyectos, piezas, proyectoActivoId, setProyectoActivoId } = useEstimation();
  const [modoVista, setModoVista] = useState<'campo' | 'suite'>('campo');
  const [tabActiva, setTabActiva] = useState<string>('corte');
  const [estimacionSeleccionadaId, setEstimacionSeleccionadaId] = useState<string | null>(null);

  const irAEstimacion = (estimacionId: string) => {
    setEstimacionSeleccionadaId(estimacionId);
    setTabActiva('estimaciones');
  };

  const irACorte = () => {
    setTabActiva('corte');
  };

  const irAPiezas = () => {
    setTabActiva('piezas');
  };

  if (modoVista === 'campo') {
    return <RtAiFlowApp onAbrirSuiteCompleta={() => setModoVista('suite')} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      <Navbar
        tabActiva={tabActiva}
        setTabActiva={setTabActiva}
        onCambiarModoCampo={() => setModoVista('campo')}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {tabActiva === 'corte' && (
          <MotorEstimacionView
            onVerEstimacion={irAEstimacion}
            onIrAPiezas={irAPiezas}
          />
        )}

        {tabActiva === 'estimaciones' && (
          <EstimacionesListView
            onNuevoCorteClick={irACorte}
            estimacionSeleccionadaId={estimacionSeleccionadaId}
          />
        )}

        {tabActiva === 'recepcion' && <RecepcionMetalitekView />}

        {tabActiva === 'clima' && <CondicionesAmbientalesView />}

        {tabActiva === 'piezas' && (
          <ControlPiezasView
            onIrAEstimacion={irAEstimacion}
            onIrACorte={irACorte}
          />
        )}

        {tabActiva === 'proyecciones' && (
          <ProyeccionesView
            proyectos={proyectos}
            piezas={piezas}
            proyectoSeleccionadoId={proyectoActivoId}
            onSelectProyecto={setProyectoActivoId}
            onIrAEstimador={irACorte}
          />
        )}

        {tabActiva === 'tarifas' && <TarifasProyectoView />}

        {tabActiva === 'consola' && <ConsolaMotorView />}
      </main>

      <footer className="no-print border-t border-slate-900 bg-slate-950/80 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold tracking-wider text-slate-400">
              VERTEX<span className="text-amber-500">.RT</span>
            </span>
            <span>• Motor de Cálculo de Estimaciones Semanales</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Reglas de cubicación por tonelada, m² y control contra doble cobro en corte semanal
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <EstimationProvider>
      <AppContent />
    </EstimationProvider>
  );
}
