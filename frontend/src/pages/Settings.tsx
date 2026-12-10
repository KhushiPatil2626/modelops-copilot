import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings, Database, Bell, Palette, Shield, Check, ExternalLink, Cpu } from 'lucide-react'

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className="relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-all duration-200"
      style={{ background: on ? '#8B5CF6' : 'rgba(255,255,255,0.1)' }}
    >
      <span
        className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform duration-200"
        style={{ transform: on ? 'translateX(18px)' : 'translateX(2px)' }}
      />
    </button>
  )
}

function SettingRow({ label, description, children, noBorder }: {
  label: string; description?: string; children: React.ReactNode; noBorder?: boolean
}) {
  return (
    <div
      className="flex items-center justify-between gap-4 py-3.5"
      style={{ borderBottom: noBorder ? 'none' : '1px solid var(--border-subtle)' }}
    >
      <div className="flex-1">
        <p className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
        {description && <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-tertiary)' }}>{description}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  )
}

function Section({ title, description, icon: Icon, children }: {
  title: string; description: string; icon: React.ElementType; children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface-1)', border: '1px solid var(--border-subtle)' }}>
      <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex h-8 w-8 items-center justify-center rounded-xl"
          style={{ background: 'rgba(139,92,246,0.10)', border: '1px solid rgba(139,92,246,0.15)' }}>
          <Icon className="h-4 w-4" style={{ color: '#A78BFA' }} />
        </div>
        <div>
          <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</p>
          <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>{description}</p>
        </div>
      </div>
      <div className="px-5">{children}</div>
    </div>
  )
}

