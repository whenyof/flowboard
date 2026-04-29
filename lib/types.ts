export type EstadoTarea =
  | 'backlog'
  | 'pendiente'
  | 'en_progreso'
  | 'en_revision'
  | 'completada'
  | 'cancelada'

export type PrioridadTarea = 'urgente' | 'alta' | 'media' | 'baja'

export type EstadoProyecto = 'activo' | 'planificado' | 'pausado' | 'completado'

export interface Subtarea {
  id: string
  titulo: string
  completada: boolean
}

export interface Comentario {
  id: string
  autorId: string
  texto: string
  fecha: string
}

export interface ActividadItem {
  id: string
  autorId: string
  accion: string
  fecha: string
  color: string
}

export interface Tarea {
  id: string
  titulo: string
  descripcion: string
  proyectoId: string
  estado: EstadoTarea
  prioridad: PrioridadTarea
  asignadoA: string | null
  etiquetas: string[]
  fechaCreacion: string
  fechaLimite: string | null
  estimacionHoras: number | null
  subtareas: Subtarea[]
  comentarios: Comentario[]
  actividad: ActividadItem[]
  adjuntos: number
  orden: number
}

export interface Proyecto {
  id: string
  nombre: string
  descripcion: string
  color: string
  icono: string
  estado: EstadoProyecto
  progreso: number
  fechaInicio: string
  fechaLimite: string
  miembros: string[]
}

export interface Usuario {
  id: string
  nombre: string
  email: string
  rol: string
  avatar: string
  color: string
}

export interface Etiqueta {
  id: string
  nombre: string
  color: string
}

export type TipoToast = 'exito' | 'info' | 'warning' | 'error'

export interface ToastItem {
  id: string
  tipo: TipoToast
  mensaje: string
}

export type OrdenCampo = 'fechaCreacion' | 'fechaLimite' | 'prioridad' | 'titulo'
export type OrdenDireccion = 'asc' | 'desc'

export type AgrupacionLista = 'estado' | 'prioridad' | 'asignado' | 'etiqueta' | 'ninguno'

export interface FiltrosActivos {
  estados: EstadoTarea[]
  prioridades: PrioridadTarea[]
  asignados: string[]
  etiquetas: string[]
  fechaLimite: 'vencidas' | 'semana' | 'mes' | 'sin_fecha' | null
}

export interface OrdenConfig {
  campo: OrdenCampo
  direccion: OrdenDireccion
}
