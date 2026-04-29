'use client'

import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react'
import type { Tarea, Proyecto, FiltrosActivos, OrdenConfig, AgrupacionLista, ToastItem, TipoToast, EstadoTarea } from '@/lib/types'
import { TAREAS_INICIALES, PROYECTOS_INICIALES, ETIQUETAS, EQUIPO, USUARIO_ACTUAL } from '@/lib/data'
import { generarId, generarIdTarea, calcularProgreso, filtrarTareas, ordenarTareas } from '@/lib/utils'

interface AppState {
  tareas: Tarea[]
  proyectos: Proyecto[]
  tareaSeleccionada: Tarea | null
  modalTareaAbierto: boolean
  busquedaAbierta: boolean
  filtros: FiltrosActivos
  orden: OrdenConfig
  agrupacion: AgrupacionLista
  toasts: ToastItem[]
  sidebarColapsado: boolean
  filtrosVisibles: boolean
}

type Accion =
  | { type: 'SET_TAREAS'; payload: Tarea[] }
  | { type: 'CREAR_TAREA'; payload: Tarea }
  | { type: 'ACTUALIZAR_TAREA'; payload: { id: string; cambios: Partial<Tarea> } }
  | { type: 'ELIMINAR_TAREA'; payload: string }
  | { type: 'MOVER_TAREA'; payload: { id: string; nuevoEstado: EstadoTarea; nuevoOrden: number } }
  | { type: 'REORDENAR_EN_COLUMNA'; payload: { columna: EstadoTarea; ids: string[]; proyectoId: string } }
  | { type: 'SELECCIONAR_TAREA'; payload: Tarea | null }
  | { type: 'TOGGLE_MODAL_TAREA' }
  | { type: 'SET_MODAL_TAREA'; payload: boolean }
  | { type: 'TOGGLE_BUSQUEDA' }
  | { type: 'SET_BUSQUEDA'; payload: boolean }
  | { type: 'SET_FILTROS'; payload: FiltrosActivos }
  | { type: 'SET_ORDEN'; payload: OrdenConfig }
  | { type: 'SET_AGRUPACION'; payload: AgrupacionLista }
  | { type: 'ADD_TOAST'; payload: ToastItem }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'TOGGLE_FILTROS' }
  | { type: 'ACTUALIZAR_PROYECTO'; payload: { id: string; cambios: Partial<Proyecto> } }

const filtrosVacios: FiltrosActivos = {
  estados: [],
  prioridades: [],
  asignados: [],
  etiquetas: [],
  fechaLimite: null,
}

const estadoInicial: AppState = {
  tareas: TAREAS_INICIALES,
  proyectos: PROYECTOS_INICIALES,
  tareaSeleccionada: null,
  modalTareaAbierto: false,
  busquedaAbierta: false,
  filtros: filtrosVacios,
  orden: { campo: 'fechaCreacion', direccion: 'desc' },
  agrupacion: 'ninguno',
  toasts: [],
  sidebarColapsado: false,
  filtrosVisibles: false,
}

function recalcularProgreso(tareas: Tarea[], proyectos: Proyecto[]): Proyecto[] {
  return proyectos.map(p => ({
    ...p,
    progreso: calcularProgreso(tareas.filter(t => t.proyectoId === p.id)),
  }))
}

