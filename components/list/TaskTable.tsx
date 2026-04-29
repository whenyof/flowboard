'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { Avatar, AvatarVacio } from '@/components/shared/Avatar'
import { Badge } from '@/components/shared/Badge'
import { StatusDot } from '@/components/shared/StatusDot'
import { PriorityIcon } from '@/components/shared/PriorityIcon'
import { estaVencida, formatearFechaCorta, ETIQUETA_ESTADO, ETIQUETA_PRIORIDAD, COLOR_ESTADO, COLOR_PRIORIDAD, PRIORIDAD_ORDEN } from '@/lib/utils'
import type { Tarea, EstadoTarea, PrioridadTarea, AgrupacionLista, OrdenCampo, OrdenDireccion } from '@/lib/types'

const ESTADOS: EstadoTarea[] = ['backlog', 'pendiente', 'en_progreso', 'en_revision', 'completada', 'cancelada']
const PRIORIDADES: PrioridadTarea[] = ['urgente', 'alta', 'media', 'baja']

interface TaskTableProps {
  proyectoId: string
}

export function TaskTable({ proyectoId }: TaskTableProps) {
  const { tareasFiltradas, actualizarTarea, seleccionarTarea, equipo, etiquetas, state, setOrden, setAgrupacion } = useProject()
  const [seleccionadas, setSeleccionadas] = useState<Set<string>>(new Set())
  const [colapsados, setColapsados] = useState<Set<string>>(new Set())

  const tareas = tareasFiltradas(proyectoId)

  function toggleSeleccion(id: string) {
    setSeleccionadas(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function toggleColumna(campo: OrdenCampo) {
    if (state.orden.campo === campo) {
      setOrden({ campo, direccion: state.orden.direccion === 'asc' ? 'desc' : 'asc' })
    } else {
      setOrden({ campo, direccion: 'asc' })
    }
  }

  function SortIcon({ campo }: { campo: OrdenCampo }) {
    if (state.orden.campo !== campo) return <ArrowUpDown size={12} className="opacity-30" />
    return state.orden.direccion === 'asc'
      ? <ArrowUp size={12} style={{ color: '#818CF8' }} />
      : <ArrowDown size={12} style={{ color: '#818CF8' }} />
  }

  function agrupar(): Array<{ key: string; label: string; tareas: Tarea[] }> {
    if (state.agrupacion === 'ninguno') {
      return [{ key: 'all', label: '', tareas }]
    }
    if (state.agrupacion === 'estado') {
      return ESTADOS
        .map(e => ({ key: e, label: ETIQUETA_ESTADO[e], tareas: tareas.filter(t => t.estado === e) }))
        .filter(g => g.tareas.length > 0)
    }
    if (state.agrupacion === 'prioridad') {
      return PRIORIDADES
        .map(p => ({ key: p, label: ETIQUETA_PRIORIDAD[p], tareas: tareas.filter(t => t.prioridad === p) }))
        .filter(g => g.tareas.length > 0)
    }
    if (state.agrupacion === 'asignado') {
      const grupos: Array<{ key: string; label: string; tareas: Tarea[] }> = []
      equipo.forEach(u => {
        const t = tareas.filter(ta => ta.asignadoA === u.id)
        if (t.length > 0) grupos.push({ key: u.id, label: u.nombre, tareas: t })
      })
      const sinAsignar = tareas.filter(t => t.asignadoA === null)
      if (sinAsignar.length > 0) grupos.push({ key: 'none', label: 'Sin asignar', tareas: sinAsignar })
      return grupos
    }
    return [{ key: 'all', label: '', tareas }]
  }

  const grupos = agrupar()

  function InlineEstado({ tarea }: { tarea: Tarea }) {
    const [open, setOpen] = useState(false)
    return (
      <div className="relative">
        <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 text-xs" style={{ color: COLOR_ESTADO[tarea.estado] }}>
          <StatusDot estado={tarea.estado} />
          {ETIQUETA_ESTADO[tarea.estado]}
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
            <div className="absolute left-0 top-full mt-1 z-40 p-1 rounded-lg shadow-xl w-36" style={{ backgroundColor: '#1F1F23', border: '1px solid #27272A' }}>
              {ESTADOS.map(e => (
                <button key={e} onClick={() => { actualizarTarea(tarea.id, { estado: e }); setOpen(false) }}
                  className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-left hover:bg-[#27272A] rounded transition-colors"
                  style={{ color: e === tarea.estado ? COLOR_ESTADO[e] : '#A1A1AA' }}>
                  <StatusDot estado={e} /> {ETIQUETA_ESTADO[e]}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  function InlinePrioridad({ tarea }: { tarea: Tarea }) {
    const [open, setOpen] = useState(false)
    return (
      <div className="relative">
        <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 text-xs" style={{ color: COLOR_PRIORIDAD[tarea.prioridad] }}>
          <PriorityIcon prioridad={tarea.prioridad} size={12} />
          {ETIQUETA_PRIORIDAD[tarea.prioridad]}
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
            <div className="absolute left-0 top-full mt-1 z-40 p-1 rounded-lg shadow-xl w-28" style={{ backgroundColor: '#1F1F23', border: '1px solid #27272A' }}>
              {PRIORIDADES.map(p => (
                <button key={p} onClick={() => { actualizarTarea(tarea.id, { prioridad: p }); setOpen(false) }}
                  className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-left hover:bg-[#27272A] rounded transition-colors"
                  style={{ color: p === tarea.prioridad ? COLOR_PRIORIDAD[p] : '#A1A1AA' }}>
                  <PriorityIcon prioridad={p} size={12} /> {ETIQUETA_PRIORIDAD[p]}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  function InlineAsignado({ tarea }: { tarea: Tarea }) {
    const [open, setOpen] = useState(false)
    const asignado = tarea.asignadoA ? equipo.find(u => u.id === tarea.asignadoA) : null
    return (
      <div className="relative">
        <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
          {asignado
            ? <><Avatar nombre={asignado.nombre} iniciales={asignado.avatar} color={asignado.color} size={18} />{asignado.nombre.split(' ')[0]}</>
            : <><AvatarVacio size={18} />Sin asignar</>}
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
            <div className="absolute left-0 top-full mt-1 z-40 p-1 rounded-lg shadow-xl w-40" style={{ backgroundColor: '#1F1F23', border: '1px solid #27272A' }}>
              <button onClick={() => { actualizarTarea(tarea.id, { asignadoA: null }); setOpen(false) }}
                className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-[#A1A1AA] hover:bg-[#27272A] rounded">
                <AvatarVacio size={18} /> Sin asignar
              </button>
              {equipo.map(u => (
                <button key={u.id} onClick={() => { actualizarTarea(tarea.id, { asignadoA: u.id }); setOpen(false) }}
                  className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-[#A1A1AA] hover:bg-[#27272A] rounded">
                  <Avatar nombre={u.nombre} iniciales={u.avatar} color={u.color} size={18} /> {u.nombre.split(' ')[0]}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Barra de acciones bulk */}
      {seleccionadas.size > 0 && (
        <div className="px-6 py-2 flex items-center gap-4 text-sm" style={{ borderBottom: '1px solid #27272A', backgroundColor: '#111113' }}>
          <span className="text-[#818CF8] font-medium">{seleccionadas.size} tareas seleccionadas</span>
          <button className="text-[#A1A1AA] hover:text-[#FAFAFA]" onClick={() => setSeleccionadas(new Set())}>Deseleccionar</button>
          <span className="text-[#27272A]">|</span>
          <select
            onChange={e => {
              seleccionadas.forEach(id => actualizarTarea(id, { estado: e.target.value as EstadoTarea }))
              setSeleccionadas(new Set())
            }}
            className="bg-[#18181B] text-xs text-[#A1A1AA] rounded px-2 py-1 outline-none"
            style={{ border: '1px solid #27272A', colorScheme: 'dark' }}
            defaultValue=""
          >
            <option value="" disabled>Cambiar estado</option>
            {ESTADOS.map(e => <option key={e} value={e}>{ETIQUETA_ESTADO[e]}</option>)}
          </select>
        </div>
      )}

      {/* Controles de agrupación */}
      <div className="px-6 py-2 flex items-center gap-2" style={{ borderBottom: '1px solid #27272A' }}>
        <span className="text-xs text-[#52525B]">Agrupar por:</span>
        {(['ninguno', 'estado', 'prioridad', 'asignado'] as AgrupacionLista[]).map(ag => (
          <button
            key={ag}
            onClick={() => setAgrupacion(ag)}
            className="text-xs px-2 py-1 rounded transition-colors"
            style={{
              backgroundColor: state.agrupacion === ag ? '#818CF818' : 'transparent',
              color: state.agrupacion === ag ? '#818CF8' : '#52525B',
            }}
          >
            {ag === 'ninguno' ? 'Ninguno' : ag === 'estado' ? 'Estado' : ag === 'prioridad' ? 'Prioridad' : 'Asignado'}
          </button>
        ))}
      </div>

      {/* Tabla */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid #27272A', backgroundColor: '#09090B' }}>
              <th className="w-10 px-4 py-2.5 text-left">
                <input type="checkbox" className="accent-[#818CF8]"
                  onChange={e => setSeleccionadas(e.target.checked ? new Set(tareas.map(t => t.id)) : new Set())}
                  checked={seleccionadas.size === tareas.length && tareas.length > 0} />
              </th>
              <th className="px-2 py-2.5 text-left w-[70px]">
                <span className="text-[10px] text-[#52525B] uppercase tracking-wider font-medium">ID</span>
              </th>
              <th className="px-2 py-2.5 text-left">
                <button onClick={() => toggleColumna('titulo')} className="flex items-center gap-1 text-[10px] text-[#52525B] uppercase tracking-wider font-medium hover:text-[#A1A1AA] transition-colors">
                  Título <SortIcon campo="titulo" />
                </button>
              </th>
              <th className="px-2 py-2.5 text-left w-32">
                <span className="text-[10px] text-[#52525B] uppercase tracking-wider font-medium">Estado</span>
              </th>
              <th className="px-2 py-2.5 text-left w-24">
                <button onClick={() => toggleColumna('prioridad')} className="flex items-center gap-1 text-[10px] text-[#52525B] uppercase tracking-wider font-medium hover:text-[#A1A1AA] transition-colors">
                  Prioridad <SortIcon campo="prioridad" />
                </button>
              </th>
              <th className="px-2 py-2.5 text-left w-36">
                <span className="text-[10px] text-[#52525B] uppercase tracking-wider font-medium">Asignado</span>
              </th>
              <th className="px-2 py-2.5 text-left w-40">
                <span className="text-[10px] text-[#52525B] uppercase tracking-wider font-medium">Etiquetas</span>
              </th>
              <th className="px-2 py-2.5 text-left w-28">
                <button onClick={() => toggleColumna('fechaLimite')} className="flex items-center gap-1 text-[10px] text-[#52525B] uppercase tracking-wider font-medium hover:text-[#A1A1AA] transition-colors">
                  Fecha límite <SortIcon campo="fechaLimite" />
                </button>
              </th>
              <th className="px-4 py-2.5 text-left w-24">
                <span className="text-[10px] text-[#52525B] uppercase tracking-wider font-medium">Estimación</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {grupos.map(grupo => (
              <>
                {state.agrupacion !== 'ninguno' && (
                  <tr key={`g-${grupo.key}`}>
                    <td colSpan={9} className="px-6 py-2">
                      <button
                        onClick={() => setColapsados(prev => {
                          const next = new Set(prev)
                          next.has(grupo.key) ? next.delete(grupo.key) : next.add(grupo.key)
                          return next
                        })}
                        className="text-xs font-semibold text-[#52525B] uppercase tracking-wider hover:text-[#A1A1AA] transition-colors"
                      >
                        {grupo.label} ({grupo.tareas.length})
                      </button>
                    </td>
                  </tr>
                )}
                {!colapsados.has(grupo.key) && grupo.tareas.map((tarea, i) => {
                  const tareaEtiquetas = etiquetas.filter(e => tarea.etiquetas.includes(e.id))
                  const vencida = estaVencida(tarea.fechaLimite)
                  return (
                    <motion.tr
                      key={tarea.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02, duration: 0.15 }}
                      style={{ borderBottom: '1px solid #18181B' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'}
                    >
                      <td className="px-4 py-2.5">
                        <input type="checkbox" className="accent-[#818CF8]"
                          checked={seleccionadas.has(tarea.id)}
                          onChange={() => toggleSeleccion(tarea.id)} />
                      </td>
                      <td className="px-2 py-2.5">
                        <span className="text-[10px] text-[#52525B]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                          {tarea.id}
                        </span>
                      </td>
                      <td className="px-2 py-2.5">
                        <button
                          className="text-sm text-[#FAFAFA] text-left hover:text-[#818CF8] transition-colors truncate max-w-xs"
                          onClick={() => seleccionarTarea(tarea)}
                        >
                          {tarea.titulo}
                        </button>
                      </td>
                      <td className="px-2 py-2.5"><InlineEstado tarea={tarea} /></td>
                      <td className="px-2 py-2.5"><InlinePrioridad tarea={tarea} /></td>
                      <td className="px-2 py-2.5"><InlineAsignado tarea={tarea} /></td>
                      <td className="px-2 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {tareaEtiquetas.slice(0, 2).map(e => <Badge key={e.id} color={e.color} label={e.nombre} small />)}
                          {tareaEtiquetas.length > 2 && <span className="text-[10px] text-[#52525B]">+{tareaEtiquetas.length - 2}</span>}
                        </div>
                      </td>
                      <td className="px-2 py-2.5">
                        <input
                          type="date"
                          value={tarea.fechaLimite ? tarea.fechaLimite.split('T')[0] : ''}
                          onChange={e => actualizarTarea(tarea.id, { fechaLimite: e.target.value ? new Date(e.target.value).toISOString() : null })}
                          className="text-xs bg-transparent outline-none cursor-pointer"
                          style={{ color: vencida ? '#EF4444' : '#A1A1AA', colorScheme: 'dark' }}
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={tarea.estimacionHoras ?? ''}
                            onChange={e => actualizarTarea(tarea.id, { estimacionHoras: e.target.value ? Number(e.target.value) : null })}
                            className="w-10 text-xs bg-transparent text-[#A1A1AA] outline-none"
                            min={0}
                          />
                          {tarea.estimacionHoras && <span className="text-[10px] text-[#52525B]">h</span>}
                        </div>
                      </td>
                    </motion.tr>
                  )
                })}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
