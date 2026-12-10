import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, TrendingUp, TrendingDown, Zap,
  Box, FlaskConical, Rocket, Activity,
  CheckCircle2, AlertTriangle, Clock, ArrowUpRight,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import { useDashboard } from '@/hooks/useDashboard'
import { sendChatMessage } from '@/lib/api'
import { formatPercent } from '@/lib/utils'

/* ─── Static demo data ───────────────────────────────────────────────────── */
const accTrend = [
  { d: 'Mon', t: 0.871, v: 0.853 },
  { d: 'Tue', t: 0.884, v: 0.861 },
  { d: 'Wed', t: 0.898, v: 0.874 },
  { d: 'Thu', t: 0.909, v: 0.882 },
  { d: 'Fri', t: 0.918, v: 0.891 },
  { d: 'Sat', t: 0.926, v: 0.899 },
  { d: 'Sun', t: 0.934, v: 0.908 },
]

const topModels = [
  { name: 'fraud-detector-v3',    acc: 0.978, stage: 'Production', delta: '+2.5%' },
  { name: 'nlp-ner-bert',         acc: 0.956, stage: 'Production', delta: '+2.5%' },
  { name: 'sentiment-classifier', acc: 0.934, stage: 'Production', delta: '+2.2%' },
  { name: 'churn-predictor',      acc: 0.891, stage: 'Staging',    delta: '+0.8%' },
]

const feed = [
  { icon: CheckCircle2, c: '#34D399', model: 'fraud-detector-v3',    text: 'Deployed to Production', t: '2m ago' },
  { icon: CheckCircle2, c: '#34D399', model: 'sentiment-classifier', text: 'Training finished — 93.4%', t: '18m ago' },
  { icon: AlertTriangle,c: '#FB7185', model: 'image-resnet50',       text: 'Run failed — OOM at epoch 24', t: '1h ago' },
  { icon: Clock,        c: '#A78BFA', model: 'churn-predictor',      text: 'Promoted to Staging', t: '3h ago' },
]

const CMD_SUGGESTIONS = [
  { icon: Rocket,       label: 'Deploy latest model' },
  { icon: TrendingDown, label: 'Why did accuracy drop?' },
  { icon: FlaskConical, label: 'Compare model versions' },
  { icon: Zap,          label: 'Generate pipeline' },
]

