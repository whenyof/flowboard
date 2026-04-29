'use client'

import { useProject } from '@/contexts/ProjectContext'
import { Header } from '@/components/layout/Header'
import { KPICard } from '@/components/dashboard/KPICard'
import { ProjectProgress } from '@/components/dashboard/ProjectProgress'
import { ActivityFeed } from '@/components/dashboard/ActivityFeed'
import { Charts } from '@/components/dashboard/Charts'
import { estaVencida, formatearFechaCorta } from '@/lib/utils'
import { AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
  const { state, seleccionarTarea } = useProject()
  const tareas = state.tareas

  const activas = tareas.filter(t => t.estado !== 'completada' && t.estado !== 'cancelada')
  const completadasEstaSemana = tareas.filter(t => {
    if (t.estado !== 'completada') return false
    const hace7dias = new Date()
    hace7dias.setDate(hace7dias.getDate() - 7)
    return new Date(t.fechaCreacion) >= hace7dias
  })
  const vencidas = tareas.filter(t => estaVencida(t.fechaLimite) && t.estado !== 'completada' && t.estado !== 'cancelada')

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header />
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-semibold text-[#FAFAFA] mb-0.5" style={{ letterSpacing: '-0.02em' }}>
              Dashboard
            </h1>
            <p className="text-sm text-[#52525B]">Vista general de todos los proyectos</p>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-4 gap-4">
            <KPICard
              titulo="Tareas activas"
              valor={activas.length}
              subtitulo="En todos los proyectos"
              color="#818CF8"
            />
            <KPICard
              titulo="Completadas esta semana"
              valor={completadasEstaSemana.length}
              subtitulo={completadasEstaSemana.length > 0 ? `+${completadasEstaSemana.length} respecto a la semana anterior` : 'Sin completar esta semana'}
              color="#22C55E"
            />
            <KPICard
              titulo="Tareas vencidas"
              valor={vencidas.length}
              color={vencidas.length > 0 ? '#EF4444' : '#22C55E'}
            >
              {vencidas.length > 0 && (
                <div className="flex flex-col gap-1">
                  {vencidas.slice(0, 3).map(t => (
                    <button
                      key={t.id}
                      onClick={() => seleccionarTarea(t)}
                      className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity"
                    >
                      <AlertTriangle size={11} className="text-[#EF4444] shrink-0" />
                      <span className="text-[10px] text-[#A1A1AA] truncate">{t.titulo}</span>
                    </button>
                  ))}
                </div>
              )}
            </KPICard>
            <KPICard
              titulo="Miembros del equipo"
              valor={state.proyectos.reduce((acc, p) => acc + p.miembros.length, 0) / state.proyectos.length | 0}
              subtitulo="Media por proyecto"
              color="#F472B6"
            />
          </div>

          {/* Progreso por proyecto */}
          <div>
            <h2 className="text-sm font-semibold text-[#FAFAFA] mb-3" style={{ letterSpacing: '-0.01em' }}>Proyectos</h2>
            <ProjectProgress />
          </div>

          {/* Actividad + Charts */}
          <div className="grid grid-cols-2 gap-4">
            <ActivityFeed />
            <Charts />
          </div>
        </div>
      </div>
    </div>
  )
}
