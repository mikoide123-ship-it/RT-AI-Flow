import React, { useState } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';
import { EstatusPieza, Pieza } from '../types';
import { useEstimation } from '../context/EstimationContext';

interface NuevaPiezaModalProps {
  onClose: () => void;
}

export const NuevaPiezaModal: React.FC<NuevaPiezaModalProps> = ({ onClose }) => {
  const { proyectoActivo, guardarPieza } = useEstimation();

  const [marca, setMarca] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [perfil, setPerfil] = useState('');
  const [pesoTon, setPesoTon] = useState('');
  const [areaM2, setAreaM2] = useState('');
  const [longitud, setLongitud] = useState('');
  const [acero, setAcero] = useState('ASTM A572 Gr. 50');
  const [estatus, setEstatus] = useState<EstatusPieza>('LIBERADA');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proyectoActivo) return;

    if (!marca.trim()) {
      setError('La marca o clave de la pieza es obligatoria (ej. V-105, COL-B3).');
      return;
    }

    const pesoNum = parseFloat(pesoTon);
    const areaNum = parseFloat(areaM2);

    if (isNaN(pesoNum) || pesoNum <= 0) {
      setError('El peso en toneladas debe ser un número mayor a 0.');
      return;
    }

    if (isNaN(areaNum) || areaNum < 0) {
      setError('El área en m² debe ser un número válido (0 o superior).');
      return;
    }

    const nuevaPieza: Pieza = {
      id: `PZ-${Date.now().toString(36).toUpperCase()}`,
      marca: marca.trim().toUpperCase(),
      descripcion: descripcion.trim() || `Elemento estructural marca ${marca.trim()}`,
      proyectoId: proyectoActivo.id,
      peso_toneladas: Number(pesoNum.toFixed(4)),
      area_m2: Number(areaNum.toFixed(2)),
      longitud_m: parseFloat(longitud) || 6.0,
      perfil: perfil.trim() || 'Perfil Estructural',
      calidadAcero: acero,
      estatus,
      fechaLiberacion:
        estatus === 'LIBERADA'
          ? new Date().toISOString().split('T')[0]
          : undefined,
      inspectorLiberacion:
        estatus === 'LIBERADA'
          ? 'Ing. Residente de Control de Calidad'
          : undefined,
    };

    guardarPieza(nuevaPieza);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">
              Registrar Nueva Pieza Estructural
            </h3>
            <p className="text-xs text-slate-400">
              Proyecto: <span className="text-amber-400 font-mono">{proyectoActivo?.nombre}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Marca / Clave de Pieza *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. V-205, COL-B4"
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Perfil de Acero
              </label>
              <input
                type="text"
                placeholder="Ej. W 24x76, HSS 12x12x1/2"
                value={perfil}
                onChange={(e) => setPerfil(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Descripción del Elemento
            </label>
            <input
              type="text"
              placeholder="Ej. Trabe principal eje 4 con cartabones y perforaciones"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Peso (Toneladas) *
              </label>
              <input
                type="number"
                step="0.001"
                min="0.001"
                required
                placeholder="Ej. 1.850"
                value={pesoTon}
                onChange={(e) => setPesoTon(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-amber-400 font-mono font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Área (m²) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="Ej. 26.40"
                value={areaM2}
                onChange={(e) => setAreaM2(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-cyan-400 font-mono font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Longitud (m)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                placeholder="Ej. 8.5"
                value={longitud}
                onChange={(e) => setLongitud(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Calidad del Acero
              </label>
              <select
                value={acero}
                onChange={(e) => setAcero(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="ASTM A572 Gr. 50">ASTM A572 Gr. 50</option>
                <option value="ASTM A36">ASTM A36</option>
                <option value="ASTM A500 Gr. B">ASTM A500 Gr. B</option>
                <option value="ASTM A992">ASTM A992</option>
                <option value="ASTM A709 Gr. 50W">ASTM A709 Gr. 50W (Puentes)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Estatus Inicial
              </label>
              <select
                value={estatus}
                onChange={(e) => setEstatus(e.target.value as EstatusPieza)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="LIBERADA">LIBERADA (Lista para estimar)</option>
                <option value="EN_PROCESO">EN_PROCESO (Taller / Soldadura)</option>
                <option value="PENDIENTE">PENDIENTE (Habilitado)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Guardar Pieza</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
