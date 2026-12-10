import { motion } from 'framer-motion'
import { Activity, AlertTriangle, CheckCircle2, Clock, Cpu, TrendingUp } from 'lucide-react'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const latency = Array.from({ length: 24 }, (_, i) => ({
  h: `${i}h`,
  p50: 18 + Math.sin(i * 0.4) * 4 + (i % 3) * 0.8,
  p99: 42 + Math.sin(i * 0.4) * 8 + (i % 5) * 1.2,
}))

const errorRate = Array.from({ length: 24 }, (_, i) => ({
  h: `${i}h`,
  rate: Math.max(0, 0.4 + Math.sin(i * 0.3) * 0.3 + (i === 14 ? 1.2 : 0)),
}))

const models = [
  { name:'fraud-detector-v3',    v:'v2', rps:'1.4k', p50:'12ms', p99:'28ms', err:'0.1%', health:'healthy',  drift:'none',   acc: 97.8 },
  { name:'sentiment-classifier', v:'v3', rps:'0.9k', p50:'18ms', p99:'41ms', err:'0.2%', health:'healthy',  drift:'none',   acc: 93.4 },
  { name:'nlp-ner-bert',         v:'v2', rps:'0.3k', p50:'24ms', p99:'62ms', err:'0.4%', health:'degraded', drift:'low',    acc: 95.6 },
  { name:'recommendation-engine',v:'v5', rps:'2.4k', p50:'8ms',  p99:'19ms', err:'0.6%', health:'healthy',  drift:'medium', acc: 84.7 },
]

const alerts = [
  { sev:'warning', msg:'nlp-ner-bert p99 exceeded 55ms',           time:'14m' },
  { sev:'info',    msg:'recommendation-engine drift score 0.12',   time:'1h'  },
  { sev:'success', msg:'fraud-detector passed regression check',   time:'3h'  },
  { sev:'warning', msg:'recommendation-engine error rate > 0.5%', time:'5h'  },
]

function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2 text-xs" style={{ background: 'var(--surface-3)', border: '1px solid var(--border-default)' }}>
      <p className="mb-1 font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
          <span style={{ color: 'var(--text-tertiary)' }}>{p.name}:</span>
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</span>
        </div>
      ))}
    </div>
  )
}

const HEALTH = { healthy:{ c:'#34D399', b:'badge-green', l:'Healthy' }, degraded:{ c:'#FBBF24', b:'badge-amber', l:'Degraded' }, down:{ c:'#FB7185', b:'badge-red', l:'Down' } }
const DRIFT  = { none:'#34D399', low:'#FBBF24', medium:'#FB7185', high:'#F43F5E' }

const fade = (i: number) => ({ initial:{ opacity:0, y:12 }, animate:{ opacity:1, y:0 }, transition:{ delay:i*0.07 } })

