'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, FileText, Folder } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { StatusDot } from './StatusDot'
import { buscarTareas } from '@/lib/utils'
import type { Tarea } from '@/lib/types'

export function SearchModal() {
  const { state, cerrarBusqueda, seleccionarTarea } = useProject()
  const [query, setQuery] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultados = buscarTareas(state.tareas, query)

  useEffect(() => {
    if (state.busquedaAbierta) {
      setTimeout(() => inputRef.current?.focus(), 50)
      setQuery('')
      setSelectedIdx(0)
    }
  }, [state.busquedaAbierta])

  useEffect(() => { setSelectedIdx(0) }, [query])

  function seleccionar(tarea: Tarea) {
    seleccionarTarea(tarea)
    cerrarBusqueda()
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIdx(i => Math.min(i + 1, resultados.length - 1))
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIdx(i => Math.max(i - 1, 0))
    }
    if (e.key === 'Enter' && resultados[selectedIdx]) {
      seleccionar(resultados[selectedIdx])
    }
    if (e.key === 'Escape') cerrarBusqueda()
  }

  return (
    <AnimatePresence>
      {state.busquedaAbierta && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(9,9,11,0.7)' }}
            onClick={cerrarBusqueda}
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-all w-full rounded-2xl overflow-hidden shadow-2xl"
              style={{
                maxWidth: 640,
                backgroundColor: '#111113',
                border: '1px solid #27272A',
              }}
            >
              {/* Input de búsqueda */}
              <div className="flex items-center gap-3 px-4 py-3.5" style={{ borderBottom: '1px solid #27272A' }}>
                <Search size={16} className="text-[#52525B] shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Buscar tareas, proyectos, miembros..."
                  className="flex-1 bg-transparent text-[#FAFAFA] outline-none text-sm placeholder:text-[#3F3F46]"
                />
                <kbd className="text-[10px] text-[#3F3F46] font-medium border border-[#3F3F46] rounded px-1.5 py-0.5">ESC</kbd>
              </div>

              {/* Resultados */}
              {query.trim() && (
                <div className="max-h-96 overflow-y-auto py-1.5">
                  {resultados.length > 0 ? (
                    resultados.map((t, i) => {
                      const proyecto = state.proyectos.find(p => p.id === t.proyectoId)
                      return (
                        <button
                          key={t.id}
                          onClick={() => seleccionar(t)}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors"
                          style={{ backgroundColor: i === selectedIdx ? '#27272A' : 'transparent' }}
                          onMouseEnter={() => setSelectedIdx(i)}
                        >
                          <FileText size={14} className="text-[#52525B] shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className="text-[10px] text-[#52525B]"
                                style={{ fontFamily: 'JetBrains Mono, monospace' }}
                              >
                                {t.id}
                              </span>
                              <span className="text-sm text-[#FAFAFA] truncate">{t.titulo}</span>
                            </div>
                            {proyecto && (
                              <div className="flex items-center gap-1 mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: proyecto.color }} />
                                <span className="text-[10px] text-[#52525B]">{proyecto.nombre}</span>
                              </div>
                            )}
                          </div>
                          <StatusDot estado={t.estado} showLabel />
                        </button>
                      )
                    })
                  ) : (
                    <div className="px-4 py-8 text-center">
                      <p className="text-sm text-[#52525B]">No se encontraron resultados para &ldquo;{query}&rdquo;</p>
                    </div>
                  )}
                </div>
              )}

              {/* Footer */}
              {!query.trim() && (
                <div className="px-4 py-6 text-center">
                  <p className="text-sm text-[#3F3F46]">Escribe para buscar tareas, proyectos y más</p>
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
