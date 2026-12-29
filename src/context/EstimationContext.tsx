import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  DatosLoteMetalitek,
  EstimacionSemanal,
  EstatusPago,
  EstatusPieza,
  LoteMetalitekRecepcionado,
  MotorLog,
  Pieza,
  Proyecto,
  ResultadoEstimacionMotor,
  ResultadoRegistroLote,
  DatosClima,
  LecturaClimaBitacora,
  ResultadoValidacionClima,
} from '../types';
import {
  ESTIMACIONES_INICIALES,
  LOTES_METALITEK_INICIALES,
  PIEZAS_INICIALES,
  PROYECTOS_INICIALES,
  LECTURAS_CLIMA_INICIALES,
} from '../data/seedData';
import { ejecutarMotorEstimacion } from '../engine/estimatorEngine';
import { registrarLoteMetalitek } from '../engine/metalitekEngine';
import { validarClimaParaAplicacion } from '../engine/climaEngine';

interface ContextType {
  proyectos: Proyecto[];
  piezas: Pieza[];
  estimaciones: EstimacionSemanal[];
  lotesMetalitek: LoteMetalitekRecepcionado[];
  proyectoActivoId: string;
  proyectoActivo: Proyecto | undefined;
  setProyectoActivoId: (id: string) => void;
  // Motor central
  ejecutarCorteEstimacion: (
    proyectoId: string,
    listaPiezasLiberadas: string[],
    observaciones?: string
  ) => Promise<ResultadoEstimacionMotor>;
  // Gestión de proyectos
  guardarProyecto: (proyecto: Proyecto) => void;
  // Gestión de piezas
  guardarPieza: (pieza: Pieza) => void;
  actualizarEstatusPieza: (piezaId: string, nuevoEstatus: EstatusPieza) => void;
  liberarPiezas: (piezasIds: string[]) => void;
  // Gestión de estimaciones
  actualizarEstatusEstimacion: (
    estimacionId: string,
    nuevoEstatus: EstatusPago,
    aprobador?: string
  ) => void;
  eliminarEstimacion: (estimacionId: string) => void;
  // Módulo Metalitek vs Patio de Pintura
  registrarRecepcionMetalitek: (loteData: DatosLoteMetalitek) => ResultadoRegistroLote;
  desbloquearLoteNDT: (idLote: string, reporteUT: string) => void;
  avanzarProcesoPinturaLote: (
    idLote: string,
    nuevoProceso: LoteMetalitekRecepcionado['procesoActual']
  ) => void;
  // Módulo de Validación de Condiciones Ambientales
  lecturasClima: LecturaClimaBitacora[];
  registrarLecturaClima: (
    datos: DatosClima,
    areaPintura?: string,
    inspector?: string
  ) => ResultadoValidacionClima;
  eliminarLecturaClima: (id: string) => void;
  // Utilidades
  restablecerDatos: () => void;
  ultimosLogsMotor: MotorLog[];
  limpiarLogsMotor: () => void;
}

const EstimationContext = createContext<ContextType | undefined>(undefined);

const STORAGE_KEY_PROYECTOS = 'vertex_rt_proyectos_v1';
const STORAGE_KEY_PIEZAS = 'vertex_rt_piezas_v1';
const STORAGE_KEY_ESTIMACIONES = 'vertex_rt_estimaciones_v1';
const STORAGE_KEY_LOTES = 'vertex_rt_lotes_metalitek_v1';
const STORAGE_KEY_CLIMA = 'vertex_rt_clima_v1';
const STORAGE_KEY_ACTIVO = 'vertex_rt_activo_v1';

