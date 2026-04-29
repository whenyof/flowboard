'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProject } from '@/contexts/ProjectContext'
import { Avatar } from '@/components/shared/Avatar'
import { fechaRelativa, generarId } from '@/lib/utils'
import type { Tarea } from '@/lib/types'

export function CommentSection({ tarea }: { tarea: Tarea }) {
  const { actualizarTarea, equipo, usuarioActual } = useProject()
  const [texto, setTexto] = useState('')
  const [focused, setFocused] = useState(false)

  function agregarComentario() {
    if (!texto.trim()) return
    actualizarTarea(tarea.id, {
      comentarios: [
        ...tarea.comentarios,
        {
          id: generarId(),
          autorId: usuarioActual.id,
          texto: texto.trim(),
          fecha: new Date().toISOString(),
        },
      ],
    })
    setTexto('')
    setFocused(false)
  }

  return (
    <div className="px-5">
      <p className="text-xs font-medium text-[#52525B] uppercase tracking-wider mb-3">
        Comentarios {tarea.comentarios.length > 0 && `(${tarea.comentarios.length})`}
      </p>

      {/* Lista de comentarios */}
      <div className="flex flex-col gap-4 mb-4">
        <AnimatePresence>
          {tarea.comentarios.map(c => {
            const autor = equipo.find(u => u.id === c.autorId)
            if (!autor) return null
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-2.5"
              >
                <Avatar nombre={autor.nombre} iniciales={autor.avatar} color={autor.color} size={28} />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-[#FAFAFA]">{autor.nombre}</span>
                    <span className="text-[10px] text-[#52525B]">{fechaRelativa(c.fecha)}</span>
                  </div>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed">{c.texto}</p>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Input nuevo comentario */}
      <div className="flex gap-2.5">
        <Avatar
          nombre={usuarioActual.nombre}
          iniciales={usuarioActual.avatar}
          color={usuarioActual.color}
          size={28}
        />
        <div className="flex-1">
          <textarea
            value={texto}
            onChange={e => setTexto(e.target.value)}
            onFocus={() => setFocused(true)}
            placeholder="Añadir un comentario..."
            rows={focused ? 3 : 1}
            className="w-full text-sm text-[#FAFAFA] bg-[#18181B] rounded-lg px-3 py-2 outline-none resize-none placeholder:text-[#3F3F46] transition-all"
            style={{ border: `1px solid ${focused ? '#818CF8' : '#27272A'}` }}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                agregarComentario()
              }
            }}
          />
          <AnimatePresence>
            {focused && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex justify-end mt-1.5"
              >
                <button
                  onClick={agregarComentario}
                  disabled={!texto.trim()}
                  className="px-3 py-1.5 rounded-md text-xs font-medium text-white transition-colors disabled:opacity-40"
                  style={{ backgroundColor: '#818CF8' }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#6366F1')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#818CF8')}
                >
                  Comentar
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