export default function SettingsPage() {
  const [notifs, setNotifs] = useState({ deployments: true, failures: true, drift: false, weekly: true })
  const [llmProvider, setLlmProvider] = useState('openai')
  const [llmModel, setLlmModel]       = useState('gpt-4o-mini')
  const [saved, setSaved]             = useState(false)

  function save() { setSaved(true); setTimeout(() => setSaved(false), 2200) }

  const fade = (i: number) => ({ initial:{ opacity:0, y:10 }, animate:{ opacity:1, y:0 }, transition:{ delay:i*0.08 } })

  return (
    <div className="max-w-[640px] space-y-5">
      <div>
        <h2 className="text-[20px] font-bold" style={{ color: 'var(--text-primary)' }}>Settings</h2>
        <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-tertiary)' }}>Configure your ModelOps workspace</p>
      </div>

      {/* AI Copilot */}
      <motion.div {...fade(0)}>
        <Section title="AI Copilot" description="Configure the LLM powering your copilot" icon={Cpu}>
          <SettingRow label="LLM Provider" description="Choose your preferred language model API">
            <div className="flex gap-2">
              {['openai', 'google'].map(p => (
                <button key={p} onClick={() => setLlmProvider(p)}
                  className="rounded-lg px-3 py-1.5 text-[12px] font-medium capitalize transition-all"
                  style={llmProvider === p
                    ? { background:'rgba(139,92,246,0.15)', color:'#A78BFA', border:'1px solid rgba(139,92,246,0.3)' }
                    : { background:'rgba(255,255,255,0.05)', color:'var(--text-tertiary)', border:'1px solid var(--border-subtle)' }
                  }>{p}</button>
              ))}
            </div>
          </SettingRow>
          <SettingRow label="Model" description="Affects quality and cost">
            <select value={llmModel} onChange={e => setLlmModel(e.target.value)}
              className="rounded-lg px-3 py-1.5 text-[12px] outline-none"
              style={{ background:'rgba(255,255,255,0.05)', border:'1px solid var(--border-subtle)', color:'var(--text-secondary)' }}>
              <option value="gpt-4o-mini">gpt-4o-mini</option>
              <option value="gpt-4o">gpt-4o</option>
              <option value="gemini-1.5-flash">gemini-1.5-flash</option>
              <option value="gemini-1.5-pro">gemini-1.5-pro</option>
            </select>
          </SettingRow>
          <SettingRow label="API Key" description="Stored in .env · never exposed to the browser" noBorder>
            <div className="flex items-center gap-2">
              <div className="flex h-7 items-center rounded-lg px-3 text-[11px]"
                style={{ background:'rgba(255,255,255,0.03)', border:'1px solid var(--border-subtle)', color:'var(--text-disabled)' }}>
                sk-•••••••••••••••••
              </div>
              <a href="#" className="flex items-center gap-1 text-[12px] transition-colors"
                style={{ color: 'var(--text-tertiary)' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#A78BFA')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-tertiary)')}>
                Edit <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </SettingRow>
        </Section>
      </motion.div>

      {/* MLflow */}
      <motion.div {...fade(1)}>
        <Section title="MLflow" description="Experiment tracking backend" icon={Database}>
          <SettingRow label="Tracking URI" description="Leave empty to use demo data">
            <div className="flex h-7 items-center rounded-lg px-3 text-[11px]"
              style={{ background:'rgba(255,255,255,0.03)', border:'1px solid var(--border-subtle)', color:'var(--text-disabled)' }}>
              Not configured — using demo data
            </div>
          </SettingRow>
          <SettingRow label="Demo Mode" description="Serve realistic seeded data" noBorder>
            <Toggle on={true} onChange={() => {}} />
          </SettingRow>
        </Section>
      </motion.div>

      {/* Notifications */}
      <motion.div {...fade(2)}>
        <Section title="Notifications" description="Choose what events trigger alerts" icon={Bell}>
          {(Object.entries(notifs) as [keyof typeof notifs, boolean][]).map(([k, v], i, arr) => (
            <SettingRow key={k} noBorder={i === arr.length - 1}
              label={{ deployments:'Deployment events', failures:'Training failures', drift:'Model drift alerts', weekly:'Weekly digest' }[k]}
            >
              <Toggle on={v} onChange={val => setNotifs(n => ({ ...n, [k]: val }))} />
            </SettingRow>
          ))}
        </Section>
      </motion.div>

      {/* Appearance */}
      <motion.div {...fade(3)}>
        <Section title="Appearance" description="Visual preferences" icon={Palette}>
          <SettingRow label="Theme" description="Dark mode is permanent (and correct)">
            <span className="rounded-lg px-3 py-1.5 text-[12px]"
              style={{ background:'rgba(255,255,255,0.05)', border:'1px solid var(--border-subtle)', color:'var(--text-tertiary)' }}>
              Dark
            </span>
          </SettingRow>
          <SettingRow label="Accent color" noBorder>
            <div className="flex items-center gap-2">
              {[{ n:'violet', c:'#8B5CF6' },{ n:'cyan', c:'#22D3EE' },{ n:'rose', c:'#FB7185' }].map(a => (
                <button key={a.n} className="relative h-6 w-6 rounded-full transition-transform hover:scale-110"
                  style={{ background: a.c }}>
                  {a.n === 'violet' && <Check className="absolute inset-0 m-auto h-3.5 w-3.5 text-white" />}
                </button>
              ))}
            </div>
          </SettingRow>
        </Section>
      </motion.div>

      {/* Security */}
      <motion.div {...fade(4)}>
        <Section title="Security" description="Workspace access and authentication" icon={Shield}>
          <SettingRow label="Workspace ID">
            <span className="font-mono text-[11px]" style={{ color: 'var(--text-disabled)' }}>ws_demo_01a2b3c4</span>
          </SettingRow>
          <SettingRow label="API Access" noBorder>
            <span className="badge badge-green">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Enabled
            </span>
          </SettingRow>
        </Section>
      </motion.div>

      {/* Save button */}
      <motion.div {...fade(5)} className="pb-6 flex justify-end">
        <button onClick={save} className="btn-primary px-6"
          style={{ background: saved ? '#059669' : 'linear-gradient(135deg,#8B5CF6,#6D28D9)' }}>
          {saved ? <><Check className="h-4 w-4" /> Saved!</> : 'Save changes'}
        </button>
      </motion.div>
    </div>
  )
}
