import axios from 'axios'
import type {
  RegisteredModel,
  Experiment,
  Run,
  MetricPoint,
  ChatRequest,
  ChatResponse,
  DeployRequest,
  DeployResult,
  DashboardStats,
} from '@/types'

// ─── Base URL ──────────────────────────────────────────────────────────────────
// In development: Vite proxies /api → localhost:8000
// In production:  set VITE_API_BASE_URL=https://your-backend.onrender.com
//                 (without trailing slash)
const BASE = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL}/api`
  : '/api'

const api = axios.create({
  baseURL: BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.detail ?? err.message ?? 'Unknown error'
    return Promise.reject(new Error(message))
  }
)

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get('/dashboard/stats')
  return data
}

// ─── Models ───────────────────────────────────────────────────────────────────

export async function fetchModels(): Promise<RegisteredModel[]> {
  const { data } = await api.get('/models')
  return data
}

export async function fetchModel(name: string): Promise<RegisteredModel> {
  const { data } = await api.get(`/models/${encodeURIComponent(name)}`)
  return data
}

// ─── Experiments ──────────────────────────────────────────────────────────────

export async function fetchExperiments(): Promise<Experiment[]> {
  const { data } = await api.get('/experiments')
  return data
}

export async function fetchRuns(experimentId: string): Promise<Run[]> {
  const { data } = await api.get(`/experiments/${experimentId}/runs`)
  return data
}

export async function fetchMetricHistory(
  runId: string,
  metricKey: string
): Promise<MetricPoint[]> {
  const { data } = await api.get(`/runs/${runId}/metrics/${metricKey}`)
  return data
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export async function sendChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  const { data } = await api.post('/chat', payload)
  return data
}

// ─── Deploy ───────────────────────────────────────────────────────────────────

export async function deployModel(payload: DeployRequest): Promise<DeployResult> {
  const { data } = await api.post('/deploy', payload)
  return data
}

export async function undeployModel(modelName: string, version: string): Promise<{ message: string }> {
  const { data } = await api.delete(`/deploy/${encodeURIComponent(modelName)}/${version}`)
  return data
}

export interface DeploymentInfo {
  model_name: string
  version: string
  mode: string
  endpoint?: string
  container_id?: string
}

export async function fetchDeployments(): Promise<DeploymentInfo[]> {
  const { data } = await api.get('/deploy')
  return data
}

// ─── Pipeline ─────────────────────────────────────────────────────────────────

export interface PipelineResponse {
  model_name: string
  yaml_config: string
  message: string
}

export async function generatePipeline(modelName: string): Promise<PipelineResponse> {
  const { data } = await api.post('/pipeline', { model_name: modelName })
  return data
}

export default api
