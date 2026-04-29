'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useProject } from '@/contexts/ProjectContext'
import { ETIQUETA_ESTADO, COLOR_ESTADO } from '@/lib/utils'
import type { EstadoTarea } from '@/lib/types'

const ESTADOS: EstadoTarea[] = ['backlog', 'pendiente', 'en_progreso', 'en_revision', 'completada', 'cancelada']

export function ProjectProgress() {
  const { state } = useProject()

  return (
    <div className="grid grid-cols-3 gap-4">
      {state.proyectos.map(proyecto => {
        const tareas = state.tareas.filter(t => t.proyectoId === proyecto.id)
        const completadas = tareas.filter(t => t.estado === 'completada').length
        const progreso = tareas.length > 0 ? Math.round((completadas / tareas.length) * 100) : 0

        return (
          <Link key={proyecto.id} href={`/proyecto/${proyecto.id}/tablero`}>
            <motion.div
              whileHover={{ borderColor: proyecto.color }}
              className="rounded-xl p-5 cursor-pointer transition-colors"
              style={{ backgroundColor: '#18181B', border: '1px solid #27272A' }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: proyecto.color }} />
                <h3 className="text-sm font-semibold text-[#FAFAFA] truncate" style={{ letterSpacing: '-0.01em' }}>
                  {proyecto.nombre}
                </h3>
              </div>

              {/* Barra de progreso */}
              <div className="mb-3">
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs text-[#52525B]">{completadas} completadas / {tareas.length} total</span>
                  <span className="text-xs font-medium" style={{ color: proyecto.color, fontFamily: 'JetBrains Mono, monospace' }}>
                    {progreso}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full" style={{ backgroundColor: '#27272A' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: proyecto.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${progreso}%` }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>

              {/* Desglose por estado */}
              <div className="flex flex-wrap gap-2">
                {ESTADOS.map(e => {
                  const count = tareas.filter(t => t.estado === e).length
                  if (count === 0) return null
                  return (
                    <span key={e} className="flex items-center gap-1 text-[10px]" style={{ color: '#52525B' }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLOR_ESTADO[e] }} />
                      {count}
                    </span>
                  )
                })}
              </div>
            </motion.div>
          </Link>
        )
      })}
    </div>
  )
}
