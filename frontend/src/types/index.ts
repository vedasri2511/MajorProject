export interface SpanData {
  span_id: string;
  trace_id: string;
  parent_span_id?: string | null;
  service_name: string;
  operation: string;
  duration_ms: number;
  status_code: 'OK' | 'ERROR';
  attributes: Record<string, any>;
  start_time?: string;
}

export interface RequestLogData {
  request_id: string;
  trace_id: string;
  user_id?: string;
  model: string;
  prompt_text: string;
  response_text?: string;
  tokens_in: number;
  tokens_out: number;
  cost: number;
  latency_ms: number;
  status: 'SUCCESS' | 'ERROR' | 'TIMEOUT';
  error_message?: string;
  evaluation_score: number;
  meta_attributes: Record<string, any>;
  timestamp: string;
  spans?: SpanData[];
}

export interface HealthData {
  status: string;
  ai_health_score: number;
  health_grade: string;
  uptime_seconds: number;
  breakdown: {
    latency_score: number;
    error_score: number;
    quality_score: number;
    infra_score: number;
  };
  services: Record<string, string>;
  active_alerts_count: number;
}

export interface ModelMetricSummary {
  model: string;
  requests: number;
  tokens: number;
  cost: number;
  avg_latency_ms: number;
}

export interface TimelinePoint {
  time: string;
  requests: number;
  latency_ms: number;
  tokens: number;
  cost: number;
  errors: number;
}

export interface SystemInfraData {
  cpu_ratio: number;
  memory_ratio: number;
  gpu_ratio: number;
}

export interface AggregatedMetricsData {
  total_requests: number;
  success_rate: number;
  error_rate: number;
  avg_latency_ms: number;
  p50_latency_ms: number;
  p90_latency_ms: number;
  p95_latency_ms: number;
  p99_latency_ms: number;
  total_tokens: number;
  total_tokens_in: number;
  total_tokens_out: number;
  total_cost_usd: number;
  avg_quality_score: number;
  models_breakdown: ModelMetricSummary[];
  timeline: TimelinePoint[];
  system_infra: SystemInfraData;
}

export interface AlertRuleData {
  alert_id: string;
  name: string;
  metric_name: string;
  operator: string;
  threshold: number;
  duration_sec: number;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  active: boolean;
  is_triggered: boolean;
  last_triggered?: string | null;
  created_at: string;
}

export interface IncidentReportData {
  report_id: string;
  title: string;
  severity: string;
  root_cause_summary: string;
  affected_service: string;
  recommended_action: string;
  metrics_snapshot: Record<string, any>;
  timestamp: string;
}

export interface ModelCompareResultItem {
  model: string;
  response: string;
  latency_ms: number;
  tokens_in: number;
  tokens_out: number;
  cost_usd: number;
  similarity_score: number;
  status: string;
}

export interface ModelCompareResponseData {
  prompt: string;
  timestamp: string;
  results: ModelCompareResultItem[];
}
