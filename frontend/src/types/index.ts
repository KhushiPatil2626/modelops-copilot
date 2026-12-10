// ─── Model Registry ───────────────────────────────────────────────────────────

export type ModelStatus = 'Production' | 'Staging' | 'Archived' | 'None'

export interface ModelVersion {
  version: string
  status: ModelStatus
  run_id: string
  created_at: string
  metrics: Record<string, number>
  tags: Record<string, string>
}

export interface RegisteredModel {
  name: string
  description: string
  latest_versions: ModelVersion[]
  created_at: string
  updated_at: string
  tags: Record<string, string>
}

// ─── Experiments ──────────────────────────────────────────────────────────────

export interface Experiment {
  experiment_id: string
  name: string
  artifact_location: string
  lifecycle_stage: string
  tags: Record<string, string>
}

export interface RunMetrics {
  accuracy?: number
  f1_score?: number
  precision?: number
  recall?: number
  loss?: number
  val_accuracy?: number
  val_loss?: number
  [key: string]: number | undefined
}

export interface Run {
  run_id: string
  experiment_id: string
  status: 'FINISHED' | 'RUNNING' | 'FAILED' | 'KILLED'
  start_time: string
  end_time?: string
  metrics: RunMetrics
  params: Record<string, string>
  tags: Record<string, string>
  artifact_uri: string
}

// ─── Metric History ───────────────────────────────────────────────────────────

export interface MetricPoint {
  step: number
  value: number
  timestamp: number
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: string
  loading?: boolean
}

export interface ChatRequest {
  message: string
  conversation_id?: string
}

export interface ChatResponse {
  reply: string
  conversation_id: string
}

// ─── Deploy ───────────────────────────────────────────────────────────────────

export type DeployMode = 'demo' | 'real'

export interface DeployRequest {
  model_name: string
  version: string
  mode: DeployMode
  port?: number
}

export interface DeployResult {
  success: boolean
  mode: DeployMode
  endpoint?: string
  container_id?: string
  message: string
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardStats {
  total_models: number
  total_experiments: number
  total_runs: number
  active_deployments: number
  best_accuracy: number
  runs_this_week: number
}
