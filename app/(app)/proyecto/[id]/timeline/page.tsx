'use client'

import { use } from 'react'
import { Header } from '@/components/layout/Header'
import { TimelineView } from '@/components/timeline/TimelineView'

interface Props { params: Promise<{ id: string }> }

export default function TimelinePage({ params }: Props) {
  const { id } = use(params)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header proyectoId={id} />
      <div className="flex-1 overflow-hidden">
        <TimelineView proyectoId={id} />
      </div>
    </div>
  )
}
