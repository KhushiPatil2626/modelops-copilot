import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function Shell() {
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--surface-0)' }}>
      <Sidebar />
      <main className="relative flex-1 overflow-y-auto">
        {/* Ambient top glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[400px]"
          style={{
            background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(139,92,246,0.09) 0%, transparent 70%)',
            zIndex: 0,
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1180px] px-8 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
