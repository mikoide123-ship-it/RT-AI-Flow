import React from 'react';
import {
  X,
  Printer,
  CheckCircle2,
  Clock,
  Check,
  AlertTriangle,
  Building,
  Scale,
  Calendar,
  Layers,
  DollarSign,
  FileText,
} from 'lucide-react';
import { EstimacionSemanal, EstatusPago } from '../types';
import { useEstimation } from '../context/EstimationContext';

interface CaratulaEstimacionModalProps {
  estimacion: EstimacionSemanal;
  onClose: () => void;
}

export const CaratulaEstimacionModal: React.FC<CaratulaEstimacionModalProps> = ({
  estimacion,
  onClose,
}) => {
  const { actualizarEstatusEstimacion, eliminarEstimacion, proyectoActivo } =
    useEstimation();

  const handlePrint = () => {
    window.print();
  };

  const handleCambiarEstatus = (nuevo: EstatusPago) => {
    actualizarEstatusEstimacion(
      estimacion.id,
      nuevo,
      'Ing. Residente de Obra / Supervisión'
    );
  };

  const estatusColor = {
    PENDIENTE_DE_APROBACION: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    APROBADA: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    FACTURADA: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    PAGADA: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    RECHAZADA: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  }[estimacion.estatusPago];

  const estatusTexto = {
    PENDIENTE_DE_APROBACION: 'Pendiente de Aprobación',
    APROBADA: 'Estimación Aprobada',
    FACTURADA: 'Facturada',
    PAGADA: 'Pagada y Liquidada',
    RECHAZADA: 'Rechazada / Con Observaciones',
  }[estimacion.estatusPago];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full my-auto overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Top Control Bar (Hidden in Print) */}
        <div className="no-print p-4 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-slate-400">
              CARÁTULA DE ESTIMACIÓN
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${estatusColor}`}
            >
              {estatusTexto}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick status transitions */}
            {estimacion.estatusPago === 'PENDIENTE_DE_APROBACION' && (
              <button
                type="button"
                onClick={() => handleCambiarEstatus('APROBADA')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Aprobar Estimación</span>
              </button>
            )}

            {estimacion.estatusPago === 'APROBADA' && (
              <button
                type="button"
                onClick={() => handleCambiarEstatus('PAGADA')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Registrar Pago</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              aria-label="Cerrar carátula"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Content */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-slate-200 print:text-black print:bg-white print:p-0">
          {/* Header de Carátula */}
          <div className="border-b-2 border-slate-700 print:border-black pb-5">
            <div className="flex justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded bg-amber-500 flex items-center justify-center font-black text-slate-950 text-sm print:bg-black print:text-white">
                    V
                  </div>
                  <div>
                    <h1 className="text-xl font-black tracking-wider uppercase">
                      VERTEX<span className="text-amber-500 print:text-black">.RT</span> INGENIERÍA
                    </h1>
                    <p className="text-[11px] text-slate-400 print:text-gray-600 uppercase font-mono">
                      Fabricación y Montaje de Estructuras de Acero • Control de Estimaciones
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs uppercase font-mono font-bold text-slate-400 print:text-gray-700">
                  CARÁTULA OFICIAL DE ESTIMACIÓN SEMANAL
                </div>
                <div className="text-xl font-mono font-black text-amber-400 print:text-black">
                  {estimacion.folio}
                </div>
                <div className="text-xs font-mono text-slate-400 print:text-gray-600">
                  {estimacion.periodoSemana}
                </div>
              </div>
            </div>
          </div>

          {/* Project & Contract Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-950/60 print:bg-gray-50 border border-slate-800 print:border-gray-300 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 print:text-gray-500 uppercase block font-semibold">
                Proyecto / Obra
              </span>
              <span className="font-bold text-white print:text-black">
                {estimacion.proyectoNombre}
              </span>
              <span className="text-slate-400 print:text-gray-600 block font-mono text-[11px]">
                Código: {estimacion.proyectoCodigo}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 print:text-gray-500 uppercase block font-semibold">
                Cliente / Contratante
              </span>
              <span className="font-bold text-white print:text-black">
                {estimacion.cliente}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 print:text-gray-500 uppercase block font-semibold">
                Fecha de Emisión
              </span>
              <span className="font-mono text-slate-200 print:text-black">
                {new Date(estimacion.fechaGeneracion).toLocaleDateString('es-MX', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 print:text-gray-500 uppercase block font-semibold">
                Moneda de Contrato
              </span>
              <span className="font-mono font-bold text-amber-400 print:text-black text-sm">
                {estimacion.moneda}
              </span>
            </div>
          </div>

          {/* Financial Breakdown Table */}
          <div className="p-4 rounded-xl bg-slate-950/40 print:bg-transparent border border-slate-800 print:border-gray-300">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 print:text-black mb-3">
              Resumen Financiero del Corte
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-3 bg-slate-900 print:bg-gray-100 rounded-lg border border-slate-800 print:border-gray-300">
                <span className="text-[10px] text-slate-400 print:text-gray-600 uppercase block">
                  Toneladas Amparadas
                </span>
                <span className="text-lg font-bold text-white print:text-black">
                  {estimacion.acumuladoToneladas.toFixed(3)} Ton
                </span>
              </div>

              <div className="p-3 bg-slate-900 print:bg-gray-100 rounded-lg border border-slate-800 print:border-gray-300">
                <span className="text-[10px] text-slate-400 print:text-gray-600 uppercase block">
                  Área Amparada
                </span>
                <span className="text-lg font-bold text-white print:text-black">
                  {estimacion.acumuladoM2.toFixed(2)} m²
                </span>
              </div>

              <div className="p-3 bg-amber-500/10 print:bg-gray-200 rounded-lg border border-amber-500/30 print:border-black">
                <span className="text-[10px] text-amber-400 print:text-black uppercase block font-bold">
                  Total Neto a Cobrar
                </span>
                <span className="text-xl font-black text-amber-400 print:text-black">
                  ${estimacion.montoNeto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                  <span className="text-xs">{estimacion.moneda}</span>
                </span>
              </div>
            </div>

            {/* Calculations detail */}
            <div className="mt-4 pt-3 border-t border-slate-800 print:border-gray-300 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400 print:text-gray-700">
                <span>Subtotal Bruto por Piezas:</span>
                <span className="font-mono text-slate-200 print:text-black">
                  ${estimacion.montoTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                  {estimacion.moneda}
                </span>
              </div>

              <div className="flex justify-between text-slate-400 print:text-gray-700">
                <span>
                  Retención de Fondo de Garantía ({estimacion.retencionGarantiaPorcentaje}%):
                </span>
                <span className="font-mono text-rose-400 print:text-black">
                  -${estimacion.retencionGarantiaMonto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                  {estimacion.moneda}
                </span>
              </div>

              <div className="flex justify-between font-bold text-white print:text-black pt-1 border-t border-slate-800 print:border-gray-400">
                <span>Monto Líquido a Pagar:</span>
                <span className="font-mono text-amber-400 print:text-black">
                  ${estimacion.montoNeto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}{' '}
                  {estimacion.moneda}
                </span>
              </div>
            </div>
          </div>

          {/* Detailed pieces list */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 print:text-black mb-2 flex items-center justify-between">
              <span>Desglose de Piezas Liberadas Incluidas ({estimacion.piezasIncluidas.length} elementos)</span>
              <span className="text-[10px] text-emerald-400 font-mono print:text-black">
                Estatus de Piezas: ESTIMADO_EN_CORTE
              </span>
            </h3>

            <div className="border border-slate-800 print:border-gray-400 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 print:bg-gray-200 text-slate-400 print:text-black font-semibold uppercase text-[10px] border-b border-slate-800 print:border-gray-400">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Marca</th>
                    <th className="px-3 py-2">Descripción</th>
                    <th className="px-3 py-2 text-right">Peso (Ton)</th>
                    <th className="px-3 py-2 text-right">Área (m²)</th>
                    <th className="px-3 py-2 text-right">Tarifa Unitaria</th>
                    <th className="px-3 py-2 text-right">Subtotal ({estimacion.moneda})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono text-[11px]">
                  {estimacion.detallesPiezas?.map((d, index) => (
                    <tr key={d.piezaId} className="hover:bg-slate-800/30 print:hover:bg-transparent">
                      <td className="px-3 py-2 text-slate-500">{index + 1}</td>
                      <td className="px-3 py-2 font-bold text-amber-400 print:text-black">
                        {d.marca}
                      </td>
                      <td className="px-3 py-2 font-sans text-slate-300 print:text-black">
                        {d.descripcion}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-200 print:text-black">
                        {d.peso_toneladas.toFixed(3)}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-300 print:text-black">
                        {d.area_m2.toFixed(2)}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-400 print:text-black">
                        ${d.tarifaUnitaria.toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-slate-100 print:text-black">
                        ${d.subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Observations */}
          {estimacion.observaciones && (
            <div className="p-3 bg-slate-950/60 print:bg-gray-50 border border-slate-800 print:border-gray-300 rounded-lg text-xs">
              <span className="font-bold text-slate-300 print:text-black uppercase text-[10px] block mb-0.5">
                Observaciones y Notas de Obra:
              </span>
              <p className="text-slate-400 print:text-gray-700 italic">
                {estimacion.observaciones}
              </p>
            </div>
          )}

          {/* Signatures block for construction compliance */}
          <div className="pt-8 border-t border-slate-800 print:border-gray-400">
            <div className="text-[10px] font-mono uppercase text-slate-500 print:text-gray-600 mb-6 text-center">
              VALIDACIÓN Y FIRMAS DE AUTORIZACIÓN DE CORTE
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-xs">
              <div className="border-t border-slate-700 print:border-black pt-2">
                <span className="font-bold text-slate-200 print:text-black block">
                  Elaboró Estimación
                </span>
                <span className="text-[11px] text-slate-400 print:text-gray-600 block">
                  Ing. Residente de Estructura
                </span>
                <span className="text-[10px] font-mono text-slate-500 block mt-1">
                  Vertex.RT Fabricación
                </span>
              </div>

              <div className="border-t border-slate-700 print:border-black pt-2">
                <span className="font-bold text-slate-200 print:text-black block">
                  Revisó Calidad
                </span>
                <span className="text-[11px] text-slate-400 print:text-gray-600 block">
                  Control de Calidad / Liberación
                </span>
                <span className="text-[10px] font-mono text-emerald-400 print:text-black block mt-1">
                  Liberado en Taller y Obra
                </span>
              </div>

              <div className="border-t border-slate-700 print:border-black pt-2">
                <span className="font-bold text-slate-200 print:text-black block">
                  Autorizó Pago
                </span>
                <span className="text-[11px] text-slate-400 print:text-gray-600 block">
                  {estimacion.aprobadoPor || 'Supervisión Externa / Cliente'}
                </span>
                <span className="text-[10px] font-mono text-slate-500 block mt-1">
                  {estimacion.fechaAprobacion || 'Fecha pendiente'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer (Hidden in Print) */}
        <div className="no-print p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  `¿Estás seguro de cancelar y revertir la estimación ${estimacion.folio}? Las piezas amparadas regresarán a estatus "LIBERADA".`
                )
              ) {
                eliminarEstimacion(estimacion.id);
                onClose();
              }
            }}
            className="text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors"
          >
            Cancelar y Revertir Estimación
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Cerrar Carátula
          </button>
        </div>
      </div>
    </div>
  );
};
