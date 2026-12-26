import { useLocation } from 'react-router-dom'
import { Bell, Search, Cpu } from 'lucide-react'

const META: Record<string, { title: string; description: string  }> = {
  '/':            { title: 'Dashboard',      description: 'Platform overview' },
  '/models':      { title: 'Model Registry', description: 'Manage and deploy ML models' },
  '/experiments': { title: 'Experiments',    description: 'Track runs and compare metrics' },
  '/copilot':     { title: 'AI Copilot',     description: 'Natural language ML assistant' },
  '/monitoring':  { title: 'Monitoring',     description: 'Real-time model performance' },
  '/pipelines':   { title: 'Pipeline Studio',description: 'Automate your ML workflows' },
  '/settings':    { title: 'Settings',       description: 'Configure your workspace' },
}

export default function Header() {
  const { pathname } = useLocation()
  const meta = META[pathname] ?? { title: 'ModelOps', description: '' }

  return (
    <header
      className="flex h-[52px] flex-shrink-0 items-center justify-between px-6"
      style={{
        background: 'rgba(8,9,13,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.055)',
      }}
    >
      {/* Left: breadcrumb */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-white/25">modelops</span>
        <span className="text-[11px] text-white/15">/</span>
        <span className="text-[12px] font-medium text-white/70">{meta.title}</span>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-1">
        <button
          className="flex h-7 w-7 items-center justify-center rounded-[6px] text-white/30 transition-colors hover:bg-white/5 hover:text-white/60"
          aria-label="Search"
        >
          <Search className="h-3.5 w-3.5" />
        </button>
        <button
          className="flex h-7 w-7 items-center justify-center rounded-[6px] text-white/30 transition-colors hover:bg-white/5 hover:text-white/60"
          aria-label="Notifications"
        >
          <Bell className="h-3.5 w-3.5" />
        </button>

        <div className="mx-2 h-4 w-px bg-white/8" />

        {/* Backend status */}
        <div className="flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          <span className="text-[10px] font-medium text-white/40">API live</span>
        </div>
      </div>
    </header>
  )
}
