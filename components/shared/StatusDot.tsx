import { CircleDashed, Circle, Loader, Eye, CheckCircle, XCircle } from 'lucide-react'
import type { EstadoTarea } from '@/lib/types'
import { COLOR_ESTADO, ETIQUETA_ESTADO } from '@/lib/utils'

interface StatusDotProps {
  estado: EstadoTarea
  size?: number
  showLabel?: boolean
}

export function StatusIcon({ estado, size = 14 }: { estado: EstadoTarea; size?: number }) {
  const color = COLOR_ESTADO[estado]
  const props = { size, style: { color }, strokeWidth: 1.75 }

  if (estado === 'backlog') return <CircleDashed {...props} />
  if (estado === 'pendiente') return <Circle {...props} />
  if (estado === 'en_progreso') return <Loader {...props} className="animate-spin-slow" />
  if (estado === 'en_revision') return <Eye {...props} />
  if (estado === 'completada') return <CheckCircle {...props} />
  if (estado === 'cancelada') return <XCircle {...props} />
  return null
}

export function StatusDot({ estado, size = 14, showLabel = false }: StatusDotProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <StatusIcon estado={estado} size={size} />
      {showLabel && (
        <span className="text-xs font-medium" style={{ color: COLOR_ESTADO[estado] }}>
          {ETIQUETA_ESTADO[estado]}
        </span>
      )}
    </span>
  )
}
