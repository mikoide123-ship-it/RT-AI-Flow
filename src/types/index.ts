export type TipoCobro = 'toneladas' | 'm2' | 'mixto';

export interface TarifasProyecto {
  tipoCobro: TipoCobro;
  precioTon: number;
  precioM2: number;
  moneda: 'USD' | 'MXN';
}

export interface Proyecto extends TarifasProyecto {
  id: string;
  nombre: string;
  codigo: string;
  cliente: string;
  ubicacion: string;
  estatus: 'ACTIVO' | 'PAUSADO' | 'CONCLUIDO';
  fondoGarantiaPorcentaje: number; // e.g. 5 para 5%
  amortizacionAnticipoPorcentaje: number; // e.g. 0 o 10
  fechaInicio: string;
  fechaEntrega?: string; // Fecha entrega pactada
  volumenTotal?: number; // e.g. 150 (Ton o m2)
  responsableObra: string;
}

export interface DatosContratoEstimaciones {
  nombre: string;
  volumenTotal: number; // Ej. 150 (Ton o m2)
  tipoCobro: 'toneladas' | 'm2';
  tarifa: number; // Precio pactado
  fechaInicio: string | Date;
  fechaEntrega: string | Date;
}

export interface PiezaCorteSimple {
  pesoTon?: number;
  areaM2?: number;
}

export interface ResultadoCorteSemanalMotor {
  volumenProcesado: number;
  unidad: 'toneladas' | 'm2';
  montoTotal: number;
  mensaje: string;
}

export interface ResultadoSimulacionFinanciera {
  ingresoEstimado: number;
  impactoContratoPorcentaje: string;
}

export interface ResultadoRitmoProduccion {
  metaSemanalRequerida?: string;
  unidadMedida?: string;
  semanasRestantesParaEntrega?: string;
  alerta?: string;
  estatus?: 'ATRASADO_VENCIDO' | 'EN_CURSO';
  mensaje?: string;
}

export type EstatusPieza = 'LIBERADA' | 'ESTIMADO_EN_CORTE' | 'EN_PROCESO' | 'PENDIENTE';

export interface Pieza {
  id: string;
  marca: string; // ej. V-101, C-204, TR-05
  descripcion: string;
  proyectoId: string;
  peso_toneladas: number; // e.g. 1.250 ton
  area_m2: number; // e.g. 24.50 m2
  longitud_m: number;
  perfil: string;
  calidadAcero: string;
  estatus: EstatusPieza;
  fechaLiberacion?: string;
  inspectorLiberacion?: string;
  estimacionId?: string;
}

export type EstatusPago =
  | 'PENDIENTE_DE_APROBACION'
  | 'APROBADA'
  | 'FACTURADA'
  | 'PAGADA'
  | 'RECHAZADA';

export interface DetallePiezaEstimada {
  piezaId: string;
  marca: string;
  descripcion: string;
  peso_toneladas: number;
  area_m2: number;
  tipoAplicado: 'toneladas' | 'm2';
  tarifaUnitaria: number;
  subtotal: number;
}

export interface EstimacionSemanal {
  id: string;
  numeroEstimacion: number;
  folio: string; // ej. EST-W45-001
  proyectoId: string;
  proyectoNombre: string;
  proyectoCodigo: string;
  cliente: string;
  moneda: 'USD' | 'MXN';
  fechaGeneracion: string; // ISO
  periodoSemana: string; // ej. "Semana 45 - Nov 2026"
  piezasIncluidas: string[]; // IDs
  acumuladoToneladas: number;
  acumuladoM2: number;
  montoTotal: number; // Subtotal antes de deducciones
  montoNeto: number; // Monto después de retención
  retencionGarantiaMonto: number;
  retencionGarantiaPorcentaje: number;
  estatusPago: EstatusPago;
  detallesPiezas: DetallePiezaEstimada[];
  observaciones?: string;
  aprobadoPor?: string;
  fechaAprobacion?: string;
}

export interface MotorLog {
  timestamp: string;
  tipo: 'info' | 'success' | 'warn' | 'error';
  mensaje: string;
}

export interface ResultadoEstimacionMotor {
  estimacionId: string;
  nuevaEstimacion: EstimacionSemanal;
  piezasActualizadas: Pieza[];
  logs: MotorLog[];
  montoTotal: number;
  totalToneladas: number;
  totalM2: number;
}

export type EstatusRecepcionLote = 'RECIBIDO_A_TIEMPO' | 'RECIBIDO_CON_RESERVA' | 'BLOQUEADO';

export interface DatosLoteMetalitek {
  idLote: string;
  proyectoId: string;
  fechaProgramadaEntrega: string; // ISO / YYYY-MM-DD
  fechaRealLlegada: string; // ISO / YYYY-MM-DD
  piezas: string[]; // IDs de piezas
  liberadoNDT: boolean; // Ultrasonido aprobado
  reporteUTNumero?: string;
  inspectorMetalitek?: string;
  observaciones?: string;
}

export interface ResultadoRegistroLote {
  estatus: 'BLOQUEADO' | 'RECIBIDO_CON_RESERVA' | 'RECIBIDO_A_TIEMPO';
  alerta?: string;
  diasRetrasoPlanta?: number;
  mensaje?: string;
}

export interface LoteMetalitekRecepcionado extends DatosLoteMetalitek {
  estatusRecepcion: 'BLOQUEADO' | 'RECIBIDO_CON_RESERVA' | 'RECIBIDO_A_TIEMPO';
  diasRetrasoPlanta: number;
  mensajeRecepcion: string;
  fechaRegistro: string;
  recibidoPor: string;
  procesoActual: 'RECHAZADO_NDT' | 'SANDBLAST_PENDIENTE' | 'EN_PINTURA' | 'PINTURA_TERMINADA';
}

// Módulo de Validación de Condiciones Ambientales - Vertex.RT
export interface DatosClima {
  temperaturaAmbiente: number; // °C
  temperaturaSustrato: number;  // °C (Temperatura del acero)
  humedadRelativa: number;      // % (Ej. 75%)
  puntoRocio: number;           // °C calculado
}

export type EstatusValidacionClima = 'APROBADO_PARA_PINTAR' | 'BLOQUEADO_POR_CLIMA';

export interface ResultadoValidacionClima {
  estatus: EstatusValidacionClima;
  mensaje: string;
  detalles?: string[];
}

export interface LecturaClimaBitacora extends DatosClima {
  id: string;
  proyectoId: string;
  fechaHora: string;
  estatus: EstatusValidacionClima;
  mensaje: string;
  detalles?: string[];
  diferenciaSustratoRocio: number;
  inspector: string;
  areaPintura: string;
}


