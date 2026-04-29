'use client'

import { Header } from '@/components/layout/Header'
import { useProject } from '@/contexts/ProjectContext'
import { TaskCard } from '@/components/kanban/TaskCard'

export default function InboxPage() {
  const { state, seleccionarTarea } = useProject()
  const recientes = [...state.tareas]
    .sort((a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime())
    .slice(0, 10)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header />
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <h1 className="text-xl font-semibold text-[#FAFAFA] mb-1" style={{ letterSpacing: '-0.02em' }}>Inbox</h1>
        <p className="text-sm text-[#52525B] mb-6">Actividad reciente y notificaciones</p>
        <div className="max-w-lg flex flex-col gap-2">
          {recientes.map(t => <TaskCard key={t.id} tarea={t} />)}
        </div>
      </div>
    </div>
  )
}
