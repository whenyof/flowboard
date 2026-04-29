'use client'

import { useRef } from 'react'
import { addDays, format, differenceInDays, startOfWeek, startOfDay, isToday, isBefore } from 'date-fns'
import { es } from 'date-fns/locale'
import { useProject } from '@/contexts/ProjectContext'
import { Avatar, AvatarVacio } from '@/components/shared/Avatar'
import { COLOR_ESTADO } from '@/lib/utils'
import type { Tarea } from '@/lib/types'

const DAY_WIDTH = 36
const TOTAL_DAYS = 90
const ROW_HEIGHT = 44

interface TimelineViewProps {
  proyectoId: string
}

export function TimelineView({ proyectoId }: TimelineViewProps) {
  const { tareasFiltradas, seleccionarTarea, equipo } = useProject()
  const tareas = tareasFiltradas(proyectoId).filter(t => t.fechaLimite)
  const containerRef = useRef<HTMLDivElement>(null)

  const startDate = startOfWeek(addDays(new Date(), -14), { weekStartsOn: 1 })
  const days = Array.from({ length: TOTAL_DAYS }, (_, i) => addDays(startDate, i))
  const todayOffset = differenceInDays(startOfDay(new Date()), startDate)

  // Agrupar por semanas para el header
  const semanas: Array<{ label: string; start: number; count: number }> = []
  let currentWeek = -1
  days.forEach((d, i) => {
    const weekNum = Math.floor(i / 7)
    if (weekNum !== currentWeek) {
      currentWeek = weekNum
      semanas.push({ label: format(d, 'MMM d', { locale: es }), start: i, count: 7 })
    }
  })

  function barInfo(tarea: Tarea) {
    if (!tarea.fechaLimite) return null
    const fechaCreacion = new Date(tarea.fechaCreacion)
    const fechaLimite = new Date(tarea.fechaLimite)
    const start = Math.max(0, differenceInDays(startOfDay(fechaCreacion), startDate))
    const end = Math.min(TOTAL_DAYS, differenceInDays(startOfDay(fechaLimite), startDate) + 1)
    const width = Math.max(1, end - start) * DAY_WIDTH
    const left = start * DAY_WIDTH
    return { left, width }
  }

  const asignadoPor = (tarea: Tarea) => tarea.asignadoA ? equipo.find(u => u.id === tarea.asignadoA) : null

  return (
    <div className="flex h-full overflow-hidden">
      {/* Panel izquierdo con nombres */}
      <div className="shrink-0 w-56" style={{ borderRight: '1px solid #27272A' }}>
        {/* Header vacío alineado */}
        <div className="h-12 border-b" style={{ borderColor: '#27272A' }} />
        {/* Sub-header vacío */}
        <div className="h-7 border-b" style={{ borderColor: '#27272A' }} />
        {/* Filas */}
        {tareas.map(tarea => {
          const asignado = asignadoPor(tarea)
          return (
            <div
              key={tarea.id}
              className="flex items-center gap-2 px-4 border-b cursor-pointer hover:bg-[#18181B] transition-colors"
              style={{ height: ROW_HEIGHT, borderColor: '#18181B' }}
              onClick={() => seleccionarTarea(tarea)}
            >
              {asignado
                ? <Avatar nombre={asignado.nombre} iniciales={asignado.avatar} color={asignado.color} size={20} />
                : <AvatarVacio size={20} />}
              <span className="text-xs text-[#A1A1AA] truncate">{tarea.titulo}</span>
            </div>
          )
        })}
      </div>

      {/* Grid scrolleable */}
      <div ref={containerRef} className="flex-1 overflow-x-auto overflow-y-hidden relative" style={{ scrollBehavior: 'smooth' }}>
        <div style={{ width: TOTAL_DAYS * DAY_WIDTH, position: 'relative' }}>
          {/* Header de semanas */}
          <div className="flex h-12 border-b sticky top-0 z-10" style={{ borderColor: '#27272A', backgroundColor: '#09090B' }}>
            {semanas.map((sem, i) => (
              <div
                key={i}
                className="shrink-0 flex items-end pb-1 px-2"
                style={{ width: sem.count * DAY_WIDTH, borderRight: '1px solid #27272A' }}
              >
                <span className="text-[10px] font-medium text-[#52525B] uppercase tracking-wider">{sem.label}</span>
              </div>
            ))}
          </div>

          {/* Cabecera de días */}
          <div className="flex h-7 border-b sticky top-12 z-10" style={{ borderColor: '#27272A', backgroundColor: '#09090B' }}>
            {days.map((d, i) => (
              <div
                key={i}
                className="shrink-0 flex items-center justify-center"
                style={{
                  width: DAY_WIDTH,
                  backgroundColor: isToday(d) ? 'rgba(129,140,248,0.08)' : 'transparent',
                }}
              >
                <span
                  className="text-[9px]"
                  style={{ color: isToday(d) ? '#818CF8' : '#3F3F46' }}
                >
                  {format(d, 'd')}
                </span>
              </div>
            ))}
          </div>

          {/* Filas de tareas */}
          {tareas.map((tarea) => {
            const bar = barInfo(tarea)
            return (
              <div
                key={tarea.id}
                className="relative border-b flex items-center"
                style={{ height: ROW_HEIGHT, borderColor: '#18181B' }}
              >
                {/* Líneas de días de fondo */}
                {days.map((d, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0"
                    style={{
                      left: i * DAY_WIDTH,
                      width: DAY_WIDTH,
                      backgroundColor: isToday(d) ? 'rgba(129,140,248,0.04)' : 'transparent',
                      borderRight: (i + 1) % 7 === 0 ? '1px solid #27272A' : 'none',
                    }}
                  />
                ))}

                {/* Barra de la tarea */}
                {bar && (
                  <button
                    onClick={() => seleccionarTarea(tarea)}
                    className="absolute rounded-full flex items-center px-2 transition-opacity hover:opacity-80"
                    style={{
                      left: bar.left + 2,
                      width: Math.max(bar.width - 4, 20),
                      height: 28,
                      backgroundColor: `${COLOR_ESTADO[tarea.estado]}22`,
                      border: `1.5px solid ${COLOR_ESTADO[tarea.estado]}55`,
                    }}
                    title={tarea.titulo}
                  >
                    <span
                      className="text-[10px] font-medium truncate"
                      style={{ color: COLOR_ESTADO[tarea.estado] }}
                    >
                      {bar.width > 60 ? tarea.titulo : ''}
                    </span>
                  </button>
                )}
              </div>
            )
          })}

          {/* Línea de hoy */}
          <div
            className="absolute top-0 bottom-0 w-px z-10 pointer-events-none"
            style={{
              left: todayOffset * DAY_WIDTH + DAY_WIDTH / 2,
              backgroundColor: '#EF4444',
              opacity: 0.6,
              borderStyle: 'dashed',
            }}
          />
        </div>
      </div>
    </div>
  )
}
