'use client'

import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { Avatar } from '@/components/shared/Avatar'
import type { EstadoTarea, PrioridadTarea } from '@/lib/types'
import { ETIQUETA_ESTADO, ETIQUETA_PRIORIDAD, COLOR_ESTADO, COLOR_PRIORIDAD } from '@/lib/utils'

const ESTADOS: EstadoTarea[] = ['backlog', 'pendiente', 'en_progreso', 'en_revision', 'completada', 'cancelada']
const PRIORIDADES: PrioridadTarea[] = ['urgente', 'alta', 'media', 'baja']
const FECHAS: Array<{ key: FechaFiltro; label: string }> = [
  { key: 'vencidas', label: 'Vencidas' },
  { key: 'semana', label: 'Esta semana' },
  { key: 'mes', label: 'Este mes' },
  { key: 'sin_fecha', label: 'Sin fecha' },
]

type FechaFiltro = 'vencidas' | 'semana' | 'mes' | 'sin_fecha'

export function FilterBar() {
  const { state, setFiltros, equipo, etiquetas } = useProject()
  const f = state.filtros

  function toggleEstado(estado: EstadoTarea) {
    const list = f.estados.includes(estado)
      ? f.estados.filter(e => e !== estado)
      : [...f.estados, estado]
    setFiltros({ ...f, estados: list })
  }

  function togglePrioridad(p: PrioridadTarea) {
    const list = f.prioridades.includes(p)
      ? f.prioridades.filter(x => x !== p)
      : [...f.prioridades, p]
    setFiltros({ ...f, prioridades: list })
  }

  function toggleAsignado(id: string) {
    const list = f.asignados.includes(id)
      ? f.asignados.filter(x => x !== id)
      : [...f.asignados, id]
    setFiltros({ ...f, asignados: list })
  }

  function toggleEtiqueta(id: string) {
    const list = f.etiquetas.includes(id)
      ? f.etiquetas.filter(x => x !== id)
      : [...f.etiquetas, id]
    setFiltros({ ...f, etiquetas: list })
  }

  function toggleFecha(key: FechaFiltro) {
    setFiltros({ ...f, fechaLimite: f.fechaLimite === key ? null : key })
  }

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden"
      style={{ borderTop: '1px solid #27272A' }}
    >
      <div className="px-6 py-3 flex items-start gap-6 flex-wrap">
        {/* Estado */}
        <div>
          <p className="text-[10px] font-medium text-[#52525B] uppercase tracking-wider mb-1.5">Estado</p>
          <div className="flex flex-wrap gap-1">
            {ESTADOS.map(e => (
              <button
                key={e}
                onClick={() => toggleEstado(e)}
                className="flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors"
                style={{
                  backgroundColor: f.estados.includes(e) ? `${COLOR_ESTADO[e]}18` : '#18181B',
                  color: f.estados.includes(e) ? COLOR_ESTADO[e] : '#A1A1AA',
                  border: `1px solid ${f.estados.includes(e) ? COLOR_ESTADO[e] + '44' : '#27272A'}`,
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLOR_ESTADO[e] }} />
                {ETIQUETA_ESTADO[e]}
                {f.estados.includes(e) && <Check size={10} />}
              </button>
            ))}
          </div>
        </div>

        {/* Prioridad */}
        <div>
          <p className="text-[10px] font-medium text-[#52525B] uppercase tracking-wider mb-1.5">Prioridad</p>
          <div className="flex flex-wrap gap-1">
            {PRIORIDADES.map(p => (
              <button
                key={p}
                onClick={() => togglePrioridad(p)}
                className="flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors"
                style={{
                  backgroundColor: f.prioridades.includes(p) ? `${COLOR_PRIORIDAD[p]}18` : '#18181B',
                  color: f.prioridades.includes(p) ? COLOR_PRIORIDAD[p] : '#A1A1AA',
                  border: `1px solid ${f.prioridades.includes(p) ? COLOR_PRIORIDAD[p] + '44' : '#27272A'}`,
                }}
              >
                {ETIQUETA_PRIORIDAD[p]}
                {f.prioridades.includes(p) && <Check size={10} />}
              </button>
            ))}
          </div>
        </div>

        {/* Asignado */}
        <div>
          <p className="text-[10px] font-medium text-[#52525B] uppercase tracking-wider mb-1.5">Asignado</p>
          <div className="flex flex-wrap gap-1">
            {equipo.map(u => (
              <button
                key={u.id}
                onClick={() => toggleAsignado(u.id)}
                className="flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors"
                style={{
                  backgroundColor: f.asignados.includes(u.id) ? `${u.color}18` : '#18181B',
                  color: f.asignados.includes(u.id) ? u.color : '#A1A1AA',
                  border: `1px solid ${f.asignados.includes(u.id) ? u.color + '44' : '#27272A'}`,
                }}
              >
                <Avatar nombre={u.nombre} iniciales={u.avatar} color={u.color} size={16} />
                {u.nombre.split(' ')[0]}
                {f.asignados.includes(u.id) && <Check size={10} />}
              </button>
            ))}
          </div>
        </div>

        {/* Etiqueta */}
        <div>
          <p className="text-[10px] font-medium text-[#52525B] uppercase tracking-wider mb-1.5">Etiqueta</p>
          <div className="flex flex-wrap gap-1">
            {etiquetas.map(et => (
              <button
                key={et.id}
                onClick={() => toggleEtiqueta(et.id)}
                className="flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors"
                style={{
                  backgroundColor: f.etiquetas.includes(et.id) ? `${et.color}18` : '#18181B',
                  color: f.etiquetas.includes(et.id) ? et.color : '#A1A1AA',
                  border: `1px solid ${f.etiquetas.includes(et.id) ? et.color + '44' : '#27272A'}`,
                }}
              >
                {et.nombre}
                {f.etiquetas.includes(et.id) && <Check size={10} />}
              </button>
            ))}
          </div>
        </div>

        {/* Fecha límite */}
        <div>
          <p className="text-[10px] font-medium text-[#52525B] uppercase tracking-wider mb-1.5">Fecha límite</p>
          <div className="flex flex-wrap gap-1">
            {FECHAS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => toggleFecha(key)}
                className="px-2 py-1 rounded text-xs transition-colors"
                style={{
                  backgroundColor: f.fechaLimite === key ? '#818CF818' : '#18181B',
                  color: f.fechaLimite === key ? '#818CF8' : '#A1A1AA',
                  border: `1px solid ${f.fechaLimite === key ? '#818CF844' : '#27272A'}`,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
