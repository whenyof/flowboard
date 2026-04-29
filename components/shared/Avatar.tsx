'use client'

import { useState } from 'react'

interface AvatarProps {
  nombre: string
  iniciales: string
  color: string
  size?: number
  showTooltip?: boolean
}

export function Avatar({ nombre, iniciales, color, size = 28, showTooltip = false }: AvatarProps) {
  const [tooltip, setTooltip] = useState(false)

  return (
    <div className="relative inline-flex" style={{ width: size, height: size }}>
      <div
        className="rounded-full flex items-center justify-center text-white font-medium select-none"
        style={{
          width: size,
          height: size,
          backgroundColor: `${color}22`,
          border: `1.5px solid ${color}55`,
          fontSize: size * 0.36,
          color,
          fontFamily: 'Inter, sans-serif',
          letterSpacing: '-0.01em',
        }}
        onMouseEnter={() => showTooltip && setTooltip(true)}
        onMouseLeave={() => showTooltip && setTooltip(false)}
      >
        {iniciales}
      </div>
      {showTooltip && tooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 pointer-events-none">
          <div className="bg-[#27272A] text-[#FAFAFA] text-xs px-2 py-1 rounded-md whitespace-nowrap shadow-lg">
            {nombre}
          </div>
        </div>
      )}
    </div>
  )
}

export function AvatarVacio({ size = 28 }: { size?: number }) {
  return (
    <div
      className="rounded-full border-dashed border flex items-center justify-center"
      style={{ width: size, height: size, borderColor: '#3F3F46' }}
    />
  )
}