/* ─── Chart tooltip ──────────────────────────────────────────────────────── */
function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2.5 text-xs" style={{
      background: 'var(--surface-3)',
      border: '1px solid var(--border-default)',
      boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
    }}>
      <p className="mb-1.5 font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2 mb-0.5">
          <div className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
          <span style={{ color: 'var(--text-tertiary)' }}>{p.name}:</span>
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            {typeof p.value === 'number' && p.value < 2 ? formatPercent(p.value) : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const { stats, loading } = useDashboard()
  const navigate = useNavigate()
  const [cmdInput, setCmdInput] = useState('')
  const [cmdLoading, setCmdLoading] = useState(false)
  const [cmdResult, setCmdResult] = useState('')

  async function runCommand(text?: string) {
    const q = (text ?? cmdInput).trim()
    if (!q || cmdLoading) return          // guard: no double-submit
    setCmdLoading(true)
    setCmdResult('')
    setCmdInput(q)
    try {
      const res = await sendChatMessage({ message: q })
      setCmdResult(res.reply)
    } catch {
      setCmdResult('Could not connect to AI — make sure the backend is running on port 8000.')
    } finally {
      setCmdLoading(false)
    }
  }

  const fade = (i: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: i * 0.07, duration: 0.4 },
  })

  return (
    <div className="space-y-8">

      {/* ── Hero section ─────────────────────────────────────────────── */}
      <motion.div {...fade(0)} className="relative">
        {/* Background grid */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden dot-bg opacity-40" />

        <div className="relative rounded-2xl px-8 py-10 overflow-hidden"
          style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>

          {/* Violet orb */}
          <div className="pointer-events-none absolute -top-16 -right-16 h-72 w-72 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.14) 0%, transparent 70%)' }} />
          <div className="pointer-events-none absolute -bottom-10 left-32 h-40 w-80 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.07) 0%, transparent 70%)' }} />

          <div className="relative">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="badge badge-violet text-[10px]">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse" />
                AI-Powered · Demo Mode
              </span>
            </div>

            <h1 className="text-[32px] font-bold leading-tight tracking-tight">
              <span style={{ color: 'var(--text-primary)' }}>Your ML infrastructure.</span>
              <br />
              <span className="gradient-text">On autopilot.</span>
            </h1>
            <p className="mt-2 text-[14px]" style={{ color: 'var(--text-tertiary)' }}>
              Monitor, compare, deploy, and optimize models using natural language.
            </p>

            {/* Command input */}
            <div className="mt-6 max-w-xl">
              <div
                className="flex items-center gap-3 rounded-xl px-4 py-3"
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border-default)',
                }}
              >
                <Zap className="h-4 w-4 flex-shrink-0" style={{ color: '#8B5CF6' }} />
                <input
                  type="text"
                  value={cmdInput}
                  onChange={e => setCmdInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && runCommand()}
                  onFocus={e => (e.currentTarget.parentElement!.style.border = '1px solid rgba(139,92,246,0.5)')}
                  onBlur={e  => (e.currentTarget.parentElement!.style.border = '1px solid var(--border-default)')}
                  placeholder="Ask your ML copilot anything…"
                  className="flex-1 bg-transparent text-sm outline-none"
                  style={{ color: 'var(--text-primary)' }}
                  disabled={cmdLoading}
                />
                <button
                  onClick={() => runCommand()}
                  disabled={!cmdInput.trim() || cmdLoading}
                  className="btn-primary text-xs py-1.5 px-3"
                  style={{ minWidth: 64 }}
                >
                  {cmdLoading ? (
                    <span className="flex items-center gap-1.5">
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      …
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">Ask <ArrowRight className="h-3 w-3" /></span>
                  )}
                </button>
              </div>

              {/* Result */}
              {cmdResult && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 rounded-xl px-4 py-3 text-sm"
                  style={{ background: 'var(--surface-2)', border: '1px solid rgba(139,92,246,0.2)', color: 'var(--text-secondary)' }}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{cmdResult}</p>
                </motion.div>
              )}

              {/* Chips */}
              <div className="mt-3 flex flex-wrap gap-2">
                {CMD_SUGGESTIONS.map(({ icon: Icon, label }) => (
                  <button
                    key={label}
                    onClick={() => runCommand(label)}
                    disabled={cmdLoading}
                    className="group flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-subtle)', color: 'var(--text-tertiary)' }}
                    onMouseEnter={e => { if (!cmdLoading) { e.currentTarget.style.borderColor = 'rgba(139,92,246,0.3)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(139,92,246,0.06)' }}}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.color = 'var(--text-tertiary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Metrics strip ────────────────────────────────────────────── */}
      <motion.div {...fade(1)} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: Box,         label: 'Models',       value: loading ? '—' : (stats?.total_models ?? 8),        sub: '+2 this week',  c: '#8B5CF6' },
          { icon: FlaskConical,label: 'Experiments',  value: loading ? '—' : (stats?.total_experiments ?? 14),  sub: '+3 this week',  c: '#22D3EE' },
          { icon: Activity,    label: 'Total Runs',   value: loading ? '—' : (stats?.total_runs ?? 127),        sub: '+18 this week', c: '#34D399' },
          { icon: Rocket,      label: 'Deployments',  value: loading ? '—' : (stats?.active_deployments ?? 3),  c: '#A78BFA' },
        ].map(({ icon: Icon, label, value, sub, c }, i) => (
          <div key={label} className="relative overflow-hidden rounded-xl px-5 py-4"
            style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-medium" style={{ color: 'var(--text-disabled)' }}>{label}</p>
                <p className="mt-1.5 text-[28px] font-bold leading-none" style={{ color: 'var(--text-primary)' }}>{value}</p>
                {sub && (
                  <div className="mt-1.5 flex items-center gap-1 text-[11px]" style={{ color: '#34D399' }}>
                    <ArrowUpRight className="h-3 w-3" />{sub}
                  </div>
                )}
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: `${c}18` }}>
                <Icon className="h-4 w-4" style={{ color: c }} />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 h-[2px] w-full"
              style={{ background: `linear-gradient(90deg, ${c}60, transparent)` }} />
          </div>
        ))}
      </motion.div>

      {/* ── Chart + models ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">

        {/* Accuracy chart */}
        <motion.div {...fade(2)} className="lg:col-span-3">
          <div className="rounded-2xl px-5 pt-5 pb-4" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>Accuracy Trend</p>
                <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>Top model · last 7 days</p>
              </div>
              <span className="badge badge-green text-[10px]">
                <TrendingUp className="h-3 w-3" /> +6.3%
              </span>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={accTrend} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="gT" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0}   />
                  </linearGradient>
                  <linearGradient id="gV" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#22D3EE" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#22D3EE" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="d" tick={{ fill: 'rgba(255,255,255,0.22)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0.84, 0.96]} tick={{ fill: 'rgba(255,255,255,0.22)', fontSize: 11 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                <Tooltip content={<ChartTip />} cursor={{ stroke: 'rgba(255,255,255,0.06)', strokeWidth: 1 }} />
                <Area type="monotone" dataKey="t" name="Train" stroke="#8B5CF6" fill="url(#gT)" strokeWidth={2.5} dot={false} />
                <Area type="monotone" dataKey="v" name="Val"   stroke="#22D3EE" fill="url(#gV)" strokeWidth={2}   dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Top models */}
        <motion.div {...fade(3)} className="lg:col-span-2">
          <div className="h-full rounded-2xl px-5 py-5" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>Top Models</p>
              <button
                onClick={() => navigate('/models')}
                className="flex items-center gap-1 text-[11px] transition-colors"
                style={{ color: 'var(--text-tertiary)' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#A78BFA')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-tertiary)')}
              >
                View all <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-3">
              {topModels.map((m, i) => (
                <div key={m.name} className="flex items-center gap-3">
                  <span className="w-5 text-center text-[11px] font-bold" style={{ color: 'var(--text-disabled)' }}>
                    #{i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-mono text-[11px] font-medium" style={{ color: '#A78BFA' }}>{m.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <div className="h-full rounded-full" style={{ width: `${m.acc * 100}%`, background: 'linear-gradient(90deg,#8B5CF6,#22D3EE)' }} />
                      </div>
                      <span className="text-[11px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {(m.acc * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <span className={`badge text-[10px] ${m.stage === 'Production' ? 'badge-green' : 'badge-amber'}`}>
                    {m.stage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Activity feed ────────────────────────────────────────────── */}
      <motion.div {...fade(4)}>
        <div className="rounded-2xl px-5 py-5" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>Recent Operations</p>
            <span className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>Last 24h</span>
          </div>
          <div className="space-y-1">
            {feed.map(({ icon: Icon, c, model, text, t }, i) => (
              <div key={i} className="group flex items-center gap-4 rounded-xl px-3 py-2.5 transition-colors"
                style={{ cursor: 'default' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg"
                  style={{ background: `${c}18` }}>
                  <Icon className="h-3.5 w-3.5" style={{ color: c }} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-mono text-[12px] font-semibold" style={{ color: '#A78BFA' }}>{model}</span>
                  <span className="ml-2 text-[12px]" style={{ color: 'var(--text-tertiary)' }}>{text}</span>
                </div>
                <span className="text-[11px] flex-shrink-0" style={{ color: 'var(--text-disabled)' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
