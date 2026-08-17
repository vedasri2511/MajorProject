import {
  HealthData,
  AggregatedMetricsData,
  RequestLogData,
  AlertRuleData,
  IncidentReportData,
  ModelCompareResponseData,
} from '../types';

const API_BASE = '/api';

export const api = {
  async getHealth(): Promise<HealthData> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Failed to fetch health');
    return res.json();
  },

  async getMetrics(hours: number = 24): Promise<AggregatedMetricsData> {
    const res = await fetch(`${API_BASE}/metrics?hours=${hours}`);
    if (!res.ok) throw new Error('Failed to fetch metrics');
    return res.json();
  },

  async getPrompts(params?: {
    model?: string;
    status?: string;
    user_id?: string;
    search?: string;
    min_latency?: number;
    limit?: number;
  }): Promise<RequestLogData[]> {
    const query = new URLSearchParams();
    if (params?.model) query.append('model', params.model);
    if (params?.status) query.append('status', params.status);
    if (params?.user_id) query.append('user_id', params.user_id);
    if (params?.search) query.append('search', params.search);
    if (params?.min_latency) query.append('min_latency', String(params.min_latency));
    if (params?.limit) query.append('limit', String(params.limit));

    const res = await fetch(`${API_BASE}/prompts?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch prompt logs');
    return res.json();
  },

  async getTraceDetails(traceId: string): Promise<{
    trace_id: string;
    request: RequestLogData;
    spans: any[];
    total_spans: number;
    total_duration_ms: number;
  }> {
    const res = await fetch(`${API_BASE}/traces/${traceId}`);
    if (!res.ok) throw new Error(`Failed to fetch trace ${traceId}`);
    return res.json();
  },

  async submitRequest(payload: {
    prompt: string;
    model?: string;
    user_id?: string;
    simulate_delay_ms?: number;
    inject_error?: boolean;
    temperature?: number;
  }): Promise<RequestLogData> {
    const res = await fetch(`${API_BASE}/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to submit AI request');
    return res.json();
  },

  async getAlerts(): Promise<AlertRuleData[]> {
    const res = await fetch(`${API_BASE}/alerts`);
    if (!res.ok) throw new Error('Failed to fetch alerts');
    return res.json();
  },

  async createAlert(rule: {
    name: string;
    metric_name: string;
    operator: string;
    threshold: number;
    severity: string;
  }): Promise<AlertRuleData> {
    const res = await fetch(`${API_BASE}/alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rule),
    });
    if (!res.ok) throw new Error('Failed to create alert rule');
    return res.json();
  },

  async deleteAlert(alertId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/alerts/${alertId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete alert rule');
  },

  async getIncidents(): Promise<IncidentReportData[]> {
    const res = await fetch(`${API_BASE}/alerts/incidents`);
    if (!res.ok) throw new Error('Failed to fetch incidents');
    return res.json();
  },

  async triggerRCA(): Promise<IncidentReportData> {
    const res = await fetch(`${API_BASE}/alerts/generate-rca`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to trigger RCA report');
    return res.json();
  },

  async compareModels(prompt: string, models: string[]): Promise<ModelCompareResponseData> {
    const res = await fetch(`${API_BASE}/model-comparison`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, models }),
    });
    if (!res.ok) throw new Error('Failed to execute model comparison');
    return res.json();
  },

  async startSimulator(mode: string, interval: number): Promise<any> {
    const res = await fetch(`${API_BASE}/simulator/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, interval }),
    });
    return res.json();
  },

  async stopSimulator(): Promise<any> {
    const res = await fetch(`${API_BASE}/simulator/stop`, { method: 'POST' });
    return res.json();
  },

  async getSimulatorStatus(): Promise<{ active: boolean; mode: string; interval_seconds: number }> {
    const res = await fetch(`${API_BASE}/simulator/status`);
    return res.json();
  },
};
