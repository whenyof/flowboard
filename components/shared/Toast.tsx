'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, Info, AlertTriangle, XCircle, X } from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import type { ToastItem } from '@/lib/types'

function Toast({ toast }: { toast: ToastItem }) {
  const { ocultarToast } = useProject()
  const [paused, setPaused] = useState(false)

  const config = {
    exito: { icon: CheckCircle, border: '#22C55E', iconColor: '#22C55E' },
    info: { icon: Info, border: '#3B82F6', iconColor: '#3B82F6' },
    warning: { icon: AlertTriangle, border: '#F59E0B', iconColor: '#F59E0B' },
    error: { icon: XCircle, border: '#EF4444', iconColor: '#EF4444' },
  }[toast.tipo]

  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-lg bg-[#18181B] border border-[#27272A] shadow-xl w-80"
      style={{ borderLeft: `3px solid ${config.border}` }}
    >
      <div className="flex items-start gap-3 p-3.5">
        <Icon size={16} style={{ color: config.iconColor }} className="mt-0.5 shrink-0" />
        <p className="text-sm text-[#FAFAFA] flex-1 leading-snug">{toast.mensaje}</p>
        <button
          onClick={() => ocultarToast(toast.id)}
          className="text-[#52525B] hover:text-[#A1A1AA] transition-colors shrink-0"
        >
          <X size={14} />
        </button>
      </div>
      <div className="h-0.5 bg-[#27272A]">
        <div
          className={`h-full toast-progress ${paused ? 'paused' : ''}`}
          style={{ backgroundColor: config.border }}
        />
      </div>
    </motion.div>
  )
}

export function ToastContainer() {
  const { state } = useProject()
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end">
      <AnimatePresence mode="sync">
        {state.toasts.map(t => <Toast key={t.id} toast={t} />)}
      </AnimatePresence>
    </div>
  )
}
