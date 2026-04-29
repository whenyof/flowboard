'use client'

import { motion } from 'framer-motion'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, MessageSquare, Paperclip } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { Avatar, AvatarVacio } from '@/components/shared/Avatar'
import { Badge } from '@/components/shared/Badge'
import { PriorityIcon } from '@/components/shared/PriorityIcon'
import { estaVencida, proximaAVencer, formatearFechaCorta, calcularProgresoSubtareas } from '@/lib/utils'
import type { Tarea } from '@/lib/types'

interface TaskCardProps {
  tarea: Tarea
  overlay?: boolean
}

export function TaskCard({ tarea, overlay = false }: TaskCardProps) {
  const { equipo, etiquetas, seleccionarTarea } = useProject()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: tarea.id,
    data: { tipo: 'tarea', tarea },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  }

  const asignado = tarea.asignadoA ? equipo.find(u => u.id === tarea.asignadoA) : null
  const etiquetasArr = etiquetas.filter(e => tarea.etiquetas.includes(e.id))
  const progreso = calcularProgresoSubtareas(tarea.subtareas)
  const vencida = estaVencida(tarea.fechaLimite)
  const proxima = proximaAVencer(tarea.fechaLimite)

  return (
    <div ref={setNodeRef} style={style}>
      <motion.div
        layout
        layoutId={tarea.id}
        initial={overlay ? {} : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -1 }}
        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
        onClick={() => !overlay && seleccionarTarea(tarea)}
        {...attributes}
        {...listeners}
        className="group relative rounded-[10px] p-3.5 cursor-grab active:cursor-grabbing select-none"
        style={{
          backgroundColor: overlay ? '#1F1F23' : '#18181B',
          border: `1px solid ${overlay ? '#3F3F46' : '#27272A'}`,
          boxShadow: overlay ? '0 20px 40px rgba(0,0,0,0.6)' : undefined,
          transform: overlay ? 'rotate(2deg) scale(1.02)' : undefined,
        }}
        onMouseEnter={e => {
          if (!overlay) {
            (e.currentTarget as HTMLElement).style.borderColor = '#3F3F46'
            ;(e.currentTarget as HTMLElement).style.backgroundColor = '#1F1F23'
          }
        }}
        onMouseLeave={e => {
          if (!overlay) {
            (e.currentTarget as HTMLElement).style.borderColor = '#27272A'
            ;(e.currentTarget as HTMLElement).style.backgroundColor = '#18181B'
          }
        }}
      >
        {/* Fila superior: ID + prioridad */}
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-[10px] font-medium"
            style={{ color: '#52525B', fontFamily: 'JetBrains Mono, monospace' }}
          >
            {tarea.id}
          </span>
          <PriorityIcon prioridad={tarea.prioridad} size={13} />
        </div>

        {/* Título */}
        <p className="text-sm font-medium text-[#F4F4F5] leading-snug mb-2 line-clamp-2">
          {tarea.titulo}
        </p>

        {/* Etiquetas */}
        {etiquetasArr.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {etiquetasArr.slice(0, 3).map(e => (
              <Badge key={e.id} color={e.color} label={e.nombre} small />
            ))}
          </div>
        )}

        {/* Progreso subtareas */}
        {tarea.subtareas.length > 0 && (
          <div className="flex items-center gap-2 mb-2">
            <div className="flex-1 h-[2px] rounded-full" style={{ backgroundColor: '#27272A' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progreso}%`, backgroundColor: '#818CF8' }}
              />
            </div>
            <span
              className="text-[10px]"
              style={{ color: '#52525B', fontFamily: 'JetBrains Mono, monospace' }}
            >
              {tarea.subtareas.filter(s => s.completada).length}/{tarea.subtareas.length}
            </span>
          </div>
        )}

        {/* Fila inferior */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-2">
            {asignado ? (
              <Avatar nombre={asignado.nombre} iniciales={asignado.avatar} color={asignado.color} size={22} />
            ) : (
              <AvatarVacio size={22} />
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {tarea.comentarios.length > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-[#52525B]">
                <MessageSquare size={11} />
                {tarea.comentarios.length}
              </span>
            )}
            {tarea.adjuntos > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-[#52525B]">
                <Paperclip size={11} />
                {tarea.adjuntos}
              </span>
            )}
            {tarea.fechaLimite && (
              <span
                className="flex items-center gap-0.5 text-[10px] rounded px-1"
                style={{
                  color: vencida ? '#EF4444' : proxima ? '#F59E0B' : '#52525B',
                  backgroundColor: vencida ? '#EF444410' : 'transparent',
                }}
              >
                <Calendar size={11} />
                {formatearFechaCorta(tarea.fechaLimite)}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export function TaskCardOverlay({ tarea }: { tarea: Tarea }) {
  return <TaskCard tarea={tarea} overlay />
}
