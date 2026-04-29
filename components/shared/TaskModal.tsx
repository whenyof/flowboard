'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, ChevronDown } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { Avatar, AvatarVacio } from './Avatar'
import { Badge } from './Badge'
import { StatusDot } from './StatusDot'
import { PriorityIcon } from './PriorityIcon'
import { ETIQUETA_ESTADO, ETIQUETA_PRIORIDAD, COLOR_ESTADO, COLOR_PRIORIDAD } from '@/lib/utils'
import type { EstadoTarea, PrioridadTarea } from '@/lib/types'

const ESTADOS: EstadoTarea[] = ['backlog', 'pendiente', 'en_progreso', 'en_revision', 'completada', 'cancelada']
const PRIORIDADES: PrioridadTarea[] = ['urgente', 'alta', 'media', 'baja']

export function TaskModal() {
  const { state, cerrarModalTarea, crearTarea, equipo, etiquetas, mostrarToast } = useProject()
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [proyectoId, setProyectoId] = useState(state.proyectos[0]?.id ?? 'P1')
  const [estadoTarea, setEstadoTarea] = useState<EstadoTarea>('pendiente')
  const [prioridad, setPrioridad] = useState<PrioridadTarea>('media')
  const [asignadoA, setAsignadoA] = useState<string | null>(null)
  const [etiquetasSeleccionadas, setEtiquetasSeleccionadas] = useState<string[]>([])
  const [fechaLimite, setFechaLimite] = useState('')
  const [estimacion, setEstimacion] = useState('')
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (state.modalTareaAbierto) {
      setTimeout(() => titleRef.current?.focus(), 50)
      setTitulo('')
      setDescripcion('')
      setProyectoId(state.proyectos[0]?.id ?? 'P1')
      setEstadoTarea('pendiente')
      setPrioridad('media')
      setAsignadoA(null)
      setEtiquetasSeleccionadas([])
      setFechaLimite('')
      setEstimacion('')
    }
  }, [state.modalTareaAbierto, state.proyectos])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrarModalTarea()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [cerrarModalTarea])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!titulo.trim()) return
    crearTarea({
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      proyectoId,
      estado: estadoTarea,
      prioridad,
      asignadoA,
      etiquetas: etiquetasSeleccionadas,
      fechaLimite: fechaLimite ? new Date(fechaLimite).toISOString() : null,
      estimacionHoras: estimacion ? Number(estimacion) : null,
    })
    mostrarToast('exito', 'Tarea creada correctamente')
    cerrarModalTarea()
  }

  function toggleEtiqueta(id: string) {
    setEtiquetasSeleccionadas(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    )
  }

  const asignado = asignadoA ? equipo.find(u => u.id === asignadoA) : null

  return (
    <AnimatePresence>
      {state.modalTareaAbierto && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(9,9,11,0.7)' }}
            onClick={cerrarModalTarea}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-all w-full max-h-[90vh] overflow-y-auto rounded-2xl"
              style={{
                maxWidth: 560,
                backgroundColor: '#111113',
                border: '1px solid #27272A',
              }}
            >
              <form onSubmit={handleSubmit}>
                {/* Header */}
                <div className="flex items-center justify-between px-5 pt-5 pb-4">
                  <h2 className="text-base font-semibold text-[#FAFAFA]" style={{ letterSpacing: '-0.02em' }}>
                    Nueva tarea
                  </h2>
                  <button type="button" onClick={cerrarModalTarea} className="text-[#52525B] hover:text-[#A1A1AA] transition-colors">
                    <X size={16} />
                  </button>
                </div>

                <div className="px-5 pb-5 flex flex-col gap-4">
                  {/* Título */}
                  <input
                    ref={titleRef}
                    value={titulo}
                    onChange={e => setTitulo(e.target.value)}
                    placeholder="Título de la tarea..."
                    required
                    className="w-full text-lg font-medium text-[#FAFAFA] bg-transparent outline-none placeholder:text-[#3F3F46]"
                    style={{ letterSpacing: '-0.01em' }}
                  />

                  {/* Descripción */}
                  <textarea
                    value={descripcion}
                    onChange={e => setDescripcion(e.target.value)}
                    placeholder="Descripción (opcional)..."
                    rows={2}
                    className="w-full text-sm text-[#A1A1AA] bg-transparent outline-none resize-none placeholder:text-[#3F3F46] leading-relaxed"
                  />

                  <div className="h-px bg-[#27272A]" />

                  {/* Grid de campos */}
                  <div className="grid grid-cols-2 gap-3">
                    <SelectField label="Proyecto">
                      <select
                        value={proyectoId}
                        onChange={e => setProyectoId(e.target.value)}
                        className="w-full bg-[#18181B] text-sm text-[#A1A1AA] rounded-lg px-3 py-2 outline-none"
                        style={{ border: '1px solid #27272A', colorScheme: 'dark' }}
                      >
                        {state.proyectos.map(p => (
                          <option key={p.id} value={p.id}>{p.nombre}</option>
                        ))}
                      </select>
                    </SelectField>

                    <SelectField label="Estado">
                      <select
                        value={estadoTarea}
                        onChange={e => setEstadoTarea(e.target.value as EstadoTarea)}
                        className="w-full bg-[#18181B] text-sm text-[#A1A1AA] rounded-lg px-3 py-2 outline-none"
                        style={{ border: '1px solid #27272A', colorScheme: 'dark' }}
                      >
                        {ESTADOS.map(e => (
                          <option key={e} value={e}>{ETIQUETA_ESTADO[e]}</option>
                        ))}
                      </select>
                    </SelectField>

                    <SelectField label="Prioridad">
                      <select
                        value={prioridad}
                        onChange={e => setPrioridad(e.target.value as PrioridadTarea)}
                        className="w-full bg-[#18181B] text-sm text-[#A1A1AA] rounded-lg px-3 py-2 outline-none"
                        style={{ border: '1px solid #27272A', colorScheme: 'dark' }}
                      >
                        {PRIORIDADES.map(p => (
                          <option key={p} value={p}>{ETIQUETA_PRIORIDAD[p]}</option>
                        ))}
                      </select>
                    </SelectField>

                    <SelectField label="Asignado">
                      <select
                        value={asignadoA ?? ''}
                        onChange={e => setAsignadoA(e.target.value || null)}
                        className="w-full bg-[#18181B] text-sm text-[#A1A1AA] rounded-lg px-3 py-2 outline-none"
                        style={{ border: '1px solid #27272A', colorScheme: 'dark' }}
                      >
                        <option value="">Sin asignar</option>
                        {equipo.map(u => (
                          <option key={u.id} value={u.id}>{u.nombre}</option>
                        ))}
                      </select>
                    </SelectField>

                    <SelectField label="Fecha límite">
                      <input
                        type="date"
                        value={fechaLimite}
                        onChange={e => setFechaLimite(e.target.value)}
                        className="w-full bg-[#18181B] text-sm text-[#A1A1AA] rounded-lg px-3 py-2 outline-none"
                        style={{ border: '1px solid #27272A', colorScheme: 'dark' }}
                      />
                    </SelectField>

                    <SelectField label="Estimación (horas)">
                      <input
                        type="number"
                        value={estimacion}
                        onChange={e => setEstimacion(e.target.value)}
                        placeholder="—"
                        min={0}
                        className="w-full bg-[#18181B] text-sm text-[#A1A1AA] rounded-lg px-3 py-2 outline-none placeholder:text-[#3F3F46]"
                        style={{ border: '1px solid #27272A' }}
                      />
                    </SelectField>
                  </div>

                  {/* Etiquetas */}
                  <SelectField label="Etiquetas">
                    <div className="flex flex-wrap gap-1.5">
                      {etiquetas.map(e => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => toggleEtiqueta(e.id)}
                          className="transition-opacity"
                          style={{ opacity: etiquetasSeleccionadas.includes(e.id) ? 1 : 0.4 }}
                        >
                          <Badge color={e.color} label={e.nombre} />
                        </button>
                      ))}
                    </div>
                  </SelectField>
                </div>

                {/* Footer */}
                <div
                  className="flex justify-end gap-2 px-5 py-4"
                  style={{ borderTop: '1px solid #27272A' }}
                >
                  <button
                    type="button"
                    onClick={cerrarModalTarea}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
                    style={{ border: '1px solid #27272A' }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={!titulo.trim()}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-40"
                    style={{ backgroundColor: '#818CF8' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#6366F1')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#818CF8')}
                  >
                    Crear tarea
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

function SelectField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-[#52525B] mb-1.5">{label}</p>
      {children}
    </div>
  )
}
