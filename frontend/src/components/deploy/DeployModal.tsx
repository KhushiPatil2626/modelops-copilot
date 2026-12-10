import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Rocket, AlertTriangle, CheckCircle2, Loader2, FlaskConical, X } from 'lucide-react'
import { deployModel } from '@/lib/api'
import type { RegisteredModel, ModelVersion, DeployMode } from '@/types'

interface Props {
  model: RegisteredModel
  version: ModelVersion
  open: boolean
  onClose: () => void
}

export default function DeployModal({ model, version, open, onClose }: Props) {
  // Local state — reset whenever the modal opens with a new target
  const [mode, setMode] = useState<DeployMode>('demo')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [result, setResult] = useState('')

  // Reset internal state every time the modal opens (open transitions false→true)
  useEffect(() => {
    if (open) {
      setMode('demo')
      setStatus('idle')
      setResult('')
    }
  }, [open])

  // Close on Escape key
  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Prevent body scroll while open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  function handleClose() {
    // Don't reset state here — the useEffect on `open` handles it.
    // This avoids calling setState on an unmounting component.
    onClose()
  }

  async function handleDeploy() {
    if (status === 'loading') return
    setStatus('loading')
    setResult('')
    try {
      const res = await deployModel({
        model_name: model.name,
        version: version.version,
        mode,
      })
      const msg = res.message + (res.endpoint ? `\n\nEndpoint: ${res.endpoint}` : '')
      setResult(msg)
      setStatus('success')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Deploy failed — unknown error'
      setResult(msg)
      setStatus('error')
    }
  }

  if (!open) return null

  // Render into document.body via portal so z-index context is clean
  return createPortal(
    // Outer container: positions everything, catches no-op backdrop clicks
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Backdrop — click closes modal */}
      <div
        onClick={handleClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(6px)',
        }}
      />

      {/* Modal panel — stopPropagation prevents backdrop click from firing */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 440,
          borderRadius: 20,
          background: 'var(--surface-1)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.8)',
          overflow: 'hidden',
          animation: 'fadeUp 0.18s ease both',
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: 32, width: 32, borderRadius: 10,
              background: 'rgba(139,92,246,0.12)',
              border: '1px solid rgba(139,92,246,0.22)',
            }}>
              <Rocket style={{ height: 15, width: 15, color: '#A78BFA' }} />
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                Deploy Model
              </p>
              <p style={{ fontSize: 11, color: 'var(--text-tertiary)', margin: 0, marginTop: 1 }}>
                <span style={{ fontFamily: 'monospace' }}>{model.name}</span> · v{version.version}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: 28, width: 28, borderRadius: 8,
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'var(--text-tertiary)',
              cursor: 'pointer',
              transition: 'background 0.12s, color 0.12s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'white' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-tertiary)' }}
          >
            <X style={{ height: 14, width: 14 }} />
          </button>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Mode selector */}
          <div>
            <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-disabled)', marginBottom: 8 }}>
              Deployment mode
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>

              {/* Simulated button */}
              <button
                type="button"
                onClick={() => setMode('demo')}
                style={{
                  borderRadius: 12,
                  padding: '12px 14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'background 0.12s, border-color 0.12s',
                  background: mode === 'demo' ? 'rgba(139,92,246,0.12)' : 'rgba(255,255,255,0.03)',
                  border: mode === 'demo' ? '1.5px solid rgba(139,92,246,0.4)' : '1px solid rgba(255,255,255,0.09)',
                  outline: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                  <FlaskConical style={{ height: 13, width: 13, color: '#A78BFA', flexShrink: 0 }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Simulated</span>
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: 9, fontWeight: 700,
                    letterSpacing: '0.1em', textTransform: 'uppercase',
                    padding: '1px 5px', borderRadius: 4,
                    background: 'rgba(139,92,246,0.15)',
                    color: '#A78BFA',
                    border: '1px solid rgba(139,92,246,0.25)',
                  }}>Demo</span>
                </div>
                <p style={{ fontSize: 11, color: 'var(--text-disabled)', lineHeight: 1.4, margin: 0 }}>
                  Safe demo — no real infrastructure
                </p>
              </button>

              {/* Docker button */}
              <button
                type="button"
                onClick={() => setMode('real')}
                style={{
                  borderRadius: 12,
                  padding: '12px 14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'background 0.12s, border-color 0.12s',
                  background: mode === 'real' ? 'rgba(34,211,238,0.08)' : 'rgba(255,255,255,0.03)',
                  border: mode === 'real' ? '1.5px solid rgba(34,211,238,0.3)' : '1px solid rgba(255,255,255,0.09)',
                  outline: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                  <Rocket style={{ height: 13, width: 13, color: '#22D3EE', flexShrink: 0 }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Docker</span>
                </div>
                <p style={{ fontSize: 11, color: 'var(--text-disabled)', lineHeight: 1.4, margin: 0 }}>
                  Real container via Docker SDK
                </p>
              </button>
            </div>
          </div>

          {/* Model info table */}
          <div style={{
            borderRadius: 12, padding: '12px 14px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            {[
              ['Model',    model.name],
              ['Version',  `v${version.version}`],
              ['Status',   version.status],
              ...(version.metrics.accuracy != null
                ? [['Accuracy', `${(version.metrics.accuracy * 100).toFixed(1)}%`]]
                : []),
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-disabled)' }}>{label}</span>
                <span style={{
                  fontSize: 12, fontFamily: 'monospace',
                  color: label === 'Accuracy' ? '#34D399' : 'var(--text-secondary)',
                }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Docker warning */}
          {mode === 'real' && (
            <div style={{
              display: 'flex', gap: 10, padding: '10px 14px', borderRadius: 12,
              background: 'rgba(251,191,36,0.07)',
              border: '1px solid rgba(251,191,36,0.18)',
            }}>
              <AlertTriangle style={{ height: 14, width: 14, color: '#FBBF24', flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: 12, color: 'rgba(251,191,36,0.88)', lineHeight: 1.5, margin: 0 }}>
                Requires Docker running locally and accessible model artifacts.
              </p>
            </div>
          )}

          {/* Success result */}
          {status === 'success' && (
            <div style={{
              display: 'flex', gap: 10, padding: '12px 14px', borderRadius: 12,
              background: 'rgba(52,211,153,0.08)',
              border: '1px solid rgba(52,211,153,0.22)',
            }}>
              <CheckCircle2 style={{ height: 14, width: 14, color: '#34D399', flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 12, color: 'rgba(52,211,153,0.9)', whiteSpace: 'pre-wrap', lineHeight: 1.6, margin: 0 }}>
                {result}
              </p>
            </div>
          )}

          {/* Error result */}
          {status === 'error' && (
            <div style={{
              display: 'flex', gap: 10, padding: '12px 14px', borderRadius: 12,
              background: 'rgba(251,113,133,0.08)',
              border: '1px solid rgba(251,113,133,0.22)',
            }}>
              <AlertTriangle style={{ height: 14, width: 14, color: '#FB7185', flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 12, color: '#FB7185', lineHeight: 1.5, margin: 0 }}>{result}</p>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8,
          padding: '12px 20px',
          borderTop: '1px solid rgba(255,255,255,0.07)',
        }}>
          <button
            type="button"
            onClick={handleClose}
            style={{
              height: 32, padding: '0 14px', borderRadius: 8,
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.09)',
              color: 'var(--text-secondary)',
              fontSize: 13, fontWeight: 500, cursor: 'pointer',
              transition: 'background 0.12s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            {status === 'success' ? 'Done' : 'Cancel'}
          </button>

          {status !== 'success' && (
            <button
              type="button"
              onClick={handleDeploy}
              disabled={status === 'loading'}
              style={{
                height: 32, padding: '0 18px', borderRadius: 8,
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 13, fontWeight: 600, cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                opacity: status === 'loading' ? 0.7 : 1,
                transition: 'opacity 0.12s, box-shadow 0.12s',
                color: mode === 'real' ? '#07080E' : 'white',
                background: mode === 'real'
                  ? 'linear-gradient(135deg, #22D3EE, #06B6D4)'
                  : 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
                border: 'none',
                boxShadow: mode === 'real'
                  ? '0 0 16px rgba(34,211,238,0.3)'
                  : '0 0 16px rgba(139,92,246,0.35)',
              }}
            >
              {status === 'loading' ? (
                <>
                  <Loader2 style={{ height: 14, width: 14, animation: 'spin 1s linear infinite' }} />
                  Deploying…
                </>
              ) : (
                <>
                  <Rocket style={{ height: 14, width: 14 }} />
                  Deploy
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