function reducer(state: AppState, accion: Accion): AppState {
  switch (accion.type) {
    case 'SET_TAREAS':
      return { ...state, tareas: accion.payload, proyectos: recalcularProgreso(accion.payload, state.proyectos) }

    case 'CREAR_TAREA': {
      const nuevasTareas = [...state.tareas, accion.payload]
      return {
        ...state,
        tareas: nuevasTareas,
        proyectos: recalcularProgreso(nuevasTareas, state.proyectos),
      }
    }

    case 'ACTUALIZAR_TAREA': {
      const nuevasTareas = state.tareas.map(t =>
        t.id === accion.payload.id ? { ...t, ...accion.payload.cambios } : t
      )
      return {
        ...state,
        tareas: nuevasTareas,
        proyectos: recalcularProgreso(nuevasTareas, state.proyectos),
        tareaSeleccionada: state.tareaSeleccionada?.id === accion.payload.id
          ? { ...state.tareaSeleccionada, ...accion.payload.cambios }
          : state.tareaSeleccionada,
      }
    }

    case 'ELIMINAR_TAREA': {
      const nuevasTareas = state.tareas.filter(t => t.id !== accion.payload)
      return {
        ...state,
        tareas: nuevasTareas,
        proyectos: recalcularProgreso(nuevasTareas, state.proyectos),
        tareaSeleccionada: state.tareaSeleccionada?.id === accion.payload ? null : state.tareaSeleccionada,
      }
    }

    case 'MOVER_TAREA': {
      const nuevasTareas = state.tareas.map(t =>
        t.id === accion.payload.id
          ? { ...t, estado: accion.payload.nuevoEstado, orden: accion.payload.nuevoOrden }
          : t
      )
      return {
        ...state,
        tareas: nuevasTareas,
        proyectos: recalcularProgreso(nuevasTareas, state.proyectos),
        tareaSeleccionada: state.tareaSeleccionada?.id === accion.payload.id
          ? { ...state.tareaSeleccionada, estado: accion.payload.nuevoEstado }
          : state.tareaSeleccionada,
      }
    }

    case 'REORDENAR_EN_COLUMNA': {
      const { columna, ids, proyectoId } = accion.payload
      const nuevasTareas = state.tareas.map(t => {
        const idx = ids.indexOf(t.id)
        if (idx !== -1 && t.estado === columna && t.proyectoId === proyectoId) {
          return { ...t, orden: idx }
        }
        return t
      })
      return { ...state, tareas: nuevasTareas }
    }

    case 'SELECCIONAR_TAREA':
      return { ...state, tareaSeleccionada: accion.payload }

    case 'TOGGLE_MODAL_TAREA':
      return { ...state, modalTareaAbierto: !state.modalTareaAbierto }

    case 'SET_MODAL_TAREA':
      return { ...state, modalTareaAbierto: accion.payload }

    case 'TOGGLE_BUSQUEDA':
      return { ...state, busquedaAbierta: !state.busquedaAbierta }

    case 'SET_BUSQUEDA':
      return { ...state, busquedaAbierta: accion.payload }

    case 'SET_FILTROS':
      return { ...state, filtros: accion.payload }

    case 'SET_ORDEN':
      return { ...state, orden: accion.payload }

    case 'SET_AGRUPACION':
      return { ...state, agrupacion: accion.payload }

    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts.slice(-2), accion.payload] }

    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== accion.payload) }

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarColapsado: !state.sidebarColapsado }

    case 'TOGGLE_FILTROS':
      return { ...state, filtrosVisibles: !state.filtrosVisibles }

    case 'ACTUALIZAR_PROYECTO':
      return {
        ...state,
        proyectos: state.proyectos.map(p =>
          p.id === accion.payload.id ? { ...p, ...accion.payload.cambios } : p
        ),
      }

    default:
      return state
  }
}

interface ProjectContextValue {
  state: AppState
  equipo: typeof EQUIPO
  etiquetas: typeof ETIQUETAS
  usuarioActual: typeof USUARIO_ACTUAL
  // Acciones tareas
  crearTarea: (datos: Omit<Tarea, 'id' | 'fechaCreacion' | 'orden' | 'subtareas' | 'comentarios' | 'actividad' | 'adjuntos'> & Partial<Pick<Tarea, 'subtareas' | 'comentarios' | 'actividad' | 'adjuntos'>>) => Tarea
  actualizarTarea: (id: string, cambios: Partial<Tarea>) => void
  eliminarTarea: (id: string) => void
  moverTarea: (id: string, nuevoEstado: EstadoTarea) => void
  reordenarColumna: (columna: EstadoTarea, ids: string[], proyectoId: string) => void
  seleccionarTarea: (tarea: Tarea | null) => void
  // UI
  abrirModalTarea: () => void
  cerrarModalTarea: () => void
  abrirBusqueda: () => void
  cerrarBusqueda: () => void
  toggleSidebar: () => void
  toggleFiltros: () => void
  setFiltros: (filtros: FiltrosActivos) => void
  limpiarFiltros: () => void
  setOrden: (orden: OrdenConfig) => void
  setAgrupacion: (ag: AgrupacionLista) => void
  // Toast
  mostrarToast: (tipo: TipoToast, mensaje: string) => void
  ocultarToast: (id: string) => void
  // Helpers memoizados
  tareasPorProyecto: (proyectoId: string) => Tarea[]
  tareasFiltradas: (proyectoId: string) => Tarea[]
  tareasPorEstado: (proyectoId: string, estado: EstadoTarea) => Tarea[]
  hayFiltrosActivos: boolean
}

