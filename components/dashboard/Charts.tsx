'use client'

import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts'
import { useProject } from '@/contexts/ProjectContext'
import { ETIQUETA_ESTADO, COLOR_ESTADO, COLOR_PRIORIDAD } from '@/lib/utils'
import type { EstadoTarea, PrioridadTarea } from '@/lib/types'

const ESTADOS: EstadoTarea[] = ['backlog', 'pendiente', 'en_progreso', 'en_revision', 'completada', 'cancelada']
const PRIORIDADES: PrioridadTarea[] = ['urgente', 'alta', 'media', 'baja']

export function Charts() {
  const { state, equipo } = useProject()

  // Datos para donut de estado
  const datosEstado = ESTADOS
    .map(e => ({
      name: ETIQUETA_ESTADO[e],
      value: state.tareas.filter(t => t.estado === e).length,
      color: COLOR_ESTADO[e],
    }))
    .filter(d => d.value > 0)

  // Datos para bar chart por miembro
  const datosMiembros = equipo.map(u => {
    const tareasU = state.tareas.filter(t => t.asignadoA === u.id)
    return {
      name: u.nombre.split(' ')[0],
      urgente: tareasU.filter(t => t.prioridad === 'urgente').length,
      alta: tareasU.filter(t => t.prioridad === 'alta').length,
      media: tareasU.filter(t => t.prioridad === 'media').length,
      baja: tareasU.filter(t => t.prioridad === 'baja').length,
      color: u.color,
    }
  }).filter(d => d.urgente + d.alta + d.media + d.baja > 0)

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }> }) => {
    if (active && payload?.length) {
      return (
        <div className="rounded-lg px-3 py-2 shadow-xl text-xs" style={{ backgroundColor: '#1F1F23', border: '1px solid #27272A' }}>
          <p className="text-[#FAFAFA] font-medium">{payload[0].name}</p>
          <p style={{ color: payload[0].color }}>{payload[0].value} tareas</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Donut estado */}
      <div className="rounded-xl p-5" style={{ backgroundColor: '#18181B', border: '1px solid #27272A' }}>
        <h3 className="text-sm font-semibold text-[#FAFAFA] mb-4" style={{ letterSpacing: '-0.02em' }}>
          Distribución por estado
        </h3>
        <div className="flex items-center gap-6">
          <ResponsiveContainer width={120} height={120}>
            <PieChart>
              <Pie data={datosEstado} cx="50%" cy="50%" innerRadius={35} outerRadius={55} dataKey="value" stroke="none">
                {datosEstado.map((entry, i) => (
                  <Cell key={i} fill={entry.color} fillOpacity={0.85} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-1.5 flex-1">
            {datosEstado.map(d => (
              <div key={d.name} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-xs text-[#A1A1AA]">{d.name}</span>
                </div>
                <span className="text-xs font-medium text-[#FAFAFA]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {d.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar chart miembros */}
      <div className="rounded-xl p-5" style={{ backgroundColor: '#18181B', border: '1px solid #27272A' }}>
        <h3 className="text-sm font-semibold text-[#FAFAFA] mb-4" style={{ letterSpacing: '-0.02em' }}>
          Carga por miembro
        </h3>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={datosMiembros} layout="vertical" margin={{ left: 0, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272A" horizontal={false} />
            <XAxis type="number" tick={{ fill: '#52525B', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis dataKey="name" type="category" tick={{ fill: '#A1A1AA', fontSize: 11 }} axisLine={false} tickLine={false} width={50} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="urgente" stackId="a" fill={COLOR_PRIORIDAD.urgente} fillOpacity={0.8} radius={0} barSize={14} />
            <Bar dataKey="alta" stackId="a" fill={COLOR_PRIORIDAD.alta} fillOpacity={0.8} radius={0} barSize={14} />
            <Bar dataKey="media" stackId="a" fill={COLOR_PRIORIDAD.media} fillOpacity={0.8} radius={0} barSize={14} />
            <Bar dataKey="baja" stackId="a" fill={COLOR_PRIORIDAD.baja} fillOpacity={0.8} radius={[0, 2, 2, 0]} barSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
