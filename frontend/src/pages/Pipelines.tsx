import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Database, Cpu, Zap, CheckCircle2, Package,
  Play, GitBranch, Clock, Plus, ArrowRight,
  Copy, Check, Download, Sparkles, ChevronDown,
} from 'lucide-react'
import { generatePipeline } from '@/lib/api'
import { useModels } from '@/hooks/useModels'

/* ─── Types ─────────────────────────────────────────────────────────────── */
type SS = 'done' | 'running' | 'pending' | 'failed'
interface Step { id: string; label: string; icon: React.ElementType; status: SS; dur?: string }
interface Pipeline {
  id: string; name: string; model: string
  status: 'success' | 'running' | 'failed' | 'idle'; last: string; steps: Step[]
}

/* ─── Static demo pipelines ─────────────────────────────────────────────── */
const DEMO_PIPELINES: Pipeline[] = [
  {
    id: 'p1', name: 'sentiment-train-pipeline', model: 'sentiment-classifier',
    status: 'success', last: '2h ago',
    steps: [
      { id: 's1', label: 'Data Ingestion',  icon: Database,     status: 'done',    dur: '1m 02s' },
      { id: 's2', label: 'Preprocessing',   icon: Cpu,          status: 'done',    dur: '2m 14s' },
      { id: 's3', label: 'Training',         icon: Zap,          status: 'done',    dur: '9m 11s' },
      { id: 's4', label: 'Evaluation',       icon: CheckCircle2, status: 'done',    dur: '1m 44s' },
      { id: 's5', label: 'Registry Push',    icon: Package,      status: 'done',    dur: '21s'    },
    ],
  },
  {
    id: 'p2', name: 'fraud-continuous-training', model: 'fraud-detector-v3',
    status: 'running', last: 'Now',
    steps: [
      { id: 's1', label: 'Data Ingestion',  icon: Database,     status: 'done',    dur: '58s'    },
      { id: 's2', label: 'Preprocessing',   icon: Cpu,          status: 'done',    dur: '1m 44s' },
      { id: 's3', label: 'Training',         icon: Zap,          status: 'running'               },
      { id: 's4', label: 'Evaluation',       icon: CheckCircle2, status: 'pending'               },
      { id: 's5', label: 'Registry Push',    icon: Package,      status: 'pending'               },
    ],
  },
  {
    id: 'p3', name: 'nlp-ner-finetune', model: 'nlp-ner-bert',
    status: 'failed', last: '1d ago',
    steps: [
      { id: 's1', label: 'Data Ingestion',  icon: Database,     status: 'done',    dur: '44s'    },
      { id: 's2', label: 'Preprocessing',   icon: Cpu,          status: 'done',    dur: '1m 12s' },
      { id: 's3', label: 'Training',         icon: Zap,          status: 'failed'                },
      { id: 's4', label: 'Evaluation',       icon: CheckCircle2, status: 'pending'               },
      { id: 's5', label: 'Registry Push',    icon: Package,      status: 'pending'               },
    ],
  },
]

/* ─── Styles ────────────────────────────────────────────────────────────── */
const PS: Record<string, { c: string; bg: string; border: string; label: string }> = {
  success: { c: '#34D399', bg: 'rgba(52,211,153,0.10)',  border: 'rgba(52,211,153,0.2)',  label: 'Success' },
  running: { c: '#22D3EE', bg: 'rgba(34,211,238,0.10)',  border: 'rgba(34,211,238,0.2)',  label: 'Running' },
  failed:  { c: '#FB7185', bg: 'rgba(251,113,133,0.10)', border: 'rgba(251,113,133,0.2)', label: 'Failed'  },
  idle:    { c: 'rgba(255,255,255,0.3)', bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.08)', label: 'Idle' },
}
const SS_STYLE: Record<SS, { ring: string; fill: string; tc: string }> = {
  done:    { ring: '#34D399', fill: 'rgba(52,211,153,0.12)',  tc: '#34D399' },
  running: { ring: '#22D3EE', fill: 'rgba(34,211,238,0.12)',  tc: '#22D3EE' },
  pending: { ring: 'rgba(255,255,255,0.1)', fill: 'transparent', tc: 'rgba(255,255,255,0.2)' },
  failed:  { ring: '#FB7185', fill: 'rgba(251,113,133,0.12)', tc: '#FB7185' },
}

