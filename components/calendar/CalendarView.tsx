'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths, getDay,
} from 'date-fns'
import { es } from 'date-fns/locale'
import { useProject } from '@/contexts/ProjectContext'
import { PriorityIcon } from '@/components/shared/PriorityIcon'
import { estaVencida, COLOR_PRIORIDAD } from '@/lib/utils'
import type { Tarea } from '@/lib/types'

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

interface CalendarViewProps {
  proyectoId: string
}

export function CalendarView({ proyectoId }: CalendarViewProps) {
  const { tareasFiltradas, seleccionarTarea, actualizarTarea } = useProject()
  const [mes, setMes] = useState(new Date())
  const [direction, setDirection] = useState(0)
  const tareas = tareasFiltradas(proyectoId)

  const inicioMes = startOfMonth(mes)
  const finMes = endOfMonth(mes)
  const inicioGrid = startOfWeek(inicioMes, { weekStartsOn: 1 })
  const finGrid = endOfWeek(finMes, { weekStartsOn: 1 })
  const dias = eachDayOfInterval({ start: inicioGrid, end: finGrid })

  function tareasDelDia(dia: Date): Tarea[] {
    return tareas.filter(t => t.fechaLimite && isSameDay(new Date(t.fechaLimite), dia))
  }

  function navMes(dir: number) {
    setDirection(dir)
    setMes(dir > 0 ? addMonths(mes, 1) : subMonths(mes, 1))
  }

  function irHoy() {
    setDirection(0)
    setMes(new Date())
  }

  return (
    <div className="flex flex-col h-full px-6 py-5">
      {/* Header navegación */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-[#FAFAFA] capitalize" style={{ letterSpacing: '-0.02em' }}>
            {format(mes, 'MMMM yyyy', { locale: es })}
          </h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={irHoy}
            className="px-3 py-1.5 rounded-md text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA] hover:bg-[#18181B]"
            style={{ border: '1px solid #27272A' }}
          >
            Hoy
          </button>
          <button
            onClick={() => navMes(-1)}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#52525B] hover:text-[#A1A1AA] hover:bg-[#18181B] transition-colors"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={() => navMes(1)}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#52525B] hover:text-[#A1A1AA] hover:bg-[#18181B] transition-colors"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 flex flex-col">
        {/* Cabecera días */}
        <div className="grid grid-cols-7 mb-1">
          {DIAS_SEMANA.map(d => (
            <div key={d} className="text-center py-2 text-[10px] font-medium text-[#52525B] uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>

        {/* Celdas */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mes.toISOString()}
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 20 }}
            transition={{ duration: 0.2 }}
            className="flex-1 grid grid-cols-7 gap-px"
            style={{ backgroundColor: '#27272A' }}
          >
            {dias.map(dia => {
              const tareasHoy = tareasDelDia(dia)
              const esMismoMes = isSameMonth(dia, mes)
              const esHoy = isToday(dia)
              const tieneVencidas = tareasHoy.some(t => estaVencida(t.fechaLimite))

              return (
                <div
                  key={dia.toISOString()}
                  className="flex flex-col p-2 min-h-[100px] relative"
                  style={{ backgroundColor: esMismoMes ? '#09090B' : '#07070A' }}
                >
                  {/* Número del día */}
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className="text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full"
                      style={{
                        color: esHoy ? '#FAFAFA' : esMismoMes ? '#A1A1AA' : '#3F3F46',
                        backgroundColor: esHoy ? '#818CF8' : 'transparent',
                      }}
                    >
                      {format(dia, 'd')}
                    </span>
                    {tieneVencidas && <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />}
                  </div>

                  {/* Tareas */}
                  <div className="flex flex-col gap-0.5">
                    {tareasHoy.slice(0, 3).map(t => (
                      <button
                        key={t.id}
                        onClick={() => seleccionarTarea(t)}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] text-left w-full truncate transition-colors hover:opacity-80"
                        style={{
                          backgroundColor: `${COLOR_PRIORIDAD[t.prioridad]}18`,
                          color: COLOR_PRIORIDAD[t.prioridad],
                        }}
                        title={t.titulo}
                      >
                        <PriorityIcon prioridad={t.prioridad} size={8} />
                        <span className="truncate flex-1">{t.titulo}</span>
                      </button>
                    ))}
                    {tareasHoy.length > 3 && (
                      <span className="text-[9px] text-[#52525B] px-1">+{tareasHoy.length - 3} más</span>
                    )}
                  </div>
                </div>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