export const EstimationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [proyectos, setProyectos] = useState<Proyecto[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROYECTOS);
      return saved ? JSON.parse(saved) : PROYECTOS_INICIALES;
    } catch {
      return PROYECTOS_INICIALES;
    }
  });

  const [piezas, setPiezas] = useState<Pieza[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PIEZAS);
      return saved ? JSON.parse(saved) : PIEZAS_INICIALES;
    } catch {
      return PIEZAS_INICIALES;
    }
  });

  const [estimaciones, setEstimaciones] = useState<EstimacionSemanal[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ESTIMACIONES);
      return saved ? JSON.parse(saved) : ESTIMACIONES_INICIALES;
    } catch {
      return ESTIMACIONES_INICIALES;
    }
  });

  const [lotesMetalitek, setLotesMetalitek] = useState<
    LoteMetalitekRecepcionado[]
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOTES);
      return saved ? JSON.parse(saved) : LOTES_METALITEK_INICIALES;
    } catch {
      return LOTES_METALITEK_INICIALES;
    }
  });

  const [lecturasClima, setLecturasClima] = useState<LecturaClimaBitacora[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CLIMA);
      return saved ? JSON.parse(saved) : LECTURAS_CLIMA_INICIALES;
    } catch {
      return LECTURAS_CLIMA_INICIALES;
    }
  });

  const [proyectoActivoId, setProyectoActivoId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVO);
      return saved || 'PRJ-001';
    } catch {
      return 'PRJ-001';
    }
  });

  const [ultimosLogsMotor, setUltimosLogsMotor] = useState<MotorLog[]>([]);

  // Guardar en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROYECTOS, JSON.stringify(proyectos));
    } catch (e) {
      console.error(e);
    }
  }, [proyectos]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PIEZAS, JSON.stringify(piezas));
    } catch (e) {
      console.error(e);
    }
  }, [piezas]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_ESTIMACIONES,
        JSON.stringify(estimaciones)
      );
    } catch (e) {
      console.error(e);
    }
  }, [estimaciones]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_LOTES,
        JSON.stringify(lotesMetalitek)
      );
    } catch (e) {
      console.error(e);
    }
  }, [lotesMetalitek]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CLIMA,
        JSON.stringify(lecturasClima)
      );
    } catch (e) {
      console.error(e);
    }
  }, [lecturasClima]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVO, proyectoActivoId);
    } catch (e) {
      console.error(e);
    }
  }, [proyectoActivoId]);

  const proyectoActivo = useMemo(() => {
    return (
      proyectos.find((p) => p.id === proyectoActivoId) || proyectos[0]
    );
  }, [proyectos, proyectoActivoId]);

  /**
   * Ejecución asíncrona del Motor de Estimaciones que reproduce la función exacta del usuario
   */
  const ejecutarCorteEstimacion = async (
    proyectoId: string,
    listaPiezasLiberadas: string[],
    observaciones: string = ''
  ): Promise<ResultadoEstimacionMotor> => {
    const proyecto = proyectos.find((p) => p.id === proyectoId);
    if (!proyecto) {
      throw new Error(`Proyecto ${proyectoId} no encontrado en la base de datos.`);
    }

    // Calcular consecutivo de estimación para este proyecto
    const estimacionesPrevias = estimaciones.filter(
      (e) => e.proyectoId === proyectoId
    );
    const consecutivo = estimacionesPrevias.length + 1;

    // Ejecutar motor
    const resultado = ejecutarMotorEstimacion(
      proyecto,
      piezas,
      listaPiezasLiberadas,
      consecutivo,
      observaciones
    );

    // Guardar logs para la consola interactiva
    setUltimosLogsMotor(resultado.logs);

    // Actualizar piezas en estado y base de datos
    setPiezas((prevPiezas) => {
      const mapaNuevas = new Map(
        resultado.piezasActualizadas.map((p) => [p.id, p])
      );
      return prevPiezas.map((p) => mapaNuevas.get(p.id) || p);
    });

    // Guardar paquete de estimación semanal
    setEstimaciones((prev) => [resultado.nuevaEstimacion, ...prev]);

    return resultado;
  };

  const guardarProyecto = (proyectoActualizado: Proyecto) => {
    setProyectos((prev) => {
      const idx = prev.findIndex((p) => p.id === proyectoActualizado.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = proyectoActualizado;
        return next;
      }
      return [...prev, proyectoActualizado];
    });
  };

  const guardarPieza = (nuevaPieza: Pieza) => {
    setPiezas((prev) => {
      const idx = prev.findIndex((p) => p.id === nuevaPieza.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = nuevaPieza;
        return next;
      }
      return [...prev, nuevaPieza];
    });
  };

  const actualizarEstatusPieza = (
    piezaId: string,
    nuevoEstatus: EstatusPieza
  ) => {
    setPiezas((prev) =>
      prev.map((p) => {
        if (p.id === piezaId) {
          const res = { ...p, estatus: nuevoEstatus };
          if (nuevoEstatus === 'LIBERADA') {
            res.fechaLiberacion = new Date().toISOString().split('T')[0];
            res.inspectorLiberacion = 'Ing. Residente de Control de Calidad';
          }
          if (nuevoEstatus !== 'ESTIMADO_EN_CORTE') {
            delete res.estimacionId;
          }
          return res;
        }
        return p;
      })
    );
  };

  const liberarPiezas = (piezasIds: string[]) => {
    const setIds = new Set(piezasIds);
    const hoy = new Date().toISOString().split('T')[0];
    setPiezas((prev) =>
      prev.map((p) => {
        if (setIds.has(p.id)) {
          return {
            ...p,
            estatus: 'LIBERADA',
            fechaLiberacion: hoy,
            inspectorLiberacion: 'Ing. Residente de Control de Calidad',
          };
        }
        return p;
      })
    );
  };

  const actualizarEstatusEstimacion = (
    estimacionId: string,
    nuevoEstatus: EstatusPago,
    aprobador?: string
  ) => {
    setEstimaciones((prev) =>
      prev.map((e) => {
        if (e.id === estimacionId) {
          return {
            ...e,
            estatusPago: nuevoEstatus,
            aprobadoPor: aprobador || e.aprobadoPor || 'Residente de Obra / Supervisión',
            fechaAprobacion:
              nuevoEstatus === 'APROBADA' || nuevoEstatus === 'PAGADA'
                ? new Date().toISOString().split('T')[0]
                : e.fechaAprobacion,
          };
        }
        return e;
      })
    );
  };

  const eliminarEstimacion = (estimacionId: string) => {
    const est = estimaciones.find((e) => e.id === estimacionId);
    if (!est) return;

    // Liberar las piezas para que puedan volver a ser estimadas si se cancela la estimación
    const piezasLiberar = new Set(est.piezasIncluidas);
    setPiezas((prev) =>
      prev.map((p) => {
        if (piezasLiberar.has(p.id)) {
          return {
            ...p,
            estatus: 'LIBERADA',
            estimacionId: undefined,
          };
        }
        return p;
      })
    );

    setEstimaciones((prev) => prev.filter((e) => e.id !== estimacionId));
  };

  const registrarRecepcionMetalitek = (
    loteData: DatosLoteMetalitek
  ): ResultadoRegistroLote => {
    const resultado = registrarLoteMetalitek(loteData);

    const nuevoLote: LoteMetalitekRecepcionado = {
      ...loteData,
      estatusRecepcion: resultado.estatus,
      diasRetrasoPlanta: resultado.diasRetrasoPlanta ?? 0,
      mensajeRecepcion: resultado.mensaje || resultado.alerta || '',
      fechaRegistro: new Date().toISOString(),
      recibidoPor: 'Ing. Supervisor Patio de Pintura',
      procesoActual:
        resultado.estatus === 'BLOQUEADO'
          ? 'RECHAZADO_NDT'
          : 'SANDBLAST_PENDIENTE',
    };

    setLotesMetalitek((prev) => {
      const idx = prev.findIndex((l) => l.idLote === loteData.idLote);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = nuevoLote;
        return next;
      }
      return [nuevoLote, ...prev];
    });

    return resultado;
  };

  const desbloquearLoteNDT = (idLote: string, reporteUT: string) => {
    setLotesMetalitek((prev) =>
      prev.map((lote) => {
        if (lote.idLote === idLote) {
          return {
            ...lote,
            liberadoNDT: true,
            reporteUTNumero: reporteUT,
            estatusRecepcion: 'RECIBIDO_CON_RESERVA',
            mensajeRecepcion:
              '✅ Lote desbloqueado tras validación NDT/UT. Autorizado para sandblast y pintura.',
            procesoActual: 'SANDBLAST_PENDIENTE',
          };
        }
        return lote;
      })
    );
  };

  const avanzarProcesoPinturaLote = (
    idLote: string,
    nuevoProceso: LoteMetalitekRecepcionado['procesoActual']
  ) => {
    setLotesMetalitek((prev) =>
      prev.map((lote) => {
        if (lote.idLote === idLote) {
          // Si termina pintura, liberar las piezas para estimación
          if (nuevoProceso === 'PINTURA_TERMINADA') {
            liberarPiezas(lote.piezas);
          }
          return {
            ...lote,
            procesoActual: nuevoProceso,
          };
        }
        return lote;
      })
    );
  };

  /**
   * Registro y validación ambiental bajo norma SSPC / ISO 8502-4
   */
  const registrarLecturaClima = (
    datos: DatosClima,
    areaPintura: string = 'Patio de Pintura - Bahía Principal',
    inspector: string = 'Inspector de Control de Calidad'
  ): ResultadoValidacionClima => {
    const validacion = validarClimaParaAplicacion(datos);
    const diff = datos.temperaturaSustrato - datos.puntoRocio;

    const nuevaLectura: LecturaClimaBitacora = {
      id: `CLM-${Date.now().toString(36).toUpperCase()}`,
      proyectoId: proyectoActivoId,
      fechaHora: new Date().toISOString(),
      temperaturaAmbiente: datos.temperaturaAmbiente,
      temperaturaSustrato: datos.temperaturaSustrato,
      humedadRelativa: datos.humedadRelativa,
      puntoRocio: datos.puntoRocio,
      diferenciaSustratoRocio: Math.round(diff * 10) / 10,
      estatus: validacion.estatus,
      mensaje: validacion.mensaje,
      detalles: validacion.detalles,
      inspector,
      areaPintura,
    };

    setLecturasClima((prev) => [nuevaLectura, ...prev]);

    // Registrar en bitácora de logs
    const nuevoLog: MotorLog = {
      timestamp: new Date().toLocaleTimeString('es-MX'),
      tipo: validacion.estatus === 'APROBADO_PARA_PINTAR' ? 'success' : 'error',
      mensaje: `[CLIMA SSPC]: ${validacion.mensaje} (Amb: ${datos.temperaturaAmbiente}°C, Acero: ${datos.temperaturaSustrato}°C, HR: ${datos.humedadRelativa}%, Rocío: ${datos.puntoRocio}°C, ΔT: ${diff.toFixed(1)}°C)`,
    };
    setUltimosLogsMotor((prev) => [nuevoLog, ...prev.slice(0, 19)]);

    return validacion;
  };

  const eliminarLecturaClima = (id: string) => {
    setLecturasClima((prev) => prev.filter((l) => l.id !== id));
  };

  const restablecerDatos = () => {
    setProyectos(PROYECTOS_INICIALES);
    setPiezas(PIEZAS_INICIALES);
    setEstimaciones(ESTIMACIONES_INICIALES);
    setLotesMetalitek(LOTES_METALITEK_INICIALES);
    setLecturasClima(LECTURAS_CLIMA_INICIALES);
    setProyectoActivoId('PRJ-001');
    setUltimosLogsMotor([]);
    localStorage.removeItem(STORAGE_KEY_PROYECTOS);
    localStorage.removeItem(STORAGE_KEY_PIEZAS);
    localStorage.removeItem(STORAGE_KEY_ESTIMACIONES);
    localStorage.removeItem(STORAGE_KEY_LOTES);
    localStorage.removeItem(STORAGE_KEY_CLIMA);
    localStorage.removeItem(STORAGE_KEY_ACTIVO);
  };

  const limpiarLogsMotor = () => {
    setUltimosLogsMotor([]);
  };

  return (
    <EstimationContext.Provider
      value={{
        proyectos,
        piezas,
        estimaciones,
        lotesMetalitek,
        lecturasClima,
        proyectoActivoId,
        proyectoActivo,
        setProyectoActivoId,
        ejecutarCorteEstimacion,
        guardarProyecto,
        guardarPieza,
        actualizarEstatusPieza,
        liberarPiezas,
        actualizarEstatusEstimacion,
        eliminarEstimacion,
        registrarRecepcionMetalitek,
        desbloquearLoteNDT,
        avanzarProcesoPinturaLote,
        registrarLecturaClima,
        eliminarLecturaClima,
        restablecerDatos,
        ultimosLogsMotor,
        limpiarLogsMotor,
      }}
    >
      {children}
    </EstimationContext.Provider>
  );
};

export const useEstimation = () => {
  const context = useContext(EstimationContext);
  if (!context) {
    throw new Error('useEstimation debe ser utilizado dentro de un EstimationProvider');
  }
  return context;
};
