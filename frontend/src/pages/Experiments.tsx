import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlaskConical, ChevronRight, RefreshCw, Trophy, TrendingUp } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useExperiments, useRuns } from '@/hooks/useExperiments'
import { formatDate, formatDuration, formatPercent } from '@/lib/utils'
import type { Run } from '@/types'

const RUN_BADGE: Record<string, string> = {
  FINISHED: 'badge-green',
  RUNNING:  'badge-cyan',
  FAILED:   'badge-red',
  KILLED:   'badge-amber',
}

function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2.5 text-xs" style={{ background: 'var(--surface-3)', border: '1px solid var(--border-default)', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
      <p className="mb-1 font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
          <span style={{ color: 'var(--text-tertiary)' }}>{p.name}:</span>
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            {typeof p.value === 'number' && p.value < 2 ? formatPercent(p.value) : p.value?.toFixed(4)}
          </span>
        </div>
      ))}
    </div>
  )
}

function RunsTable({ runs, loading }: { runs: Run[]; loading: boolean }) {
  if (loading) return (
    <div className="space-y-2 mt-4">{[1,2,3].map(i => <div key={i} className="shimmer h-10 rounded-xl" />)}</div>
  )
  if (!runs.length) return (
    <div className="py-10 text-center text-sm" style={{ color: 'var(--text-disabled)' }}>No runs recorded</div>
  )

  const best = runs.reduce((b, r) => (r.metrics.accuracy ?? 0) > (b.metrics.accuracy ?? 0) ? r : b, runs[0])

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-[12px]">
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            {['Run ID','Status','Accuracy','F1 Score','Loss','Duration','Started'].map(h => (
              <th key={h} className="pb-2.5 pr-4 text-left font-semibold last:pr-0"
                style={{ color: 'var(--text-disabled)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {runs.map(run => {
            const isBest = run.run_id === best.run_id && run.status === 'FINISHED'
            return (
              <tr
                key={run.run_id}
                className="transition-colors"
                style={{
                  borderBottom: '1px solid var(--border-subtle)',
                  background: isBest ? 'rgba(52,211,153,0.03)' : 'transparent',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.015)')}
                onMouseLeave={e => (e.currentTarget.style.background = isBest ? 'rgba(52,211,153,0.03)' : 'transparent')}
              >
                <td className="py-3 pr-4 font-mono font-semibold" style={{ color: '#A78BFA' }}>
                  <div className="flex items-center gap-1.5">
                    {isBest && <Trophy className="h-3 w-3" style={{ color: '#FBBF24' }} />}
                    {run.run_id.slice(0, 8)}
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <span className={`badge ${RUN_BADGE[run.status] ?? 'badge-muted'}`}>
                    {run.status}
                  </span>
                </td>
                <td className="py-3 pr-4" style={{ color: isBest ? '#34D399' : 'var(--text-secondary)', fontWeight: isBest ? 700 : 400 }}>
                  {run.metrics.accuracy != null ? formatPercent(run.metrics.accuracy) : '—'}
                </td>
                <td className="py-3 pr-4" style={{ color: 'var(--text-secondary)' }}>{run.metrics.f1_score?.toFixed(4) ?? '—'}</td>
                <td className="py-3 pr-4" style={{ color: 'var(--text-secondary)' }}>{run.metrics.loss?.toFixed(4) ?? '—'}</td>
                <td className="py-3 pr-4" style={{ color: 'var(--text-tertiary)' }}>{formatDuration(run.start_time, run.end_time)}</td>
                <td className="py-3" style={{ color: 'var(--text-disabled)' }}>{formatDate(run.start_time)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function MetricsChart({ runs }: { runs: Run[] }) {
  const finished = runs.filter(r => r.status === 'FINISHED' && r.metrics.accuracy != null)
  if (finished.length < 2) return (
    <div className="py-10 text-center text-sm" style={{ color: 'var(--text-disabled)' }}>
      Need at least 2 finished runs to chart
    </div>
  )
  const data = finished.map((r, i) => ({
    name: `Run ${i + 1}`,
    accuracy:     r.metrics.accuracy,
    f1_score:     r.metrics.f1_score,
    val_accuracy: r.metrics.val_accuracy,
  }))
  const C = ['#8B5CF6', '#22D3EE', '#FBBF24']
  const keys = (['accuracy', 'f1_score', 'val_accuracy'] as const).filter(k => data[0]?.[k] != null)
  const labels: Record<string, string> = { accuracy: 'Accuracy', f1_score: 'F1', val_accuracy: 'Val Acc' }

  return (
    <div className="mt-4">
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: -28, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.22)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.22)', fontSize: 11 }} axisLine={false} tickLine={false}
            tickFormatter={v => v < 1.1 ? `${(v*100).toFixed(0)}%` : v.toFixed(2)} />
          <Tooltip content={<ChartTip />} cursor={{ stroke: 'rgba(255,255,255,0.06)' }} />
          <Legend formatter={v => <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11 }}>{v}</span>} />
          {keys.map((k, i) => (
            <Line key={k} type="monotone" dataKey={k} name={labels[k]}
              stroke={C[i]} strokeWidth={2.5} dot={{ r: 3.5, fill: C[i] }} activeDot={{ r: 5 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function ExperimentDetail({ id }: { id: string }) {
  const { runs, loading } = useRuns(id)
  const best = runs.length > 0
    ? runs.reduce((b, r) => (r.metrics.accuracy ?? 0) > (b.metrics.accuracy ?? 0) ? r : b, runs[0])
    : null

  return (
    <div className="pt-1">
      {/* Best run highlight */}
      {best && best.metrics.accuracy != null && (
        <div className="mb-4 flex items-center gap-3 rounded-xl px-4 py-3"
          style={{ background: 'rgba(52,211,153,0.07)', border: '1px solid rgba(52,211,153,0.16)' }}>
          <Trophy className="h-4 w-4 flex-shrink-0" style={{ color: '#FBBF24' }} />
          <div>
            <p className="text-[12px] font-semibold" style={{ color: '#34D399' }}>Best run</p>
            <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
              <span className="font-mono" style={{ color: '#A78BFA' }}>{best.run_id.slice(0,8)}</span>
              {' · '}Accuracy <strong style={{ color: '#34D399' }}>{formatPercent(best.metrics.accuracy!)}</strong>
              {best.metrics.f1_score != null && ` · F1 ${best.metrics.f1_score.toFixed(4)}`}
            </p>
          </div>
        </div>
      )}

      <Tabs defaultValue="runs">
        <TabsList>
          <TabsTrigger value="runs">Runs ({runs.length})</TabsTrigger>
          <TabsTrigger value="chart">Metric chart</TabsTrigger>
        </TabsList>
        <TabsContent value="runs"><RunsTable runs={runs} loading={loading} /></TabsContent>
        <TabsContent value="chart"><MetricsChart runs={runs} /></TabsContent>
      </Tabs>
    </div>
  )
}

export default function Experiments() {
  const { experiments, loading, error, refetch } = useExperiments()
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[20px] font-bold" style={{ color: 'var(--text-primary)' }}>Experiments</h2>
          <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
            {!loading ? `${experiments.length} experiment${experiments.length !== 1 ? 's' : ''}` : 'Loading…'}
          </p>
        </div>
        <button className="btn-ghost gap-1" onClick={refetch}><RefreshCw className="h-3.5 w-3.5" /></button>
      </div>

      {error && (
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(251,113,133,0.08)', border: '1px solid rgba(251,113,133,0.2)', color: '#FB7185' }}>
          {error} — <button className="underline" onClick={refetch}>retry</button>
        </div>
      )}

      {loading && <div className="space-y-2.5">{[1,2,3].map(i => <div key={i} className="shimmer h-16 rounded-2xl" />)}</div>}

      {!loading && !error && experiments.length === 0 && (
        <div className="flex flex-col items-center py-20 text-center">
          <FlaskConical className="mb-3 h-10 w-10" style={{ color: 'var(--text-disabled)' }} />
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No experiments yet</p>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-3">
          {experiments.map((exp, i) => (
            <motion.div
              key={exp.experiment_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="overflow-hidden rounded-2xl"
              style={{
                background: 'var(--surface-1)',
                border: selected === exp.experiment_id
                  ? '1px solid rgba(139,92,246,0.35)'
                  : '1px solid var(--border-subtle)',
                transition: 'border-color 0.15s',
              }}
            >
              <div
                className="flex cursor-pointer items-center gap-4 px-5 py-4 transition-colors"
                onClick={() => setSelected(selected === exp.experiment_id ? null : exp.experiment_id)}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.015)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
                  style={{ background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.14)' }}>
                  <FlaskConical className="h-4 w-4" style={{ color: '#22D3EE' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-[13px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{exp.name}</p>
                  <p className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>ID: {exp.experiment_id}</p>
                </div>
                <span className={`badge ${exp.lifecycle_stage === 'active' ? 'badge-green' : 'badge-muted'}`}>
                  {exp.lifecycle_stage}
                </span>
                <ChevronRight
                  className="h-4 w-4 transition-transform duration-200"
                  style={{
                    color: 'var(--text-disabled)',
                    transform: selected === exp.experiment_id ? 'rotate(90deg)' : 'rotate(0deg)',
                  }}
                />
              </div>

              <AnimatePresence>
                {selected === exp.experiment_id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ borderTop: '1px solid var(--border-subtle)', overflow: 'hidden' }}
                  >
                    <div className="px-5 pb-5">
                      <ExperimentDetail id={exp.experiment_id} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
