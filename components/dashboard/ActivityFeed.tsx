'use client'

import { useProject } from '@/contexts/ProjectContext'
import { Avatar } from '@/components/shared/Avatar'
import { fechaRelativa } from '@/lib/utils'

export function ActivityFeed() {
  const { state, equipo } = useProject()

  const todasActividades = state.tareas
    .flatMap(t =>
      t.actividad.map(a => ({
        ...a,
        tareaId: t.id,
        tareaTitulo: t.titulo,
        proyectoId: t.proyectoId,
      }))
    )
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
    .slice(0, 10)

  return (
    <div className="rounded-xl p-5" style={{ backgroundColor: '#18181B', border: '1px solid #27272A' }}>
      <h3 className="text-sm font-semibold text-[#FAFAFA] mb-4" style={{ letterSpacing: '-0.02em' }}>
        Actividad reciente
      </h3>
      <div className="flex flex-col">
        {todasActividades.map((item, i) => {
          const autor = equipo.find(u => u.id === item.autorId)
          const isLast = i === todasActividades.length - 1
          const proyecto = state.proyectos.find(p => p.id === item.proyectoId)
          if (!autor) return null
          return (
            <div key={`${item.id}-${i}`} className="flex gap-3 relative">
              {!isLast && (
                <div className="absolute left-3.5 top-7 bottom-0 w-px" style={{ backgroundColor: '#27272A' }} />
              )}
              <Avatar nombre={autor.nombre} iniciales={autor.avatar} color={autor.color} size={28} />
              <div className="pb-4 flex-1 min-w-0">
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  <span className="font-medium text-[#FAFAFA]">{autor.nombre.split(' ')[0]}</span>
                  {' '}{item.accion}{' '}
                  <span className="text-[#818CF8] font-medium">{item.tareaTitulo}</span>
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  {proyecto && (
                    <span className="flex items-center gap-1 text-[10px] text-[#52525B]">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: proyecto.color }} />
                      {proyecto.nombre}
                    </span>
                  )}
                  <span className="text-[10px] text-[#3F3F46]">{fechaRelativa(item.fecha)}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
