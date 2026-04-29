'use client'

import { Sidebar } from '@/components/layout/Sidebar'
import { SearchModal } from '@/components/shared/SearchModal'
import { TaskModal } from '@/components/shared/TaskModal'
import { TaskDetailPanel } from '@/components/detail/TaskDetailPanel'
import { useProject } from '@/contexts/ProjectContext'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { state } = useProject()

  return (
    <div className="flex h-screen overflow-hidden bg-[#09090B]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {children}
      </div>

      {/* Panel lateral de detalle */}
      {state.tareaSeleccionada && <TaskDetailPanel />}

      {/* Modales globales */}
      <SearchModal />
      <TaskModal />
    </div>
  )
}