/* ─── Pipeline Visualizer ───────────────────────────────────────────────── */
function PipelineViz({ steps }: { steps: Step[] }) {
  return (
    <div className="mt-4 pb-2">
      <div className="flex items-start">
        {steps.map((step, i) => {
          const ss = SS_STYLE[step.status]
          const Icon = step.icon
          const isLast = i === steps.length - 1
          const lineColor = step.status === 'done' ? '#34D399' : 'rgba(255,255,255,0.08)'
          return (
            <div key={step.id} className="flex flex-1 flex-col items-center">
              <div className="flex w-full items-center">
                {/* Left connector */}
                <div className="flex-1 h-px" style={{ background: i === 0 ? 'transparent' : lineColor }} />
                {/* Node */}
                <div
                  className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background: ss.fill,
                    border: `1.5px solid ${ss.ring}`,
                    boxShadow: step.status === 'running' ? `0 0 14px ${ss.ring}80` : 'none',
                  }}
                >
                  <Icon className="h-4 w-4" style={{ color: ss.tc }} />
                  {step.status === 'running' && (
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 bg-cyan-400 animate-ping"
                      style={{ borderColor: 'var(--surface-1)' }} />
                  )}
                </div>
                {/* Right connector */}
                <div className="flex-1 h-px" style={{ background: isLast ? 'transparent' : lineColor }} />
              </div>
              {/* Label */}
              <div className="mt-2 text-center px-1">
                <p className="text-[11px] font-medium leading-tight"
                  style={{ color: step.status === 'pending' ? 'var(--text-disabled)' : 'var(--text-secondary)' }}>
                  {step.label}
                </p>
                {step.dur && <p className="text-[9px] mt-0.5" style={{ color: 'var(--text-disabled)' }}>{step.dur}</p>}
                {step.status === 'running' && <p className="text-[9px] animate-pulse" style={{ color: '#22D3EE' }}>Running…</p>}
                {step.status === 'failed'  && <p className="text-[9px]" style={{ color: '#FB7185' }}>Failed</p>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Pipeline card ─────────────────────────────────────────────────────── */
function PipelineCard({ p }: { p: Pipeline }) {
  const [open, setOpen] = useState(p.status === 'running')
  const ps = PS[p.status]
  return (
    <div className="overflow-hidden rounded-2xl"
      style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
      <div
        className="flex cursor-pointer items-center gap-4 px-5 py-4 transition-colors"
        onClick={() => setOpen(!open)}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.015)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
          style={{ background: 'rgba(139,92,246,0.10)', border: '1px solid rgba(139,92,246,0.15)' }}>
          <GitBranch className="h-4 w-4" style={{ color: '#A78BFA' }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-[13px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>Model: {p.model}</p>
        </div>
        <div className="hidden md:flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-disabled)' }}>
          <Clock className="h-3 w-3" />{p.last}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{ background: ps.bg, color: ps.c, border: `1px solid ${ps.border}` }}>
          <span className={`h-1.5 w-1.5 rounded-full ${p.status === 'running' ? 'animate-pulse' : ''}`} style={{ background: ps.c }} />
          {ps.label}
        </span>
        <button className="btn-ghost gap-1 text-xs py-1" onClick={e => e.stopPropagation()} disabled={p.status === 'running'}>
          <Play className="h-3 w-3" /> Run
        </button>
        <ChevronDown className="h-4 w-4 transition-transform duration-200" style={{ color: 'var(--text-disabled)', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
            style={{ borderTop: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
            <div className="px-5 py-5">
              <PipelineViz steps={p.steps} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── YAML Code block ───────────────────────────────────────────────────── */
function YamlPanel({ yaml, modelName }: { yaml: string; modelName: string }) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard.writeText(yaml).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  function download() {
    const blob = new Blob([yaml], { type: 'text/yaml' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `${modelName.replace(/[^a-z0-9-]/gi, '_')}_pipeline.yaml`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface-1)', border: '1px solid rgba(139,92,246,0.25)' }}>
      <div className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(139,92,246,0.05)' }}>
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5" style={{ color: '#A78BFA' }} />
          <span className="text-[12px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            Generated Pipeline — {modelName}
          </span>
          <span className="badge badge-violet text-[10px]">Demo</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={copy} className="btn-ghost text-xs py-1 gap-1">
            {copied ? <><Check className="h-3 w-3 text-emerald-400" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
          </button>
          <button onClick={download} className="btn-ghost text-xs py-1 gap-1">
            <Download className="h-3 w-3" /> Download
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto px-5 py-4 text-[11.5px] leading-relaxed font-mono" style={{ color: 'rgba(167,139,250,0.9)', maxHeight: 420 }}>
        {yaml}
      </pre>
    </div>
  )
}

/* ─── Generator panel ───────────────────────────────────────────────────── */
function GeneratorPanel() {
  const { models } = useModels()
  const [selectedModel, setSelectedModel] = useState('sentiment-classifier')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ yaml: string; modelName: string } | null>(null)
  const [error, setError] = useState('')

  async function generate() {
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await generatePipeline(selectedModel)
      setResult({ yaml: res.yaml_config, modelName: res.model_name })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate pipeline')
    } finally {
      setLoading(false)
    }
  }

  const modelNames = models.length > 0
    ? models.map(m => m.name)
    : ['sentiment-classifier', 'fraud-detector-v3', 'nlp-ner-bert', 'churn-predictor']

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
      <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center gap-2 mb-0.5">
          <Sparkles className="h-4 w-4" style={{ color: '#A78BFA' }} />
          <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>AI Pipeline Generator</p>
          <span className="badge badge-violet text-[10px]">Demo</span>
        </div>
        <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
          Generate a YAML pipeline config from a model name. Copy or download the result.
        </p>
      </div>

      <div className="px-5 py-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest"
              style={{ color: 'var(--text-disabled)' }}>Model</label>
            <select
              value={selectedModel}
              onChange={e => setSelectedModel(e.target.value)}
              className="w-full rounded-xl px-3 py-2.5 text-[13px] outline-none"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' }}
            >
              {modelNames.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="pt-6">
            <button onClick={generate} disabled={loading} className="btn-primary gap-1.5 px-5">
              {loading
                ? <><span className="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Generating…</>
                : <><Zap className="h-3.5 w-3.5" /> Generate</>
              }
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl px-4 py-3 text-sm"
            style={{ background: 'rgba(251,113,133,0.08)', border: '1px solid rgba(251,113,133,0.2)', color: '#FB7185' }}>
            {error}
          </div>
        )}

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <YamlPanel yaml={result.yaml} modelName={result.modelName} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────────────────────────── */
const fade = (i: number) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07 } })

export default function Pipelines() {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[20px] font-bold" style={{ color: 'var(--text-primary)' }}>Pipeline Studio</h2>
          <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
            Visual ML workflow builder and AI-powered pipeline generator
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="badge badge-violet text-[10px]">Demo</span>
          <button className="btn-primary gap-1.5" disabled><Plus className="h-3.5 w-3.5" /> New Pipeline</button>
        </div>
      </div>

      {/* Stats */}
      <motion.div {...fade(0)} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total', value: '3', c: '#8B5CF6' },
          { label: 'Running', value: '1', c: '#22D3EE' },
          { label: 'Succeeded Today', value: '1', c: '#34D399' },
          { label: 'Failed Today', value: '1', c: '#FB7185' },
        ].map(s => (
          <div key={s.label} className="relative overflow-hidden rounded-2xl px-5 py-4"
            style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
            <p className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>{s.label}</p>
            <p className="mt-1.5 text-[28px] font-bold leading-none" style={{ color: 'var(--text-primary)' }}>{s.value}</p>
            <div className="absolute bottom-0 left-0 h-[2px] w-full"
              style={{ background: `linear-gradient(90deg, ${s.c}60, transparent)` }} />
          </div>
        ))}
      </motion.div>

      {/* AI Generator */}
      <motion.div {...fade(1)}>
        <GeneratorPanel />
      </motion.div>

      {/* Demo pipelines */}
      <motion.div {...fade(2)}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>Recent Pipelines</p>
          <span className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>3 pipelines</span>
        </div>
        <div className="space-y-3">
          {DEMO_PIPELINES.map((p, i) => (
            <motion.div key={p.id} {...fade(i + 3)}>
              <PipelineCard p={p} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
