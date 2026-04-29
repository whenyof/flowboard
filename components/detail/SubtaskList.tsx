'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Check } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { generarId, calcularProgresoSubtareas } from '@/lib/utils'
import type { Tarea } from '@/lib/types'

export function SubtaskList({ tarea }: { tarea: Tarea }) {
  const { actualizarTarea } = useProject()
  const [addingNew, setAddingNew] = useState(false)
  const [newText, setNewText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const progreso = calcularProgresoSubtareas(tarea.subtareas)
  const completadas = tarea.subtareas.filter(s => s.completada).length

  useEffect(() => {
    if (addingNew) inputRef.current?.focus()
  }, [addingNew])

  function toggleSubtarea(id: string) {
    actualizarTarea(tarea.id, {
      subtareas: tarea.subtareas.map(s =>
        s.id === id ? { ...s, completada: !s.completada } : s
      ),
    })
  }

  function eliminarSubtarea(id: string) {
    actualizarTarea(tarea.id, {
      subtareas: tarea.subtareas.filter(s => s.id !== id),
    })
  }

  function addSubtarea() {
    if (!newText.trim()) return
    actualizarTarea(tarea.id, {
      subtareas: [
        ...tarea.subtareas,
        { id: generarId(), titulo: newText.trim(), completada: false },
      ],
    })
    setNewText('')
    setAddingNew(false)
  }

  return (
    <div className="px-5">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <p className="text-xs font-medium text-[#52525B] uppercase tracking-wider">Subtareas</p>
          {tarea.subtareas.length > 0 && (
            <span className="text-[10px] text-[#52525B]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {completadas}/{tarea.subtareas.length}
            </span>
          )}
        </div>
        {tarea.subtareas.length > 0 && (
          <div className="w-24 h-1 rounded-full bg-[#27272A]">
            <motion.div
              className="h-full rounded-full bg-[#818CF8]"
              animate={{ width: `${progreso}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        <AnimatePresence>
          {tarea.subtareas.map(s => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="group flex items-center gap-2 py-1 rounded-md"
            >
              <button
                onClick={() => toggleSubtarea(s.id)}
                className="w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors"
                style={{
                  backgroundColor: s.completada ? '#818CF8' : 'transparent',
                  border: `1.5px solid ${s.completada ? '#818CF8' : '#3F3F46'}`,
                }}
              >
                {s.completada && <Check size={9} className="text-white" strokeWidth={3} />}
              </button>
              <span
                className="text-sm flex-1"
                style={{
                  color: s.completada ? '#52525B' : '#A1A1AA',
                  textDecoration: s.completada ? 'line-through' : 'none',
                }}
              >
                {s.titulo}
              </span>
              <button
                onClick={() => eliminarSubtarea(s.id)}
                className="opacity-0 group-hover:opacity-100 text-[#52525B] hover:text-[#EF4444] transition-all"
              >
                <X size={12} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {addingNew ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 mt-1">
            <div className="w-4 h-4 rounded border border-[#3F3F46] shrink-0" />
            <input
              ref={inputRef}
              value={newText}
              onChange={e => setNewText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') addSubtarea()
                if (e.key === 'Escape') { setNewText(''); setAddingNew(false) }
              }}
              onBlur={() => { addSubtarea() }}
              placeholder="Nueva subtarea..."
              className="flex-1 text-sm bg-transparent text-[#FAFAFA] outline-none placeholder:text-[#3F3F46]"
            />
          </motion.div>
        ) : (
          <button
            onClick={() => setAddingNew(true)}
            className="flex items-center gap-1.5 mt-1 text-xs text-[#52525B] hover:text-[#818CF8] transition-colors"
          >
            <Plus size={13} />
            Añadir subtarea
          </button>
        )}
      </div>
    </div>
  )
}
