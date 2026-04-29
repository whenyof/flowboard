import type { PrioridadTarea } from '@/lib/types'

interface PriorityIconProps {
  prioridad: PrioridadTarea
  size?: number
}

export function PriorityIcon({ prioridad, size = 14 }: PriorityIconProps) {
  if (prioridad === 'urgente') {
    return (
      <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
        <path d="M7 1L13 13H1L7 1Z" fill="#EF4444" />
      </svg>
    )
  }
  if (prioridad === 'alta') {
    return (
      <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
        <path d="M7 1L13 13H1L7 1Z" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
      </svg>
    )
  }
  if (prioridad === 'media') {
    return (
      <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
        <rect x="1" y="1" width="12" height="12" rx="2" fill="#3B82F6" fillOpacity="0.25" stroke="#3B82F6" strokeWidth="1.5" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="5.5" stroke="#6B7280" strokeWidth="1.5" />
    </svg>
  )
}
