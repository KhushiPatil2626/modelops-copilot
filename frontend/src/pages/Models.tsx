import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Plus, Rocket, Box, ChevronDown, RefreshCw, Tag, Activity } from 'lucide-react'
import { useModels } from '@/hooks/useModels'
import { fetchDeployments } from '@/lib/api'
import { formatDate, formatPercent } from '@/lib/utils'
import DeployModal from '@/components/deploy/DeployModal'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import type { RegisteredModel, ModelVersion } from '@/types'
import type { DeploymentInfo } from '@/lib/api'

const STAGE: Record<string, { dot: string; text: string; bg: string; border: string }> = {
  Production: { dot:'#34D399', text:'#34D399', bg:'rgba(52,211,153,0.10)',  border:'rgba(52,211,153,0.2)'  },
  Staging:    { dot:'#FBBF24', text:'#FBBF24', bg:'rgba(251,191,36,0.10)',  border:'rgba(251,191,36,0.2)'  },
  Archived:   { dot:'rgba(255,255,255,0.3)', text:'rgba(255,255,255,0.35)', bg:'rgba(255,255,255,0.05)', border:'rgba(255,255,255,0.08)' },
  None:       { dot:'rgba(255,255,255,0.2)', text:'rgba(255,255,255,0.3)',  bg:'rgba(255,255,255,0.03)', border:'rgba(255,255,255,0.07)' },
}

function StageBadge({ stage }: { stage: string }) {
  const s = STAGE[stage] ?? STAGE.None
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
      <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: s.dot }} />
      {stage}
    </span>
  )
}

