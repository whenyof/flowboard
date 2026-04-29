'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import type { EstadoTarea } from '@/lib/types'

interface InlineTaskCreateProps {
  estado: EstadoTarea
  proyectoId: string
}

export function InlineTaskCreate({ estado, proyectoId }: InlineTaskCreateProps) {
  const { crearTarea, mostrarToast } = useProject()
  const [activo, setActivo] = useState(false)
  const [titulo, setTitulo] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (activo) inputRef.current?.focus()
  }, [activo])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && titulo.trim()) {
      crearTarea({
        titulo: titulo.trim(),
        descripcion: '',
        proyectoId,
        estado,
        prioridad: 'media',
        asignadoA: null,
        etiquetas: [],
        fechaLimite: null,
        estimacionHoras: null,
      })
      mostrarToast('exito', 'Tarea creada correctamente')
      setTitulo('')
      setActivo(false)
    }
    if (e.key === 'Escape') {
      setTitulo('')
      setActivo(false)
    }
  }

  if (!activo) {
    return (
      <button
        onClick={() => setActivo(true)}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs transition-colors mt-1"
        style={{ color: '#52525B' }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.color = '#A1A1AA'
          ;(e.currentTarget as HTMLElement).style.backgroundColor = '#18181B'
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.color = '#52525B'
          ;(e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
        }}
      >
        <Plus size={14} />
        Añadir tarea
      </button>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-1"
    >
      <input
        ref={inputRef}
        value={titulo}
        onChange={e => setTitulo(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => { setTitulo(''); setActivo(false) }}
        placeholder="Título de la tarea..."
        className="w-full px-3 py-2.5 rounded-lg text-sm text-[#FAFAFA] outline-none"
        style={{
          backgroundColor: '#111113',
          border: '1px solid #818CF8',
          fontFamily: 'Inter, sans-serif',
        }}
      />
      <p className="text-[10px] text-[#52525B] mt-1 px-1">Intro para crear · Esc para cancelar</p>
    </motion.div>
  )
}