export default function Monitoring() {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[20px] font-bold" style={{ color: 'var(--text-primary)' }}>Monitoring</h2>
          <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-tertiary)' }}>Real-time model health and performance</p>
        </div>
        <span className="badge badge-cyan text-[10px]">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
          Demo data
        </span>
      </div>

      {/* KPIs */}
      <motion.div {...fade(0)} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: Cpu,         label:'Models Serving', value:'4',    c:'#8B5CF6' },
          { icon: Clock,       label:'Avg P50',         value:'15ms', c:'#22D3EE' },
          { icon: TrendingUp,  label:'Requests/min',    value:'5.0k', c:'#34D399' },
          { icon: AlertTriangle,label:'Open Alerts',    value:'2',    c:'#FBBF24' },
        ].map(({ icon: Icon, label, value, c }) => (
          <div key={label} className="relative overflow-hidden rounded-2xl px-5 py-4"
            style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>{label}</p>
                <p className="mt-1.5 text-[28px] font-bold leading-none" style={{ color: 'var(--text-primary)' }}>{value}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${c}18` }}>
                <Icon className="h-4 w-4" style={{ color: c }} />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 h-[2px] w-full"
              style={{ background: `linear-gradient(90deg, ${c}60, transparent)` }} />
          </div>
        ))}
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <motion.div {...fade(1)}>
          <div className="rounded-2xl px-5 pt-5 pb-4" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
            <p className="text-[13px] font-semibold mb-0.5" style={{ color: 'var(--text-primary)' }}>Latency — 24h</p>
            <p className="text-[11px] mb-4" style={{ color: 'var(--text-tertiary)' }}>P50 and P99 (ms)</p>
            <ResponsiveContainer width="100%" height={170}>
              <LineChart data={latency} margin={{ top:4, right:4, left:-28, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="h" tick={{ fill:'rgba(255,255,255,0.2)', fontSize:10 }} axisLine={false} tickLine={false} interval={3} />
                <YAxis tick={{ fill:'rgba(255,255,255,0.2)', fontSize:10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip />} cursor={{ stroke:'rgba(255,255,255,0.06)' }} />
                <Line type="monotone" dataKey="p50" name="P50" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p99" name="P99" stroke="#22D3EE" strokeWidth={2} dot={false} strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div {...fade(2)}>
          <div className="rounded-2xl px-5 pt-5 pb-4" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
            <p className="text-[13px] font-semibold mb-0.5" style={{ color: 'var(--text-primary)' }}>Error Rate — 24h</p>
            <p className="text-[11px] mb-4" style={{ color: 'var(--text-tertiary)' }}>% failed requests · threshold 0.5%</p>
            <ResponsiveContainer width="100%" height={170}>
              <AreaChart data={errorRate} margin={{ top:4, right:4, left:-28, bottom:0 }}>
                <defs>
                  <linearGradient id="gErr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#FB7185" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#FB7185" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="h" tick={{ fill:'rgba(255,255,255,0.2)', fontSize:10 }} axisLine={false} tickLine={false} interval={3} />
                <YAxis tick={{ fill:'rgba(255,255,255,0.2)', fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>`${v.toFixed(1)}%`} />
                <Tooltip content={<ChartTip />} cursor={{ stroke:'rgba(255,255,255,0.06)' }} />
                <Area type="monotone" dataKey="rate" name="Error %" stroke="#FB7185" fill="url(#gErr)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Model table */}
      <motion.div {...fade(3)}>
        <div className="rounded-2xl px-5 py-5" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
          <p className="text-[13px] font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Deployed Models</p>
          <table className="w-full text-[12px]">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                {['Model','Ver','Req/s','P50','P99','Errors','Drift','Health'].map(h => (
                  <th key={h} className="pb-2.5 pr-4 text-left font-semibold last:pr-0"
                    style={{ color: 'var(--text-disabled)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {models.map(m => {
                const hc = HEALTH[m.health as keyof typeof HEALTH]
                return (
                  <tr key={m.name} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                    className="transition-colors"
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.015)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td className="py-3 pr-4 font-mono font-semibold" style={{ color: '#A78BFA' }}>{m.name}</td>
                    <td className="py-3 pr-4" style={{ color: 'var(--text-tertiary)' }}>{m.v}</td>
                    <td className="py-3 pr-4" style={{ color: 'var(--text-secondary)' }}>{m.rps}</td>
                    <td className="py-3 pr-4" style={{ color: 'var(--text-secondary)' }}>{m.p50}</td>
                    <td className="py-3 pr-4" style={{ color: 'var(--text-secondary)' }}>{m.p99}</td>
                    <td className="py-3 pr-4" style={{ color: 'var(--text-secondary)' }}>{m.err}</td>
                    <td className="py-3 pr-4 font-semibold capitalize" style={{ color: DRIFT[m.drift as keyof typeof DRIFT] }}>{m.drift}</td>
                    <td className="py-3">
                      <span className={`badge ${hc.b}`}>
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: hc.c }} />
                        {hc.l}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Alerts */}
      <motion.div {...fade(4)}>
        <div className="rounded-2xl px-5 py-5" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
          <p className="text-[13px] font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Alerts</p>
          <div className="space-y-2">
            {alerts.map((a, i) => {
              const cfg = {
                warning:{ Icon: AlertTriangle, c:'#FBBF24', bg:'rgba(251,191,36,0.07)',  b:'rgba(251,191,36,0.16)'  },
                info:   { Icon: Activity,      c:'#22D3EE', bg:'rgba(34,211,238,0.06)',  b:'rgba(34,211,238,0.14)'  },
                success:{ Icon: CheckCircle2,  c:'#34D399', bg:'rgba(52,211,153,0.06)',  b:'rgba(52,211,153,0.14)'  },
              }[a.sev] ?? { Icon: AlertTriangle, c:'#fff', bg:'rgba(255,255,255,0.03)', b:'rgba(255,255,255,0.08)' }
              return (
                <div key={i} className="flex items-start gap-3 rounded-xl px-4 py-3"
                  style={{ background: cfg.bg, border: `1px solid ${cfg.b}` }}>
                  <cfg.Icon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" style={{ color: cfg.c }} />
                  <p className="flex-1 text-[12px]" style={{ color: 'var(--text-secondary)' }}>{a.msg}</p>
                  <span className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>{a.time} ago</span>
                </div>
              )
            })}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
