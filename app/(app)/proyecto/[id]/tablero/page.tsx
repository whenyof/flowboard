'use client'

import { use } from 'react'
import { useProject } from '@/contexts/ProjectContext'
import { Header } from '@/components/layout/Header'
import { KanbanBoard } from '@/components/kanban/KanbanBoard'

interface Props { params: Promise<{ id: string }> }

export default function TablPage({ params }: Props) {
  const { id } = use(params)
  const { state } = useProject()
  const proyecto = state.proyectos.find(p => p.id === id)

  if (!proyecto) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-sm text-[#52525B]">Proyecto no encontrado</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header proyectoId={id} />
      <div className="flex-1 overflow-hidden">
        <KanbanBoard proyectoId={id} />
      </div>
    </div>
  )
}
