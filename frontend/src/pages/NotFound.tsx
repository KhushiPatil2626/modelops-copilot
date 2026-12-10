import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] gap-5 text-center">
      <div className="relative">
        <p className="text-[96px] font-black leading-none select-none gradient-text" style={{ opacity: 0.5 }}>
          404
        </p>
        <div className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(139,92,246,0.15), transparent 70%)', filter: 'blur(24px)' }} />
      </div>
      <div>
        <p className="text-[16px] font-semibold" style={{ color: 'var(--text-primary)' }}>Page not found</p>
        <p className="mt-1 text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
          This route doesn't exist in ModelOps Copilot.
        </p>
      </div>
      <Link
        to="/"
        className="btn-primary gap-2"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Link>
    </div>
  )
}