const ProjectContext = createContext<ProjectContextValue | null>(null)

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, estadoInicial)

  const crearTarea = useCallback((datos: Parameters<ProjectContextValue['crearTarea']>[0]): Tarea => {
    const tareasExistentes = state.tareas
    const tareasEnEstado = tareasExistentes.filter(t => t.proyectoId === datos.proyectoId && t.estado === datos.estado)
    const nuevaTarea: Tarea = {
      ...datos,
      id: generarIdTarea(tareasExistentes),
      fechaCreacion: new Date().toISOString(),
      orden: tareasEnEstado.length,
      subtareas: datos.subtareas ?? [],
      comentarios: datos.comentarios ?? [],
      actividad: datos.actividad ?? [],
      adjuntos: datos.adjuntos ?? 0,
    }
    dispatch({ type: 'CREAR_TAREA', payload: nuevaTarea })
    return nuevaTarea
  }, [state.tareas])

  const actualizarTarea = useCallback((id: string, cambios: Partial<Tarea>) => {
    dispatch({ type: 'ACTUALIZAR_TAREA', payload: { id, cambios } })
  }, [])

  const eliminarTarea = useCallback((id: string) => {
    dispatch({ type: 'ELIMINAR_TAREA', payload: id })
  }, [])

  const moverTarea = useCallback((id: string, nuevoEstado: EstadoTarea) => {
    const tarea = state.tareas.find(t => t.id === id)
    if (!tarea) return
    const tareasEnDestino = state.tareas.filter(t => t.proyectoId === tarea.proyectoId && t.estado === nuevoEstado)
    dispatch({ type: 'MOVER_TAREA', payload: { id, nuevoEstado, nuevoOrden: tareasEnDestino.length } })
  }, [state.tareas])

  const reordenarColumna = useCallback((columna: EstadoTarea, ids: string[], proyectoId: string) => {
    dispatch({ type: 'REORDENAR_EN_COLUMNA', payload: { columna, ids, proyectoId } })
  }, [])

  const seleccionarTarea = useCallback((tarea: Tarea | null) => {
    dispatch({ type: 'SELECCIONAR_TAREA', payload: tarea })
  }, [])

  const abrirModalTarea = useCallback(() => dispatch({ type: 'SET_MODAL_TAREA', payload: true }), [])
  const cerrarModalTarea = useCallback(() => dispatch({ type: 'SET_MODAL_TAREA', payload: false }), [])
  const abrirBusqueda = useCallback(() => dispatch({ type: 'SET_BUSQUEDA', payload: true }), [])
  const cerrarBusqueda = useCallback(() => dispatch({ type: 'SET_BUSQUEDA', payload: false }), [])
  const toggleSidebar = useCallback(() => dispatch({ type: 'TOGGLE_SIDEBAR' }), [])
  const toggleFiltros = useCallback(() => dispatch({ type: 'TOGGLE_FILTROS' }), [])
  const setFiltros = useCallback((filtros: FiltrosActivos) => dispatch({ type: 'SET_FILTROS', payload: filtros }), [])
  const limpiarFiltros = useCallback(() => dispatch({ type: 'SET_FILTROS', payload: filtrosVacios }), [])
  const setOrden = useCallback((orden: OrdenConfig) => dispatch({ type: 'SET_ORDEN', payload: orden }), [])
  const setAgrupacion = useCallback((ag: AgrupacionLista) => dispatch({ type: 'SET_AGRUPACION', payload: ag }), [])

  const mostrarToast = useCallback((tipo: TipoToast, mensaje: string) => {
    const id = generarId()
    dispatch({ type: 'ADD_TOAST', payload: { id, tipo, mensaje } })
    setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: id }), 3500)
  }, [])

  const ocultarToast = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id })
  }, [])

  const tareasPorProyecto = useCallback((proyectoId: string) =>
    state.tareas.filter(t => t.proyectoId === proyectoId),
    [state.tareas]
  )

  const tareasFiltradas = useCallback((proyectoId: string) => {
    const base = state.tareas.filter(t => t.proyectoId === proyectoId)
    const filtradas = filtrarTareas(base, state.filtros)
    return ordenarTareas(filtradas, state.orden)
  }, [state.tareas, state.filtros, state.orden])

  const tareasPorEstado = useCallback((proyectoId: string, estado: EstadoTarea) => {
    const filtradas = tareasFiltradas(proyectoId)
    return filtradas.filter(t => t.estado === estado).sort((a, b) => a.orden - b.orden)
  }, [tareasFiltradas])

  const hayFiltrosActivos = useMemo(() => (
    state.filtros.estados.length > 0 ||
    state.filtros.prioridades.length > 0 ||
    state.filtros.asignados.length > 0 ||
    state.filtros.etiquetas.length > 0 ||
    state.filtros.fechaLimite !== null
  ), [state.filtros])

  const value: ProjectContextValue = {
    state,
    equipo: EQUIPO,
    etiquetas: ETIQUETAS,
    usuarioActual: USUARIO_ACTUAL,
    crearTarea,
    actualizarTarea,
    eliminarTarea,
    moverTarea,
    reordenarColumna,
    seleccionarTarea,
    abrirModalTarea,
    cerrarModalTarea,
    abrirBusqueda,
    cerrarBusqueda,
    toggleSidebar,
    toggleFiltros,
    setFiltros,
    limpiarFiltros,
    setOrden,
    setAgrupacion,
    mostrarToast,
    ocultarToast,
    tareasPorProyecto,
    tareasFiltradas,
    tareasPorEstado,
    hayFiltrosActivos,
  }

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
}

export function useProject() {
  const ctx = useContext(ProjectContext)
  if (!ctx) throw new Error('useProject debe usarse dentro de ProjectProvider')
  return ctx
}
