import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send, Bot, User, Sparkles, RotateCcw,
  Zap, ArrowRight, Database,
  Box, FlaskConical, Rocket, Copy, Check,
  TrendingDown, GitBranch, Activity,
} from 'lucide-react'
import { sendChatMessage } from '@/lib/api'
import type { ChatMessage } from '@/types'

/* ─── All demo prompts — each one maps to a backend command ──────────────── */
const PROMPTS = [
  { icon: Box,         category: 'Models',      text: 'Show all registered models' },
  { icon: GitBranch,   category: 'Compare',     text: 'Compare sentiment-classifier v1 and v2' },
  { icon: TrendingDown,category: 'Diagnose',    text: 'Why did accuracy drop recently?' },
  { icon: Rocket,      category: 'Deploy',      text: 'Deploy the latest model' },
  { icon: Activity,    category: 'Status',      text: 'Show active deployments' },
  { icon: Zap,         category: 'Pipeline',    text: 'Generate an ML pipeline for sentiment-classifier' },
  { icon: FlaskConical,category: 'Experiments', text: 'Compare the last 3 runs' },
  { icon: Database,    category: 'Metrics',     text: 'Which model has the highest accuracy?' },
]

/* ─── Typing dots ────────────────────────────────────────────────────────── */
function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map(i => (
        <motion.span key={i} className="inline-block h-1.5 w-1.5 rounded-full"
          style={{ background: '#8B5CF6' }}
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  )
}

/* ─── Code block with copy button ───────────────────────────────────────── */
function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <div className="relative mt-2 rounded-xl overflow-hidden" style={{ background: 'var(--surface-3)', border: '1px solid var(--border-default)' }}>
      <div className="flex items-center justify-between px-4 py-2" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.025)' }}>
        <span className="text-[10px] font-mono font-semibold uppercase tracking-widest" style={{ color: 'var(--text-disabled)' }}>yaml</span>
        <button onClick={copy} className="flex items-center gap-1 text-[11px] transition-colors"
          style={{ color: copied ? '#34D399' : 'var(--text-disabled)' }}>
          {copied ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 text-[11px] leading-relaxed font-mono" style={{ color: 'rgba(167,139,250,0.9)', maxHeight: 320 }}>
        {code}
      </pre>
    </div>
  )
}