function ModelCard({ model, index }: { model: RegisteredModel; index: number }) {
  const [open, setOpen] = useState(false)
  const [deploy, setDeploy] = useState<{ model: RegisteredModel; version: ModelVersion } | null>(null)
  const latest = model.latest_versions[0]
  const bestAcc = Math.max(...model.latest_versions.map(v => v.metrics.accuracy ?? 0))

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="overflow-hidden rounded-2xl"
        style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}
      >
        {/* Header */}
        <div
          className="flex cursor-pointer items-center gap-4 px-5 py-4 transition-colors"
          style={{ userSelect: 'none' }}
          onClick={() => setOpen(!open)}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.015)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          {/* Icon */}
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
            style={{ background: 'rgba(139,92,246,0.10)', border: '1px solid rgba(139,92,246,0.15)' }}>
            <Box className="h-4.5 w-4.5" style={{ color: '#A78BFA' }} />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-mono text-[13px] font-semibold truncate" style={{ color: '#A78BFA' }}>
                {model.name}
              </p>
            </div>
            <p className="mt-0.5 text-[12px] truncate" style={{ color: 'var(--text-tertiary)' }}>
              {model.description || 'No description'}
            </p>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-6">
            <div className="text-right">
              <p className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>Best acc.</p>
              <p className="text-[13px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {bestAcc > 0 ? formatPercent(bestAcc) : '—'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>Versions</p>
              <p className="text-[13px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {model.latest_versions.length}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>Updated</p>
              <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                {formatDate(model.updated_at)}
              </p>
            </div>
          </div>

          {latest && <StageBadge stage={latest.status} />}

          {/* Actions */}
          <div className="flex items-center gap-2 ml-1" onClick={e => e.stopPropagation()}>
            {latest && (
              <button
                onClick={() => setDeploy({ model, version: latest })}
                className="btn-ghost text-xs py-1.5 gap-1"
              >
                <Rocket className="h-3 w-3" /> Deploy
              </button>
            )}
            <ChevronDown
              className="h-4 w-4 transition-transform duration-200"
              style={{ color: 'var(--text-disabled)', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
            />
          </div>
        </div>

        {/* Versions panel */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ borderTop: '1px solid var(--border-subtle)', overflow: 'hidden' }}
            >
              <div className="px-5 py-4">
                <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: 'var(--text-disabled)' }}>
                  Versions
                </p>
                <div className="space-y-2">
                  {model.latest_versions.map(v => (
                    <div key={v.version} className="flex items-center gap-4 rounded-xl px-4 py-3"
                      style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)' }}>
                      <span className="w-8 font-mono text-[12px] font-bold" style={{ color: '#A78BFA' }}>v{v.version}</span>
                      <StageBadge stage={v.status} />
                      <div className="flex items-center gap-5 ml-1 text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
                        {v.metrics.accuracy  != null && <span>Acc <strong style={{ color: 'var(--text-primary)' }}>{formatPercent(v.metrics.accuracy)}</strong></span>}
                        {v.metrics.f1_score  != null && <span>F1 <strong style={{ color: 'var(--text-primary)' }}>{v.metrics.f1_score.toFixed(4)}</strong></span>}
                        {v.metrics.precision != null && <span>P <strong style={{ color: 'var(--text-primary)' }}>{v.metrics.precision.toFixed(4)}</strong></span>}
                      </div>
                      <span className="ml-auto text-[11px]" style={{ color: 'var(--text-disabled)' }}>{formatDate(v.created_at)}</span>
                      <button
                        onClick={() => setDeploy({ model, version: v })}
                        className="btn-ghost text-xs py-1 px-2.5 gap-1"
                      >
                        <Rocket className="h-3 w-3" /> Deploy
                      </button>
                    </div>
                  ))}
                </div>

                {/* Tags */}
                {Object.keys(model.tags ?? {}).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {Object.entries(model.tags).map(([k, v]) => (
                      <span key={k} className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-mono"
                        style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-disabled)', border: '1px solid var(--border-subtle)' }}>
                        <Tag className="h-2.5 w-2.5" />{k}={v}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {deploy && (
        <DeployModal model={deploy.model} version={deploy.version} open={true} onClose={() => setDeploy(null)} />
      )}
    </>
  )
}

export default function Models() {
  const { models, loading, error, refetch } = useModels()
  const [search, setSearch] = useState('')
  const [deployments, setDeployments] = useState<DeploymentInfo[]>([])
  const [depLoading, setDepLoading] = useState(false)

  const filtered = models.filter(m => m.name.toLowerCase().includes(search.toLowerCase()))
  const counts = {
    prod: models.filter(m => m.latest_versions[0]?.status === 'Production').length,
    staging: models.filter(m => m.latest_versions[0]?.status === 'Staging').length,
  }

  async function loadDeployments() {
    setDepLoading(true)
    try {
      const data = await fetchDeployments()
      setDeployments(data)
    } catch {
      setDeployments([])
    } finally {
      setDepLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <h2 className="text-[20px] font-bold" style={{ color: 'var(--text-primary)' }}>Model Registry</h2>
        <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
          Registered ML models, versions, and deployment status
        </p>
      </div>

      <Tabs defaultValue="registry" onValueChange={v => { if (v === 'deployments') loadDeployments() }}>
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="registry">Registry</TabsTrigger>
            <TabsTrigger value="deployments">
              <Activity className="mr-1.5 h-3 w-3" />
              Active Deployments
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            {!loading && (
              <div className="hidden md:flex items-center gap-2">
                <span className="badge badge-green">{counts.prod} Production</span>
                <span className="badge badge-amber">{counts.staging} Staging</span>
              </div>
            )}
            <button className="btn-primary gap-1.5" disabled>
              <Plus className="h-3.5 w-3.5" /> Register
            </button>
          </div>
        </div>

        {/* ── Registry tab ── */}
        <TabsContent value="registry">
          <div className="mt-4 space-y-4">
            {/* Search */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'var(--text-disabled)' }} />
                <input type="text" placeholder="Search models…" value={search}
                  onChange={e => setSearch(e.target.value)} className="input-field pl-9 py-2 text-[13px]" />
              </div>
              <button className="btn-ghost gap-1" onClick={refetch}><RefreshCw className="h-3.5 w-3.5" /></button>
            </div>

            {error && (
              <div className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(251,113,133,0.08)', border: '1px solid rgba(251,113,133,0.2)', color: '#FB7185' }}>
                {error} — <button className="underline" onClick={refetch}>retry</button>
              </div>
            )}

            {loading && <div className="space-y-2.5">{[1,2,3,4].map(i => <div key={i} className="shimmer h-16 rounded-2xl" />)}</div>}

            {!loading && !error && filtered.length === 0 && (
              <div className="flex flex-col items-center py-20 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
                  style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.14)' }}>
                  <Box className="h-6 w-6" style={{ color: 'rgba(139,92,246,0.5)' }} />
                </div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No models found</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-disabled)' }}>
                  {search ? 'Try a different search term' : 'Register your first model to get started'}
                </p>
              </div>
            )}

            {!loading && !error && (
              <div className="space-y-3">
                {filtered.map((m, i) => <ModelCard key={m.name} model={m} index={i} />)}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ── Deployments tab ── */}
        <TabsContent value="deployments">
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
                Deployments triggered in this session. Restart the backend to clear.
              </p>
              <button className="btn-ghost gap-1 text-xs" onClick={loadDeployments}>
                <RefreshCw className="h-3 w-3" /> Refresh
              </button>
            </div>

            {depLoading && <div className="space-y-2">{[1,2].map(i => <div key={i} className="shimmer h-14 rounded-xl" />)}</div>}

            {!depLoading && deployments.length === 0 && (
              <div className="flex flex-col items-center py-16 text-center rounded-2xl"
                style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
                <Rocket className="mb-3 h-8 w-8" style={{ color: 'var(--text-disabled)' }} />
                <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No active deployments</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-disabled)' }}>
                  Deploy a model from the Registry tab to see it here
                </p>
              </div>
            )}

            {!depLoading && deployments.map((d, i) => (
              <motion.div key={`${d.model_name}-${d.version}-${i}`}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 rounded-xl px-5 py-4"
                style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ background: 'rgba(52,211,153,0.10)', border: '1px solid rgba(52,211,153,0.2)' }}>
                  <Rocket className="h-4 w-4" style={{ color: '#34D399' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-[13px] font-semibold" style={{ color: '#A78BFA' }}>{d.model_name}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                    v{d.version} · {d.endpoint ?? 'No endpoint'}
                  </p>
                </div>
                <span className={`badge ${d.mode === 'demo' ? 'badge-violet' : 'badge-green'}`}>
                  {d.mode === 'demo' ? '⚠ Simulated' : '✓ Docker'}
                </span>
                <span className="badge badge-green">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Active
                </span>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
