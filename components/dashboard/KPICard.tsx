'use client'

import type { ReactNode } from 'react'

interface KPICardProps {
  titulo: string
  valor: number | string
  subtitulo?: string
  color?: string
  children?: ReactNode
}

export function KPICard({ titulo, valor, subtitulo, color = '#818CF8', children }: KPICardProps) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-3"
      style={{ backgroundColor: '#18181B', border: '1px solid #27272A' }}
    >
      <div>
        <p className="text-xs font-medium text-[#52525B] uppercase tracking-wider mb-1">{titulo}</p>
        <p className="text-3xl font-semibold" style={{ color, letterSpacing: '-0.03em', fontFamily: 'Inter, sans-serif' }}>
          {valor}
        </p>
        {subtitulo && <p className="text-xs text-[#52525B] mt-1">{subtitulo}</p>}
      </div>
      {children}
    </div>
  )
}
