'use client'

import { useRef, useLayoutEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Filter, ArrowUpDown, Plus, X, ChevronRight } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { FilterBar } from '@/components/shared/FilterBar'
import { ETIQUETA_ESTADO, ETIQUETA_PRIORIDAD, COLOR_ESTADO, COLOR_PRIORIDAD } from '@/lib/utils'

interface HeaderProps {
  proyectoId?: string
}

const VISTAS = [
  { key: 'tablero', label: 'Tablero', shortcut: '1' },
  { key: 'lista', label: 'Lista', shortcut: '2' },
  { key: 'calendario', label: 'Calendario', shortcut: '3' },
  { key: 'timeline', label: 'Timeline', shortcut: '4' },
]

export function Header({ proyectoId }: HeaderProps) {
  const { state, abrirModalTarea, toggleFiltros, hayFiltrosActivos, setFiltros, limpiarFiltros } = useProject()
  const pathname = usePathname()
  const tabRefs = useRef<Record<string, HTMLElement | null>>({})
  const [underline, setUnderline] = useState({ left: 0, width: 0 })

  const vistaActual = VISTAS.find(v => pathname.endsWith(v.key)) ?? VISTAS[0]
  const proyecto = proyectoId ? state.proyectos.find(p => p.id === proyectoId) : null

  useLayoutEffect(() => {
    const el = tabRefs.current[vistaActual.key]
    if (el) {
      setUnderline({ left: el.offsetLeft, width: el.offsetWidth })
    }
  }, [vistaActual.key, pathname])

  function removeEstado(estado: string) {
    setFiltros({ ...state.filtros, estados: state.filtros.estados.filter(e => e !== estado) as typeof state.filtros.estados })
  }
  function removePrioridad(p: string) {
    setFiltros({ ...state.filtros, prioridades: state.filtros.prioridades.filter(x => x !== p) as typeof state.filtros.prioridades })
  }
  function removeFechaLimite() {
    setFiltros({ ...state.filtros, fechaLimite: null })
  }

  const ETIQUETA_FECHA: Record<string, string> = {
    vencidas: 'Vencidas',
    semana: 'Esta semana',
    mes: 'Este mes',
    sin_fecha: 'Sin fecha',
  }

  return (
    <div className="shrink-0" style={{ borderBottom: '1px solid #27272A', backgroundColor: '#09090B' }}>
      {/* Fila principal */}
      <div className="h-14 flex items-center gap-4 px-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
          {proyecto ? (
            <>
              <span className="text-[#52525B]">
                <span
                  className="inline-block w-2 h-2 rounded-full mr-1.5"
                  style={{ backgroundColor: proyecto.color }}
                />
                {proyecto.nombre}
              </span>
              <ChevronRight size={12} className="text-[#3F3F46] shrink-0" />
              <span className="text-[#FAFAFA] font-medium">{vistaActual.label}</span>
            </>
          ) : (
            <span className="text-[#FAFAFA] font-semibold">Dashboard</span>
          )}
        </div>

        {/* Acciones derecha */}
        <div className="flex items-center gap-2">
          {/* Filtros activos como pills */}
          {hayFiltrosActivos && (
            <div className="flex items-center gap-1.5 flex-wrap max-w-xs">
              {state.filtros.estados.map(e => (
                <span key={e} className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full font-medium"
                  style={{ backgroundColor: `${COLOR_ESTADO[e]}18`, color: COLOR_ESTADO[e], border: `1px solid ${COLOR_ESTADO[e]}30` }}>
                  {ETIQUETA_ESTADO[e]}
                  <button onClick={() => removeEstado(e)}><X size={10} /></button>
                </span>
              ))}
              {state.filtros.prioridades.map(p => (
                <span key={p} className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full font-medium"
                  style={{ backgroundColor: `${COLOR_PRIORIDAD[p]}18`, color: COLOR_PRIORIDAD[p], border: `1px solid ${COLOR_PRIORIDAD[p]}30` }}>
                  {ETIQUETA_PRIORIDAD[p]}
                  <button onClick={() => removePrioridad(p)}><X size={10} /></button>
                </span>
              ))}
              {state.filtros.fechaLimite && (
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full font-medium"
                  style={{ backgroundColor: '#818CF818', color: '#818CF8', border: '1px solid #818CF830' }}>
                  {ETIQUETA_FECHA[state.filtros.fechaLimite]}
                  <button onClick={removeFechaLimite}><X size={10} /></button>
                </span>
              )}
              <button onClick={limpiarFiltros} className="text-[10px] text-[#52525B] hover:text-[#A1A1AA] transition-colors">
                Limpiar
              </button>
            </div>
          )}

          {proyectoId && (
            <>
              <button
                onClick={toggleFiltros}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
                style={{
                  color: state.filtrosVisibles || hayFiltrosActivos ? '#818CF8' : '#A1A1AA',
                  backgroundColor: state.filtrosVisibles || hayFiltrosActivos ? 'rgba(129,140,248,0.1)' : 'transparent',
                  border: '1px solid #27272A',
                }}
              >
                <Filter size={13} />
                Filtrar
              </button>
              <button
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors text-[#A1A1AA] hover:text-[#FAFAFA]"
                style={{ border: '1px solid #27272A' }}
              >
                <ArrowUpDown size={13} />
                Ordenar
              </button>
            </>
          )}

          <button
            onClick={abrirModalTarea}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white transition-colors"
            style={{ backgroundColor: '#818CF8' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#6366F1')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#818CF8')}
          >
            <Plus size={13} />
            Nueva tarea
          </button>
        </div>
      </div>

      {/* Tabs de vista */}
      {proyectoId && (
        <div className="relative px-6 flex items-end gap-0" style={{ height: 36 }}>
          {VISTAS.map(v => (
            <Link
              key={v.key}
              href={`/proyecto/${proyectoId}/${v.key}`}
              ref={el => { tabRefs.current[v.key] = el }}
              className="relative px-3 h-full flex items-center text-sm font-medium transition-colors"
              style={{
                color: vistaActual.key === v.key ? '#818CF8' : '#52525B',
              }}
            >
              {v.label}
            </Link>
          ))}
          <motion.div
            className="absolute bottom-0 h-0.5 rounded-full"
            style={{ backgroundColor: '#818CF8' }}
            animate={{ left: underline.left, width: underline.width }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      )}

      {/* FilterBar */}
      <AnimatePresence>
        {state.filtrosVisibles && <FilterBar />}
      </AnimatePresence>
    </div>
  )
}