/* ─── Renders the message body — detects YAML blocks ────────────────────── */
function MessageBody({ content }: { content: string }) {
  // Split on ```yaml ... ``` blocks
  const parts = content.split(/(```yaml[\s\S]*?```)/g)
  return (
    <div className="space-y-2">
      {parts.map((part, i) => {
        if (part.startsWith('```yaml')) {
          const code = part.replace(/^```yaml\n?/, '').replace(/\n?```$/, '')
          return <CodeBlock key={i} code={code} />
        }
        // Render plain text with bold (**text**) support
        const lines = part.split('\n')
        return (
          <div key={i} className="space-y-0.5">
            {lines.map((line, j) => {
              if (!line) return <div key={j} className="h-2" />
              // Bold markers
              const rendered = line.replace(/\*\*(.+?)\*\*/g, '<strong style="color:rgba(255,255,255,0.9)">$1</strong>')
              return (
                <p key={j} className="text-[13px] leading-relaxed whitespace-pre-wrap"
                  dangerouslySetInnerHTML={{ __html: rendered }}
                />
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

/* ─── Single message bubble ──────────────────────────────────────────────── */
function Message({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user'
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>

      {/* Avatar */}
      <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full"
        style={isUser
          ? { background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)' }
          : { background: 'linear-gradient(135deg, #8B5CF6, #22D3EE)', boxShadow: '0 0 12px rgba(139,92,246,0.4)' }
        }>
        {isUser ? <User className="h-3.5 w-3.5" style={{ color: '#A78BFA' }} /> : <Bot className="h-3.5 w-3.5 text-white" />}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-1 ${isUser ? 'items-end max-w-[72%]' : 'items-start max-w-[84%]'}`}>
        <div className="rounded-2xl px-4 py-3"
          style={isUser
            ? { background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.25)', color: 'rgba(255,255,255,0.90)', borderBottomRightRadius: 4 }
            : { background: 'var(--surface-2)', border: '1px solid var(--border-default)', color: 'rgba(255,255,255,0.80)', borderBottomLeftRadius: 4 }
          }>
          {msg.loading
            ? <TypingDots />
            : isUser
              ? <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              : <MessageBody content={msg.content} />
          }
        </div>
        {!msg.loading && (
          <span className="px-1 text-[10px]" style={{ color: 'var(--text-disabled)' }}>
            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>
    </motion.div>
  )
}

/* ─── Empty state ────────────────────────────────────────────────────────── */
function EmptyState({ onSend }: { onSend: (t: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-8">
      <div className="relative mb-5">
        <div className="animate-pulse-ring flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: 'linear-gradient(135deg, #8B5CF6, #22D3EE)', boxShadow: '0 0 32px rgba(139,92,246,0.4)' }}>
          <Sparkles className="h-6 w-6 text-white" />
        </div>
      </div>

      <h2 className="text-[20px] font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
        ModelOps AI Copilot
      </h2>
      <p className="mt-2 max-w-sm text-center text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
        Ask anything about your ML models, experiments, deployments, or performance.
        No API key required — works in full demo mode.
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {['Model registry', 'Experiment tracking', 'Deployments', 'Pipeline generation', 'Drift detection'].map(cap => (
          <span key={cap} className="badge badge-muted text-[11px]">{cap}</span>
        ))}
      </div>

      {/* Prompt grid */}
      <div className="mt-6 grid w-full max-w-2xl grid-cols-2 gap-2 md:grid-cols-4">
        {PROMPTS.slice(0, 8).map(p => {
          const Icon = p.icon
          return (
            <button key={p.text} onClick={() => onSend(p.text)}
              className="group flex flex-col gap-2 rounded-xl p-3 text-left transition-all"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(139,92,246,0.3)'; e.currentTarget.style.background = 'rgba(139,92,246,0.06)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-subtle)';    e.currentTarget.style.background = 'var(--surface-2)' }}
            >
              <div className="flex items-center gap-1.5">
                <div className="flex h-5 w-5 items-center justify-center rounded-md" style={{ background: 'rgba(139,92,246,0.12)' }}>
                  <Icon className="h-2.5 w-2.5" style={{ color: '#A78BFA' }} />
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-disabled)' }}>
                  {p.category}
                </span>
              </div>
              <p className="text-[11px] leading-snug" style={{ color: 'var(--text-secondary)' }}>{p.text}</p>
              <ArrowRight className="h-3 w-3 self-end opacity-0 transition-opacity group-hover:opacity-50"
                style={{ color: '#A78BFA' }} />
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Page ───────────────────────────────────────────────────────────────── */
export default function Copilot() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [convId, setConvId] = useState<string | undefined>()
  const bottomRef = useRef<HTMLDivElement>(null)
  const textRef   = useRef<HTMLTextAreaElement>(null)
  const isEmpty = messages.length === 0

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(text?: string) {
    const content = (text ?? input).trim()
    if (!content || busy) return

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`, role: 'user', content,
      timestamp: new Date().toISOString(),
    }
    const loadMsg: ChatMessage = {
      id: `l-${Date.now()}`, role: 'assistant', content: '',
      timestamp: new Date().toISOString(), loading: true,
    }

    setMessages(prev => [...prev, userMsg, loadMsg])
    setInput('')
    setBusy(true)

    try {
      const res = await sendChatMessage({ message: content, conversation_id: convId })
      setConvId(res.conversation_id)
      setMessages(prev => [
        ...prev.filter(m => !m.loading),
        { id: `a-${Date.now()}`, role: 'assistant', content: res.reply, timestamp: new Date().toISOString() },
      ])
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Backend not reachable'
      setMessages(prev => [
        ...prev.filter(m => !m.loading),
        {
          id: `e-${Date.now()}`, role: 'assistant',
          content: `⚠️ Could not reach the backend: ${errMsg}\n\nMake sure the FastAPI server is running:\n  cd backend\n  uvicorn app.main:app --reload --port 8000`,
          timestamp: new Date().toISOString(),
        },
      ])
    } finally {
      setBusy(false)
      textRef.current?.focus()
    }
  }

  function reset() { setMessages([]); setConvId(undefined) }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  // Auto-resize textarea
  function onInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
  }

  return (
    <div className="flex flex-col overflow-hidden"
      style={{ height: 'calc(100vh - 64px)', background: 'var(--surface-1)', border: '1px solid var(--border-subtle)', borderRadius: 20 }}>

      {/* ── Header ── */}
      <div className="flex flex-shrink-0 items-center justify-between px-5 py-3.5"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center gap-3">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ background: 'linear-gradient(135deg, #8B5CF6, #22D3EE)', boxShadow: '0 0 16px rgba(139,92,246,0.4)' }}>
            <Sparkles className="h-4 w-4 text-white" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 bg-emerald-400"
              style={{ borderColor: 'var(--surface-1)' }} />
          </div>
          <div>
            <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>ModelOps Copilot</p>
            <p className="text-[10px]" style={{ color: 'var(--text-disabled)' }}>
              Full demo mode · No API key required · LangChain when key is set
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <span className="text-[11px]" style={{ color: 'var(--text-disabled)' }}>
              {messages.filter(m => !m.loading).length} messages
            </span>
          )}
          <button onClick={reset} className="btn-ghost text-xs py-1 px-2.5 gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>

      {/* ── Messages / empty ── */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        {isEmpty
          ? <EmptyState onSend={send} />
          : (
            <div className="px-6 py-5 space-y-5">
              <AnimatePresence initial={false}>
                {messages.map(msg => <Message key={msg.id} msg={msg} />)}
              </AnimatePresence>
              <div ref={bottomRef} />
            </div>
          )
        }
      </div>

      {/* ── Quick prompts strip (shown after first message) ── */}
      {!isEmpty && (
        <div className="flex-shrink-0 overflow-x-auto px-5 py-2.5"
          style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <div className="flex gap-2 w-max">
            {PROMPTS.map(p => (
              <button key={p.text} onClick={() => send(p.text)}
                className="btn-ghost whitespace-nowrap text-xs py-1 px-2.5">
                {p.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Input ── */}
      <div className="flex-shrink-0 px-4 py-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div className="flex items-end gap-3 rounded-xl px-4 py-3 transition-all"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border-default)' }}
          onFocusCapture={e => ((e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(139,92,246,0.5)')}
          onBlurCapture={e  => ((e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border-default)')}>
          <Zap className="mb-1 h-4 w-4 flex-shrink-0" style={{ color: 'rgba(139,92,246,0.5)' }} />
          <textarea
            ref={textRef}
            value={input}
            onChange={onInput}
            onKeyDown={onKey}
            placeholder="Ask about your models, experiments, deployments, or type 'help'…"
            rows={1}
            className="flex-1 resize-none bg-transparent text-[13px] outline-none"
            style={{ color: 'var(--text-primary)', scrollbarWidth: 'none', overflow: 'hidden' }}
          />
          <button onClick={() => send()} disabled={!input.trim() || busy}
            className="mb-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl transition-all disabled:opacity-30"
            style={{
              background: input.trim() && !busy ? 'linear-gradient(135deg, #8B5CF6, #6D28D9)' : 'rgba(255,255,255,0.06)',
              boxShadow: input.trim() && !busy ? '0 0 16px rgba(139,92,246,0.4)' : 'none',
            }}>
            <Send className="h-3.5 w-3.5 text-white" />
          </button>
        </div>
        <p className="mt-1.5 text-center text-[10px]" style={{ color: 'var(--text-disabled)' }}>
          Enter to send · Shift+Enter for new line · Type 'help' to see all commands
        </p>
      </div>
    </div>
  )
}
