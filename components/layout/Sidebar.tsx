'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Inbox, UserCheck, LayoutDashboard, Settings, ChevronLeft,
  Search, Plus, Rocket, Globe, Smartphone, Circle,
} from 'lucide-react'
import { useProject } from '@/contexts/ProjectContext'
import { Avatar } from '@/components/shared/Avatar'

const ICONOS_PROYECTO: Record<string, React.ReactNode> = {
  rocket: <Rocket size={14} />,
  globe: <Globe size={14} />,
  smartphone: <Smartphone size={14} />,
}

export function Sidebar() {
  const { state, equipo, usuarioActual, toggleSidebar, abrirBusqueda, abrirModalTarea } = useProject()
  const pathname = usePathname()
  const colapsado = state.sidebarColapsado

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        abrirBusqueda()
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        abrirModalTarea()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [abrirBusqueda, abrirModalTarea])

  const navItems = [
    { href: '/inbox', label: 'Inbox', icon: <Inbox size={16} />, badge: 3 },
    { href: '/mis-tareas', label: 'Mis tareas', icon: <UserCheck size={16} /> },
    { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
  ]

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <motion.aside
      animate={{ width: colapsado ? 64 : 240 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="h-full flex flex-col shrink-0 overflow-hidden"
      style={{
        backgroundColor: '#09090B',
        borderRight: '1px solid #27272A',
      }}
    >
      {/* Header del sidebar */}
      <div className="h-14 flex items-center justify-between px-3 shrink-0" style={{ borderBottom: '1px solid #27272A' }}>
        <AnimatePresence mode="wait">
          {!colapsado ? (
            <motion.div
              key="expanded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2"
            >
              <div className="w-6 h-6 rounded-md bg-[#818CF8] flex items-center justify-center">
                <LayoutDashboard size={13} className="text-white" />
              </div>
              <span className="font-semibold text-[#FAFAFA] text-sm tracking-tight">FlowBoard</span>
            </motion.div>
          ) : (
            <motion.div
              key="collapsed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="mx-auto"
            >
              <div className="w-6 h-6 rounded-md bg-[#818CF8] flex items-center justify-center">
                <LayoutDashboard size={13} className="text-white" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={toggleSidebar}
          className="w-6 h-6 rounded-md flex items-center justify-center text-[#52525B] hover:text-[#A1A1AA] hover:bg-[#18181B] transition-colors shrink-0"
        >
          <motion.div animate={{ rotate: colapsado ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronLeft size={14} />
          </motion.div>
        </button>
      </div>

      {/* Buscador */}
      {!colapsado && (
        <div className="px-3 pt-3 pb-2 shrink-0">
          <button
            onClick={abrirBusqueda}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-[#52525B] hover:text-[#A1A1AA] transition-colors text-sm"
            style={{ backgroundColor: '#18181B', border: '1px solid #27272A' }}
          >
            <Search size={13} />
            <span className="flex-1 text-left text-xs">Buscar tareas...</span>
            <kbd className="text-[10px] text-[#3F3F46] font-medium">⌘K</kbd>
          </button>
        </div>
      )}

      {colapsado && (
        <div className="px-3 pt-3 pb-2 shrink-0">
          <button
            onClick={abrirBusqueda}
            className="w-full flex items-center justify-center py-2 rounded-md text-[#52525B] hover:text-[#A1A1AA] hover:bg-[#18181B] transition-colors"
          >
            <Search size={16} />
          </button>
        </div>
      )}

      <div className="mx-3 shrink-0" style={{ height: 1, backgroundColor: '#27272A' }} />

      {/* Navegación principal */}
      <nav className="px-2 pt-2 pb-1 flex flex-col gap-0.5 shrink-0">
        {navItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors relative group"
            style={{
              color: isActive(item.href) ? '#818CF8' : '#A1A1AA',
              backgroundColor: isActive(item.href) ? 'rgba(129,140,248,0.08)' : 'transparent',
            }}
            onMouseEnter={e => {
              if (!isActive(item.href)) {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.04)'
                ;(e.currentTarget as HTMLElement).style.color = '#FAFAFA'
              }
            }}
            onMouseLeave={e => {
              if (!isActive(item.href)) {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
                ;(e.currentTarget as HTMLElement).style.color = '#A1A1AA'
              }
            }}
          >
            <span className="shrink-0">{item.icon}</span>
            {!colapsado && (
              <AnimatePresence>
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex-1 truncate"
                >
                  {item.label}
                </motion.span>
              </AnimatePresence>
            )}
            {!colapsado && item.badge && (
              <span className="text-[10px] font-medium rounded-full px-1.5 py-0.5"
                style={{ backgroundColor: '#818CF822', color: '#818CF8' }}>
                {item.badge}
              </span>
            )}
            {colapsado && item.badge && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#818CF8]" />
            )}
          </Link>
        ))}
      </nav>

      <div className="mx-3 my-1 shrink-0" style={{ height: 1, backgroundColor: '#27272A' }} />

      {/* Proyectos */}
      <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col gap-0.5">
        {!colapsado && (
          <p className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-widest" style={{ color: '#52525B' }}>
            Proyectos
          </p>
        )}
        {state.proyectos.map(proyecto => {
          const estaActivo = pathname.includes(`/proyecto/${proyecto.id}`)
          return (
            <Link
              key={proyecto.id}
              href={`/proyecto/${proyecto.id}/tablero`}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors"
              style={{
                color: estaActivo ? '#818CF8' : '#A1A1AA',
                backgroundColor: estaActivo ? 'rgba(129,140,248,0.08)' : 'transparent',
              }}
              onMouseEnter={e => {
                if (!estaActivo) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.04)'
                  ;(e.currentTarget as HTMLElement).style.color = '#FAFAFA'
                }
              }}
              onMouseLeave={e => {
                if (!estaActivo) {
                  (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
                  ;(e.currentTarget as HTMLElement).style.color = '#A1A1AA'
                }
              }}
            >
              <span
                className="shrink-0 w-2 h-2 rounded-full"
                style={{ backgroundColor: proyecto.color }}
              />
              {!colapsado && <span className="flex-1 truncate">{proyecto.nombre}</span>}
            </Link>
          )
        })}

        {!colapsado && (
          <button
            className="flex items-center gap-2 px-2.5 py-2 rounded-md text-sm w-full text-left transition-colors"
            style={{ color: '#52525B' }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.color = '#818CF8'
              ;(e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(129,140,248,0.08)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.color = '#52525B'
              ;(e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'
            }}
          >
            <Plus size={14} />
            <span>Nuevo proyecto</span>
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="shrink-0" style={{ borderTop: '1px solid #27272A' }}>
        {/* Team avatars */}
        {!colapsado && (
          <div className="px-3 py-2 flex items-center gap-1">
            {equipo.slice(0, 5).map(u => (
              <Avatar
                key={u.id}
                nombre={u.nombre}
                iniciales={u.avatar}
                color={u.color}
                size={24}
                showTooltip
              />
            ))}
          </div>
        )}
        <div className="px-2 py-2 flex items-center gap-2">
          <Avatar
            nombre={usuarioActual.nombre}
            iniciales={usuarioActual.avatar}
            color={usuarioActual.color}
            size={32}
          />
          {!colapsado && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-[#FAFAFA] truncate">{usuarioActual.nombre}</p>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                <p className="text-[10px] text-[#52525B]">Online</p>
              </div>
            </div>
          )}
          {!colapsado && (
            <button className="text-[#52525B] hover:text-[#A1A1AA] transition-colors">
              <Settings size={14} />
            </button>
          )}
        </div>
      </div>
    </motion.aside>
  )
}
