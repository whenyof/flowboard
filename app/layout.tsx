import type { Metadata } from 'next'
import './globals.css'
import { ProjectProvider } from '@/contexts/ProjectContext'
import { ToastContainer } from '@/components/shared/Toast'

export const metadata: Metadata = {
  title: 'FlowBoard — Gestiona. Organiza. Entrega.',
  description: 'Herramienta de gestión de proyectos para equipos pequeños.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full">
      <body className="h-full bg-[#09090B] text-[#FAFAFA] antialiased">
        <ProjectProvider>
          {children}
          <ToastContainer />
        </ProjectProvider>
      </body>
    </html>
  )
}
