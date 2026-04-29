'use client'

import { useState } from 'react'
import {
  DndContext, DragOverlay, closestCorners, PointerSensor,
  useSensor, useSensors, type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useProject } from '@/contexts/ProjectContext'
import { KanbanColumn } from './KanbanColumn'
import { TaskCardOverlay } from './TaskCard'
import type { EstadoTarea, Tarea } from '@/lib/types'

const COLUMNAS: EstadoTarea[] = ['backlog', 'pendiente', 'en_progreso', 'en_revision', 'completada', 'cancelada']

interface KanbanBoardProps {
  proyectoId: string
}

export function KanbanBoard({ proyectoId }: KanbanBoardProps) {
  const { tareasPorEstado, moverTarea, reordenarColumna, mostrarToast } = useProject()
  const [tareaArrastrada, setTareaArrastrada] = useState<Tarea | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  function onDragStart({ active }: DragStartEvent) {
    const data = active.data.current as { tarea: Tarea } | undefined
    if (data?.tarea) setTareaArrastrada(data.tarea)
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setTareaArrastrada(null)
    if (!over || !tareaArrastrada) return

    const tareaId = active.id as string
    const overId = over.id as string

    if (overId.startsWith('col-')) {
      const nuevoEstado = overId.replace('col-', '') as EstadoTarea
      if (tareaArrastrada.estado !== nuevoEstado) {
        moverTarea(tareaId, nuevoEstado)
        mostrarToast('info', `Tarea movida a "${nuevoEstado.replace('_', ' ')}"`)
      }
    } else {
      const overTareaData = over.data.current as { tarea: Tarea } | undefined
      if (!overTareaData?.tarea) return
      const overTarea = overTareaData.tarea

      if (tareaArrastrada.estado !== overTarea.estado) {
        moverTarea(tareaId, overTarea.estado)
        mostrarToast('info', `Tarea movida`)
      } else {
        const tareasEnColumna = tareasPorEstado(proyectoId, overTarea.estado)
        const oldIndex = tareasEnColumna.findIndex(t => t.id === tareaId)
        const newIndex = tareasEnColumna.findIndex(t => t.id === overId)
        if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
          const reordenados = arrayMove(tareasEnColumna, oldIndex, newIndex)
          reordenarColumna(overTarea.estado, reordenados.map(t => t.id), proyectoId)
        }
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-5 h-full px-6 pb-6 pt-5 kanban-scroll">
        {COLUMNAS.map(estado => (
          <KanbanColumn
            key={estado}
            estado={estado}
            tareas={tareasPorEstado(proyectoId, estado)}
            proyectoId={proyectoId}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.16,1,0.3,1)' }}>
        {tareaArrastrada ? <TaskCardOverlay tarea={tareaArrastrada} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
