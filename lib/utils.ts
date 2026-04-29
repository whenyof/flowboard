import { formatDistanceToNow, format, isAfter, isBefore, addDays, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Tarea, FiltrosActivos, OrdenConfig, EstadoTarea, PrioridadTarea } from './types'

export function fechaRelativa(fecha: string): string {
  return formatDistanceToNow(new Date(fecha), { addSuffix: true, locale: es })
}

export function formatearFecha(fecha: string): string {
  return format(new Date(fecha), 'd MMM yyyy', { locale: es })
}

export function formatearFechaCorta(fecha: string): string {
  return format(new Date(fecha), 'd MMM', { locale: es })
}

export function estaVencida(fechaLimite: string | null): boolean {
  if (!fechaLimite) return false
  return isBefore(new Date(fechaLimite), startOfDay(new Date()))
}

export function proximaAVencer(fechaLimite: string | null, dias = 3): boolean {
  if (!fechaLimite) return false
  const limite = new Date(fechaLimite)
  const hoy = new Date()
  return !isBefore(limite, hoy) && isBefore(limite, addDays(hoy, dias))
}

export const PRIORIDAD_ORDEN: Record<PrioridadTarea, number> = {
  urgente: 0,
  alta: 1,
  media: 2,
  baja: 3,
}

export const ESTADO_ORDEN: Record<EstadoTarea, number> = {
  en_progreso: 0,
  en_revision: 1,
  pendiente: 2,
  backlog: 3,
  completada: 4,
  cancelada: 5,
}

export function filtrarTareas(tareas: Tarea[], filtros: FiltrosActivos): Tarea[] {
  return tareas.filter(tarea => {
    if (filtros.estados.length > 0 && !filtros.estados.includes(tarea.estado)) return false
    if (filtros.prioridades.length > 0 && !filtros.prioridades.includes(tarea.prioridad)) return false
    if (filtros.asignados.length > 0) {
      if (tarea.asignadoA === null || !filtros.asignados.includes(tarea.asignadoA)) return false
    }
    if (filtros.etiquetas.length > 0) {
      if (!filtros.etiquetas.some(e => tarea.etiquetas.includes(e))) return false
    }
    if (filtros.fechaLimite) {
      const hoy = new Date()
      switch (filtros.fechaLimite) {
        case 'vencidas':
          if (!tarea.fechaLimite || !isBefore(new Date(tarea.fechaLimite), startOfDay(hoy))) return false
          break
        case 'semana':
          if (!tarea.fechaLimite) return false
          if (!isAfter(new Date(tarea.fechaLimite), endOfDay(hoy))) return false
          if (!isBefore(new Date(tarea.fechaLimite), endOfWeek(hoy, { locale: es }))) return false
          break
        case 'mes':
          if (!tarea.fechaLimite) return false
          if (!isAfter(new Date(tarea.fechaLimite), endOfDay(hoy))) return false
          if (!isBefore(new Date(tarea.fechaLimite), endOfMonth(hoy))) return false
          break
        case 'sin_fecha':
          if (tarea.fechaLimite !== null) return false
          break
      }
    }
    return true
  })
}

export function ordenarTareas(tareas: Tarea[], orden: OrdenConfig): Tarea[] {
  return [...tareas].sort((a, b) => {
    let valorA: string | number
    let valorB: string | number
    switch (orden.campo) {
      case 'titulo':
        valorA = a.titulo.toLowerCase()
        valorB = b.titulo.toLowerCase()
        break
      case 'prioridad':
        valorA = PRIORIDAD_ORDEN[a.prioridad]
        valorB = PRIORIDAD_ORDEN[b.prioridad]
        break
      case 'fechaLimite':
        valorA = a.fechaLimite ? new Date(a.fechaLimite).getTime() : Infinity
        valorB = b.fechaLimite ? new Date(b.fechaLimite).getTime() : Infinity
        break
      case 'fechaCreacion':
        valorA = new Date(a.fechaCreacion).getTime()
        valorB = new Date(b.fechaCreacion).getTime()
        break
      default:
        valorA = a.orden
        valorB = b.orden
    }
    if (valorA < valorB) return orden.direccion === 'asc' ? -1 : 1
    if (valorA > valorB) return orden.direccion === 'asc' ? 1 : -1
    return 0
  })
}

export function calcularProgreso(tareas: Tarea[]): number {
  if (tareas.length === 0) return 0
  const completadas = tareas.filter(t => t.estado === 'completada').length
  return Math.round((completadas / tareas.length) * 100)
}

export function calcularProgresoSubtareas(subtareas: Tarea['subtareas']): number {
  if (subtareas.length === 0) return 0
  const completadas = subtareas.filter(s => s.completada).length
  return Math.round((completadas / subtareas.length) * 100)
}

export function generarId(): string {
  return Math.random().toString(36).slice(2, 9)
}

export function generarIdTarea(tareas: Tarea[]): string {
  const max = tareas.reduce((acc, t) => {
    const num = parseInt(t.id.replace('FB-', ''), 10)
    return isNaN(num) ? acc : Math.max(acc, num)
  }, 0)
  return `FB-${String(max + 1).padStart(3, '0')}`
}

export const ETIQUETA_ESTADO: Record<EstadoTarea, string> = {
  backlog: 'Backlog',
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  en_revision: 'En revisión',
  completada: 'Completada',
  cancelada: 'Cancelada',
}

export const ETIQUETA_PRIORIDAD: Record<PrioridadTarea, string> = {
  urgente: 'Urgente',
  alta: 'Alta',
  media: 'Media',
  baja: 'Baja',
}

export const COLOR_ESTADO: Record<EstadoTarea, string> = {
  backlog: '#6B7280',
  pendiente: '#6B7280',
  en_progreso: '#3B82F6',
  en_revision: '#F59E0B',
  completada: '#22C55E',
  cancelada: '#EF4444',
}

export const COLOR_PRIORIDAD: Record<PrioridadTarea, string> = {
  urgente: '#EF4444',
  alta: '#F59E0B',
  media: '#3B82F6',
  baja: '#6B7280',
}

export function buscarTareas(tareas: Tarea[], query: string): Tarea[] {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  return tareas.filter(t =>
    t.titulo.toLowerCase().includes(q) ||
    t.descripcion.toLowerCase().includes(q) ||
    t.id.toLowerCase().includes(q)
  ).slice(0, 8)
}

export function tareasEnSemana(tareas: Tarea[]): Tarea[] {
  const hoy = new Date()
  const inicio = startOfWeek(hoy, { locale: es })
  const fin = endOfWeek(hoy, { locale: es })
  return tareas.filter(t => {
    if (!t.fechaLimite) return false
    const fecha = new Date(t.fechaLimite)
    return !isBefore(fecha, inicio) && !isAfter(fecha, fin)
  })
}

export function tareasPorMes(tareas: Tarea[], year: number, month: number): Tarea[] {
  return tareas.filter(t => {
    if (!t.fechaLimite) return false
    const fecha = new Date(t.fechaLimite)
    return fecha.getFullYear() === year && fecha.getMonth() === month
  })
}
