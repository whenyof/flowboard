'use client'

import { use } from 'react'
import { Header } from '@/components/layout/Header'
import { CalendarView } from '@/components/calendar/CalendarView'

interface Props { params: Promise<{ id: string }> }

export default function CalendarioPage({ params }: Props) {
  const { id } = use(params)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header proyectoId={id} />
      <div className="flex-1 overflow-hidden">
        <CalendarView proyectoId={id} />
      </div>
    </div>
  )
}
