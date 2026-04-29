'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { StatusIcon } from '@/components/shared/StatusDot'
import { TaskCard } from './TaskCard'
import { InlineTaskCreate } from './InlineTaskCreate'
import type { EstadoTarea, Tarea } from '@/lib/types'
import { ETIQUETA_ESTADO } from '@/lib/utils'

interface KanbanColumnProps {
  estado: EstadoTarea
  tareas: Tarea[]
  proyectoId: string
}

export function KanbanColumn({ estado, tareas, proyectoId }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${estado}` })

  return (
    <div
      className="flex flex-col shrink-0"
      style={{ width: 316, minWidth: 316 }}
    >
      {/* Header de columna */}
      <div className="flex items-center gap-2 px-1 pb-3 shrink-0">
        <StatusIcon estado={estado} size={14} />
        <span className="text-sm font-medium text-[#A1A1AA]">{ETIQUETA_ESTADO[estado]}</span>
        <span
          className="ml-auto text-xs font-medium rounded-full px-1.5 py-0.5"
          style={{
            backgroundColor: '#18181B',
            color: '#52525B',
            border: '1px solid #27272A',
            fontFamily: 'JetBrains Mono, monospace',
          }}
        >
          {tareas.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className="flex-1 flex flex-col gap-2 rounded-xl p-2 min-h-[80px] transition-colors"
        style={{
          backgroundColor: isOver ? 'rgba(129,140,248,0.04)' : 'transparent',
          border: `1px dashed ${isOver ? 'rgba(129,140,248,0.3)' : 'transparent'}`,
        }}
      >
        <SortableContext items={tareas.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tareas.map(tarea => (
            <TaskCard key={tarea.id} tarea={tarea} />
          ))}
        </SortableContext>

        {tareas.length === 0 && !isOver && (
          <div className="flex items-center justify-center h-16 rounded-lg" style={{ border: '1px dashed #27272A' }}>
            <p className="text-xs text-[#3F3F46]">Sin tareas</p>
          </div>
        )}
      </div>

      {/* Añadir tarea */}
      <InlineTaskCreate estado={estado} proyectoId={proyectoId} />
    </div>
  )
}
