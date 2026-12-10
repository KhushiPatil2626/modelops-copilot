import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Box, FlaskConical, MessageSquare,
  Activity, GitBranch, Settings, Zap, Terminal,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/',            label: 'Dashboard',     icon: LayoutDashboard },
  { to: '/models',      label: 'Models',         icon: Box },
  { to: '/experiments', label: 'Experiments',    icon: FlaskConical },
  { to: '/copilot',     label: 'AI Copilot',     icon: MessageSquare, ai: true },
  { to: '/monitoring',  label: 'Monitoring',     icon: Activity },
  { to: '/pipelines',   label: 'Pipelines',      icon: GitBranch },
  { to: '/settings',    label: 'Settings',       icon: Settings },
]

export default function Sidebar() {
  const navigate = useNavigate()

  return (
    <aside
      className="relative flex h-screen w-[200px] flex-shrink-0 flex-col select-none"
      style={{
        background: 'var(--surface-1)',
        borderRight: '1px solid var(--border-subtle)',
      }}
    >
      {/* Top ambient */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(139,92,246,0.06) 0%, transparent 70%)' }} />

      {/* Logo */}
      <button
        onClick={() => navigate('/')}
        className="relative flex items-center gap-2.5 px-4 py-5 text-left w-full"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div
          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg"
          style={{ background: 'linear-gradient(135deg, #8B5CF6, #22D3EE)' }}
        >
          <Zap className="h-3.5 w-3.5 text-white" />
        </div>
        <div className="leading-none">
          <p className="text-[13px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            ModelOps
          </p>
          <p className="mt-0.5 text-[10px]" style={{ color: 'var(--text-disabled)' }}>Copilot</p>
        </div>
        {/* Version tag */}
        <span className="ml-auto text-[9px] font-semibold uppercase tracking-widest rounded px-1.5 py-0.5"
          style={{ background: 'rgba(139,92,246,0.12)', color: 'rgba(139,92,246,0.7)', border: '1px solid rgba(139,92,246,0.18)' }}>
          v1
        </span>
      </button>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-px">
        <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: 'var(--text-disabled)' }}>
          Platform
        </p>

        {NAV.map(({ to, label, icon: Icon, ai }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => cn(
              'group relative flex items-center gap-2.5 rounded-[9px] px-3 py-[7px] text-[13px] font-medium transition-colors duration-100',
              isActive ? 'text-white' : 'hover:text-white'
            )}
            style={({ isActive }) => ({
              color: isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
            })}
          >
            {({ isActive }) => (
              <>
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-[9px]"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{
                        background: ai
                          ? 'linear-gradient(135deg, rgba(139,92,246,0.18), rgba(34,211,238,0.08))'
                          : 'rgba(255,255,255,0.07)',
                        border: ai
                          ? '1px solid rgba(139,92,246,0.25)'
                          : '1px solid rgba(255,255,255,0.09)',
                      }}
                      transition={{ type: 'spring', stiffness: 450, damping: 38 }}
                    />
                  )}
                </AnimatePresence>

                {!isActive && (
                  <div className="absolute inset-0 rounded-[9px] opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: 'rgba(255,255,255,0.03)' }} />
                )}

                <Icon
                  className="relative h-[15px] w-[15px] flex-shrink-0"
                  style={{ color: isActive ? (ai ? '#a78bfa' : 'rgba(255,255,255,0.75)') : 'rgba(255,255,255,0.3)' }}
                />
                <span className="relative">{label}</span>

                {ai && (
                  <span
                    className="relative ml-auto text-[9px] font-bold uppercase tracking-widest rounded px-1 py-px"
                    style={{ background: 'rgba(139,92,246,0.15)', color: 'rgba(167,139,250,0.9)', border: '1px solid rgba(139,92,246,0.25)' }}
                  >AI</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Terminal hint */}
      <div className="px-3 py-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <button
          onClick={() => navigate('/copilot')}
          className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 transition-colors"
          style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.14)' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(139,92,246,0.11)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(139,92,246,0.06)')}
        >
          <Terminal className="h-3.5 w-3.5" style={{ color: 'rgba(139,92,246,0.7)' }} />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold" style={{ color: 'rgba(167,139,250,0.8)' }}>AI Copilot</p>
            <p className="text-[9px]" style={{ color: 'var(--text-disabled)' }}>Ask anything</p>
          </div>
          <span className="text-[9px]" style={{ color: 'var(--text-disabled)' }}>⌘K</span>
        </button>
      </div>

      {/* User */}
      <div className="px-3 pb-3">
        <div className="flex items-center gap-2 rounded-lg px-2.5 py-2"
          style={{ background: 'rgba(255,255,255,0.03)' }}>
          <div
            className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #8B5CF6, #22D3EE)' }}
          >ML</div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>ML Engineer</p>
            <p className="text-[9px]" style={{ color: 'var(--text-disabled)' }}>Demo workspace</p>
          </div>
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
        </div>
      </div>
    </aside>
  )
}
