'use client'

import { use } from 'react'
import { useProject } from '@/contexts/ProjectContext'
import { Header } from '@/components/layout/Header'
import { TaskTable } from '@/components/list/TaskTable'

interface Props { params: Promise<{ id: string }> }

export default function ListaPage({ params }: Props) {
  const { id } = use(params)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header proyectoId={id} />
      <div className="flex-1 overflow-hidden">
        <TaskTable proyectoId={id} />
      </div>
    </div>
  )
}
