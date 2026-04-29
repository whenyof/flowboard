'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MoreHorizontal, ChevronDown, Plus, Check, Trash2 } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { Avatar, AvatarVacio } from '@/components/shared/Avatar'
import { Badge } from '@/components/shared/Badge'
import { StatusDot } from '@/components/shared/StatusDot'
import { PriorityIcon } from '@/components/shared/PriorityIcon'
import { SubtaskList } from './SubtaskList'
import { CommentSection } from './CommentSection'
import { ActivityLog } from './ActivityLog'
import {
  ETIQUETA_ESTADO, ETIQUETA_PRIORIDAD, COLOR_ESTADO, COLOR_PRIORIDAD,
  formatearFecha, generarId,
} from '@/lib/utils'
import type { EstadoTarea, PrioridadTarea } from '@/lib/types'

const ESTADOS: EstadoTarea[] = ['backlog', 'pendiente', 'en_progreso', 'en_revision', 'completada', 'cancelada']
const PRIORIDADES: PrioridadTarea[] = ['urgente', 'alta', 'media', 'baja']

export function TaskDetailPanel() {
  const { state, seleccionarTarea, actualizarTarea, eliminarTarea, equipo, etiquetas, mostrarToast } = useProject()
  const tarea = state.tareaSeleccionada
  const [editandoTitulo, setEditandoTitulo] = useState(false)
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [dropdownEstado, setDropdownEstado] = useState(false)
  const [dropdownPrioridad, setDropdownPrioridad] = useState(false)
  const [dropdownAsignado, setDropdownAsignado] = useState(false)
  const tituloRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (tarea) {
      setTitulo(tarea.titulo)
      setDescripcion(tarea.descripcion)
    }
  }, [tarea?.id])

  useEffect(() => {
    if (editandoTitulo) tituloRef.current?.focus()
  }, [editandoTitulo])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') seleccionarTarea(null)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [seleccionarTarea])

  if (!tarea) return null

  const asignado = tarea.asignadoA ? equipo.find(u => u.id === tarea.asignadoA) : null
  const proyecto = state.proyectos.find(p => p.id === tarea.proyectoId)

  function guardarTitulo() {
    if (titulo.trim() && titulo !== tarea!.titulo) {
      actualizarTarea(tarea!.id, { titulo: titulo.trim() })
    }
    setEditandoTitulo(false)
  }

  function cambiarEstado(estado: EstadoTarea) {
    actualizarTarea(tarea!.id, { estado })
    setDropdownEstado(false)
    mostrarToast('info', `Estado cambiado a ${ETIQUETA_ESTADO[estado]}`)
  }

  function cambiarPrioridad(prioridad: PrioridadTarea) {
    actualizarTarea(tarea!.id, { prioridad })
    setDropdownPrioridad(false)
  }

  function cambiarAsignado(id: string | null) {
    actualizarTarea(tarea!.id, { asignadoA: id })
    setDropdownAsignado(false)
  }

  function handleEliminar() {
    eliminarTarea(tarea!.id)
    seleccionarTarea(null)
    mostrarToast('exito', 'Tarea eliminada')
    setMenuAbierto(false)
  }

  function toggleEtiqueta(etiquetaId: string) {
    const current = tarea!.etiquetas
    const next = current.includes(etiquetaId)
      ? current.filter(e => e !== etiquetaId)
      : [...current, etiquetaId]
    actualizarTarea(tarea!.id, { etiquetas: next })
  }

  return (
    <AnimatePresence>
      <motion.div
        key="panel"
        initial={{ x: 480, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 480, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 right-0 h-full z-40 flex flex-col overflow-hidden"
        style={{
          width: 480,
          backgroundColor: '#111113',
          borderLeft: '1px solid #27272A',
        }}
      >
        <div className="flex-1 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center gap-2 px-5 pt-4 pb-3" style={{ borderBottom: '1px solid #27272A' }}>
            <span
              className="text-xs font-medium"
              style={{ color: '#52525B', fontFamily: 'JetBrains Mono, monospace' }}
            >
              {tarea.id}
            </span>

            {/* Estado pill */}
            <div className="relative">
              <button
                onClick={() => setDropdownEstado(!dropdownEstado)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: `${COLOR_ESTADO[tarea.estado]}15`,
                  color: COLOR_ESTADO[tarea.estado],
                  border: `1px solid ${COLOR_ESTADO[tarea.estado]}30`,
                }}
              >
                <StatusDot estado={tarea.estado} />
                {ETIQUETA_ESTADO[tarea.estado]}
                <ChevronDown size={11} />
              </button>
              <AnimatePresence>
                {dropdownEstado && (
                  <Dropdown onClose={() => setDropdownEstado(false)}>
                    {ESTADOS.map(e => (
                      <button
                        key={e}
                        onClick={() => cambiarEstado(e)}
                        className="flex items-center gap-2 w-full px-3 py-1.5 text-left text-sm transition-colors hover:bg-[#27272A] rounded"
                        style={{ color: e === tarea.estado ? COLOR_ESTADO[e] : '#A1A1AA' }}
                      >
                        <StatusDot estado={e} />
                        {ETIQUETA_ESTADO[e]}
                        {e === tarea.estado && <Check size={12} className="ml-auto" />}
                      </button>
                    ))}
                  </Dropdown>
                )}
              </AnimatePresence>
            </div>

            <div className="ml-auto flex items-center gap-1">
              <div className="relative">
                <button
                  onClick={() => setMenuAbierto(!menuAbierto)}
                  className="w-7 h-7 rounded-md flex items-center justify-center text-[#52525B] hover:text-[#A1A1AA] hover:bg-[#27272A] transition-colors"
                >
                  <MoreHorizontal size={15} />
                </button>
                <AnimatePresence>
                  {menuAbierto && (
                    <Dropdown onClose={() => setMenuAbierto(false)}>
                      <button
                        onClick={handleEliminar}
                        className="flex items-center gap-2 w-full px-3 py-1.5 text-left text-sm text-[#EF4444] hover:bg-[#EF444410] rounded transition-colors"
                      >
                        <Trash2 size={13} />
                        Eliminar tarea
                      </button>
                    </Dropdown>
                  )}
                </AnimatePresence>
              </div>
              <button
                onClick={() => seleccionarTarea(null)}
                className="w-7 h-7 rounded-md flex items-center justify-center text-[#52525B] hover:text-[#A1A1AA] hover:bg-[#27272A] transition-colors"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Título */}
          <div className="px-5 py-4">
            {editandoTitulo ? (
              <input
                ref={tituloRef}
                value={titulo}
                onChange={e => setTitulo(e.target.value)}
                onBlur={guardarTitulo}
                onKeyDown={e => { if (e.key === 'Enter') guardarTitulo() }}
                className="w-full text-xl font-semibold text-[#FAFAFA] bg-transparent outline-none border-b border-[#818CF8]"
                style={{ letterSpacing: '-0.02em' }}
              />
            ) : (
              <h2
                className="text-xl font-semibold text-[#FAFAFA] cursor-text"
                style={{ letterSpacing: '-0.02em' }}
                onClick={() => setEditandoTitulo(true)}
              >
                {tarea.titulo || <span className="text-[#3F3F46]">Sin título</span>}
              </h2>
            )}
          </div>

          {/* Metadatos */}
          <div className="px-5 pb-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
            <MetaRow label="Prioridad">
              <div className="relative">
                <button
                  onClick={() => setDropdownPrioridad(!dropdownPrioridad)}
                  className="flex items-center gap-1.5 text-sm"
                  style={{ color: COLOR_PRIORIDAD[tarea.prioridad] }}
                >
                  <PriorityIcon prioridad={tarea.prioridad} />
                  {ETIQUETA_PRIORIDAD[tarea.prioridad]}
                  <ChevronDown size={11} />
                </button>
                <AnimatePresence>
                  {dropdownPrioridad && (
                    <Dropdown onClose={() => setDropdownPrioridad(false)}>
                      {PRIORIDADES.map(p => (
                        <button
                          key={p}
                          onClick={() => cambiarPrioridad(p)}
                          className="flex items-center gap-2 w-full px-3 py-1.5 text-left text-sm transition-colors hover:bg-[#27272A] rounded"
                          style={{ color: p === tarea.prioridad ? COLOR_PRIORIDAD[p] : '#A1A1AA' }}
                        >
                          <PriorityIcon prioridad={p} />
                          {ETIQUETA_PRIORIDAD[p]}
                          {p === tarea.prioridad && <Check size={12} className="ml-auto" />}
                        </button>
                      ))}
                    </Dropdown>
                  )}
                </AnimatePresence>
              </div>
            </MetaRow>

            <MetaRow label="Asignado">
              <div className="relative">
                <button
                  onClick={() => setDropdownAsignado(!dropdownAsignado)}
                  className="flex items-center gap-1.5 text-sm text-[#A1A1AA]"
                >
                  {asignado
                    ? <><Avatar nombre={asignado.nombre} iniciales={asignado.avatar} color={asignado.color} size={18} /> {asignado.nombre.split(' ')[0]}</>
                    : <><AvatarVacio size={18} /> Sin asignar</>
                  }
                  <ChevronDown size={11} />
                </button>
                <AnimatePresence>
                  {dropdownAsignado && (
                    <Dropdown onClose={() => setDropdownAsignado(false)}>
                      <button
                        onClick={() => cambiarAsignado(null)}
                        className="flex items-center gap-2 w-full px-3 py-1.5 text-left text-sm text-[#A1A1AA] hover:bg-[#27272A] rounded transition-colors"
                      >
                        <AvatarVacio size={20} /> Sin asignar
                        {!tarea.asignadoA && <Check size={12} className="ml-auto" />}
                      </button>
                      {equipo.map(u => (
                        <button
                          key={u.id}
                          onClick={() => cambiarAsignado(u.id)}
                          className="flex items-center gap-2 w-full px-3 py-1.5 text-left text-sm text-[#A1A1AA] hover:bg-[#27272A] rounded transition-colors"
                        >
                          <Avatar nombre={u.nombre} iniciales={u.avatar} color={u.color} size={20} />
                          {u.nombre}
                          {tarea.asignadoA === u.id && <Check size={12} className="ml-auto" />}
                        </button>
                      ))}
                    </Dropdown>
                  )}
                </AnimatePresence>
              </div>
            </MetaRow>

            <MetaRow label="Proyecto">
              <span className="text-sm text-[#A1A1AA] flex items-center gap-1.5">
                {proyecto && <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: proyecto.color }} />}
                {proyecto?.nombre ?? '—'}
              </span>
            </MetaRow>

            <MetaRow label="Fecha límite">
              <input
                type="date"
                value={tarea.fechaLimite ? tarea.fechaLimite.split('T')[0] : ''}
                onChange={e => actualizarTarea(tarea.id, { fechaLimite: e.target.value ? new Date(e.target.value).toISOString() : null })}
                className="text-sm bg-transparent text-[#A1A1AA] outline-none cursor-pointer"
                style={{ colorScheme: 'dark' }}
              />
            </MetaRow>

            <MetaRow label="Estimación">
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={tarea.estimacionHoras ?? ''}
                  onChange={e => actualizarTarea(tarea.id, { estimacionHoras: e.target.value ? Number(e.target.value) : null })}
                  className="w-14 text-sm bg-transparent text-[#A1A1AA] outline-none"
                  placeholder="—"
                  min={0}
                />
                <span className="text-xs text-[#52525B]">horas</span>
              </div>
            </MetaRow>

            <MetaRow label="Creada">
              <span className="text-sm text-[#52525B]">{formatearFecha(tarea.fechaCreacion)}</span>
            </MetaRow>
          </div>

          {/* Etiquetas */}
          <div className="px-5 pb-4">
            <p className="text-xs text-[#52525B] mb-2">Etiquetas</p>
            <div className="flex flex-wrap gap-1">
              {etiquetas
                .filter(e => tarea.etiquetas.includes(e.id))
                .map(e => (
                  <button key={e.id} onClick={() => toggleEtiqueta(e.id)}>
                    <Badge color={e.color} label={e.nombre} />
                  </button>
                ))}
              <div className="relative group">
                <button className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded text-[#52525B] border border-dashed border-[#3F3F46] hover:border-[#818CF8] hover:text-[#818CF8] transition-colors">
                  <Plus size={10} />
                </button>
                <div className="absolute left-0 top-full mt-1 z-50 hidden group-focus-within:block bg-[#18181B] border border-[#27272A] rounded-lg p-1.5 w-36 shadow-xl">
                  {etiquetas.filter(e => !tarea.etiquetas.includes(e.id)).map(e => (
                    <button
                      key={e.id}
                      onClick={() => toggleEtiqueta(e.id)}
                      className="flex items-center gap-2 w-full px-2 py-1 text-xs text-[#A1A1AA] hover:bg-[#27272A] rounded transition-colors"
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: e.color }} />
                      {e.nombre}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mx-5 mb-4" style={{ height: 1, backgroundColor: '#27272A' }} />

          {/* Descripción */}
          <div className="px-5 pb-4">
            <p className="text-xs font-medium text-[#52525B] mb-2 uppercase tracking-wider">Descripción</p>
            <textarea
              value={descripcion}
              onChange={e => setDescripcion(e.target.value)}
              onBlur={() => actualizarTarea(tarea.id, { descripcion })}
              rows={3}
              placeholder="Añadir descripción..."
              className="w-full text-sm text-[#A1A1AA] bg-transparent outline-none resize-none leading-relaxed placeholder:text-[#3F3F46]"
            />
          </div>

          <div className="mx-5 mb-4" style={{ height: 1, backgroundColor: '#27272A' }} />

          {/* Subtareas */}
          <SubtaskList tarea={tarea} />

          <div className="mx-5 my-4" style={{ height: 1, backgroundColor: '#27272A' }} />

          {/* Comentarios */}
          <CommentSection tarea={tarea} />

          <div className="mx-5 my-4" style={{ height: 1, backgroundColor: '#27272A' }} />

          {/* Actividad */}
          <ActivityLog tarea={tarea} />

          <div className="h-8" />
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-[#52525B]">{label}</p>
      {children}
    </div>
  )
}

function Dropdown({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -4 }}
        transition={{ duration: 0.12 }}
        className="absolute left-0 top-full mt-1 z-50 p-1 rounded-lg shadow-xl min-w-[160px]"
        style={{ backgroundColor: '#1F1F23', border: '1px solid #27272A' }}
      >
        {children}
      </motion.div>
    </>
  )
}
