import {
  DatosContratoEstimaciones,
  PiezaCorteSimple,
  ResultadoCorteSemanalMotor,
  ResultadoRitmoProduccion,
  ResultadoSimulacionFinanciera,
} from '../types';

/**
 * Motor Financiero y de Proyecciones de Obra - Vertex.RT
 * Implementación canónica de la clase MotorEstimaciones solicitada por el usuario.
 */
export class MotorEstimaciones {
  nombreProyecto: string;
  volumenTotal: number; // Ej. 150 (Ton o m2)
  tipoCobro: 'toneladas' | 'm2'; // "toneladas" o "m2"
  tarifaUnitaria: number; // Precio pactado
  fechaInicio: Date;
  fechaEntregaPactada: Date;

  constructor(datosContrato: DatosContratoEstimaciones) {
    this.nombreProyecto = datosContrato.nombre;
    this.volumenTotal = Number(datosContrato.volumenTotal) || 0;
    this.tipoCobro = datosContrato.tipoCobro === 'm2' ? 'm2' : 'toneladas';
    this.tarifaUnitaria = Number(datosContrato.tarifa) || 0;
    this.fechaInicio = new Date(datosContrato.fechaInicio);
    this.fechaEntregaPactada = new Date(datosContrato.fechaEntrega);
  }

  // 1. Calcular el dinero de las piezas liberadas en la semana
  calcularCorteSemanal(piezasLiberadas: PiezaCorteSimple[]): ResultadoCorteSemanalMotor {
    let acumuladoVolumen = 0;

    piezasLiberadas.forEach((pieza) => {
      const valor =
        this.tipoCobro === 'toneladas'
          ? Number(pieza.pesoTon || 0)
          : Number(pieza.areaM2 || 0);
      acumuladoVolumen += valor;
    });

    const montoTotalBruto = acumuladoVolumen * this.tarifaUnitaria;

    return {
      volumenProcesado: Number(acumuladoVolumen.toFixed(4)),
      unidad: this.tipoCobro,
      montoTotal: Number(montoTotalBruto.toFixed(2)),
      mensaje: `Estimación calculada con éxito para ${piezasLiberadas.length} elementos.`,
    };
  }

  // 2. Simulador Financiero "¿Qué tal si genero X cantidad?"
  simularIngresos(volumenSimulado: number): ResultadoSimulacionFinanciera {
    const vol = Number(volumenSimulado) || 0;
    const ingresoProyectado = vol * this.tarifaUnitaria;
    const porcentajeAvance =
      this.volumenTotal > 0 ? (vol / this.volumenTotal) * 100 : 0;

    return {
      ingresoEstimado: Number(ingresoProyectado.toFixed(2)),
      impactoContratoPorcentaje: porcentajeAvance.toFixed(2) + '%',
    };
  }

  // 3. IA de Ritmo de Entrega (Metas Semanales)
  analizarRitmoProduccion(
    volumenActualLiberado: number,
    fechaActual: Date = new Date()
  ): ResultadoRitmoProduccion {
    const msPorDia = 1000 * 60 * 60 * 24;
    const diasTotalesContrato =
      (this.fechaEntregaPactada.getTime() - this.fechaInicio.getTime()) / msPorDia;
    const semanasTotales = diasTotalesContrato / 7;

    const diasTranscurridos =
      (fechaActual.getTime() - this.fechaInicio.getTime()) / msPorDia;
    const semanasTranscurridas = diasTranscurridos / 7;

    const volumenRestante = this.volumenTotal - volumenActualLiberado;
    const semanasRestantes = semanasTotales - semanasTranscurridas;

    if (semanasRestantes <= 0) {
      return {
        estatus: 'ATRASADO_VENCIDO',
        mensaje: 'El plazo del contrato ha expirado.',
      };
    }

    const metaRequeridaPorSemana = volumenRestante / semanasRestantes;

    return {
      metaSemanalRequerida: metaRequeridaPorSemana.toFixed(2),
      unidadMedida: this.tipoCobro,
      semanasRestantesParaEntrega: semanasRestantes.toFixed(1),
      alerta: `Para entregar a tiempo el ${this.fechaEntregaPactada.toDateString()}, debes mantener un ritmo mínimo de ${metaRequeridaPorSemana.toFixed(
        2
      )} ${this.tipoCobro} por semana.`,
    };
  }
}
