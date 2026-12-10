import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(iso))
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatMetric(value: number, decimals = 4): string {
  return value.toFixed(decimals)
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

export function formatDuration(startIso: string, endIso?: string): string {
  const start = new Date(startIso).getTime()
  const end = endIso ? new Date(endIso).getTime() : Date.now()
  const ms = end - start
  if (ms < 1000) return `${ms}ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`
  return `${Math.floor(ms / 60_000)}m ${Math.floor((ms % 60_000) / 1000)}s`
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    Production: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    Staging: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    Archived: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    None: 'text-slate-500 bg-slate-500/10 border-slate-500/20',
    FINISHED: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    RUNNING: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    FAILED: 'text-red-400 bg-red-400/10 border-red-400/20',
    KILLED: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  }
  return map[status] ?? 'text-slate-400 bg-slate-400/10 border-slate-400/20'
}

export function truncate(str: string, max = 40): string {
  return str.length > max ? str.slice(0, max) + '…' : str
}
