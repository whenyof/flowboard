import { useProject } from '@/contexts/ProjectContext'
import { Avatar } from '@/components/shared/Avatar'
import { fechaRelativa } from '@/lib/utils'
import type { Tarea } from '@/lib/types'

export function ActivityLog({ tarea }: { tarea: Tarea }) {
  const { equipo } = useProject()

  if (tarea.actividad.length === 0) return null

  return (
    <div className="px-5 pb-4">
      <p className="text-xs font-medium text-[#52525B] uppercase tracking-wider mb-3">Actividad</p>
      <div className="flex flex-col gap-0">
        {tarea.actividad.map((item, i) => {
          const autor = equipo.find(u => u.id === item.autorId)
          const isLast = i === tarea.actividad.length - 1
          return (
            <div key={item.id} className="flex gap-3 relative">
              {/* Línea vertical */}
              {!isLast && (
                <div
                  className="absolute left-3.5 top-7 bottom-0 w-px"
                  style={{ backgroundColor: '#27272A' }}
                />
              )}
              {/* Dot */}
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10"
                style={{ backgroundColor: `${item.color}18`, border: `1.5px solid ${item.color}44` }}
              >
                <span
                  className="text-[9px] font-medium"
                  style={{ color: item.color, fontFamily: 'JetBrains Mono, monospace' }}
                >
                  {autor?.avatar ?? '?'}
                </span>
              </div>
              <div className="pb-4 flex-1">
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  <span className="font-medium text-[#FAFAFA]">{autor?.nombre.split(' ')[0]}</span>
                  {' '}{item.accion}
                </p>
                <p className="text-[10px] text-[#52525B] mt-0.5">{fechaRelativa(item.fecha)}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
