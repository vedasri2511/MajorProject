import React from 'react';
import {
  Activity,
  Layers,
  Clock,
  DollarSign,
  AlertOctagon,
  Zap,
} from 'lucide-react';
import { HealthData, AggregatedMetricsData, RequestLogData } from '../../types';
import { HealthGauge } from '../common/HealthGauge';
import { MetricCard } from '../common/MetricCard';
import { MetricCharts } from './MetricCharts';
import { LiveRequestFeed } from './LiveRequestFeed';
import { SimulatorControls } from '../simulator/SimulatorControls';

interface OverviewTabProps {
  health: HealthData | null;
  metrics: AggregatedMetricsData | null;
  requests: RequestLogData[];
  onSelectTrace: (traceId: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  health,
  metrics,
  requests,
  onSelectTrace,
}) => {
  return (
    <div className="space-y-6">
      {/* Simulator Quick Launch */}
      <SimulatorControls />

      {/* Top Grid: Health Gauge + 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2">
          <HealthGauge
            score={health?.ai_health_score ?? 98}
            grade={health?.health_grade ?? 'A+'}
            breakdown={health?.breakdown ?? { latency_score: 100, error_score: 100, quality_score: 96, infra_score: 100 }}
          />
        </div>

        <div className="space-y-6 lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <MetricCard
            title="Total AI Inferences"
            value={metrics?.total_requests?.toLocaleString() ?? '0'}
            subtitle={`${metrics?.total_tokens?.toLocaleString() ?? '0'} total tokens`}
            icon={Layers}
            colorVariant="emerald"
            trend={{ value: `${metrics?.success_rate ?? 100}% Success`, isPositive: true }}
          />

          <MetricCard
            title="P95 Latency SLA"
            value={`${metrics?.p95_latency_ms ? Math.round(metrics.p95_latency_ms) : 0} ms`}
            subtitle={`P50: ${metrics?.p50_latency_ms ? Math.round(metrics.p50_latency_ms) : 0}ms • P99: ${metrics?.p99_latency_ms ? Math.round(metrics.p99_latency_ms) : 0}ms`}
            icon={Clock}
            colorVariant={(metrics?.p95_latency_ms ?? 0) > 1500 ? 'rose' : 'cyan'}
            trend={{
              value: (metrics?.p95_latency_ms ?? 0) > 1500 ? 'SLA Breached' : 'Within SLA (<1.5s)',
              isPositive: (metrics?.p95_latency_ms ?? 0) <= 1500,
            }}
          />

          <MetricCard
            title="Estimated Spend ($)"
            value={`$${metrics?.total_cost_usd?.toFixed(4) ?? '0.0000'}`}
            subtitle="Calculated across token registries"
            icon={DollarSign}
            colorVariant="purple"
          />

          <MetricCard
            title="Error / Timeout Rate"
            value={`${metrics?.error_rate ?? 0}%`}
            subtitle={`${metrics?.total_requests ? Math.round((metrics.error_rate / 100) * metrics.total_requests) : 0} failed requests`}
            icon={AlertOctagon}
            colorVariant={(metrics?.error_rate ?? 0) > 2 ? 'rose' : 'emerald'}
            trend={{
              value: (metrics?.error_rate ?? 0) > 0 ? 'Anomalies Detected' : 'Zero Failures',
              isPositive: (metrics?.error_rate ?? 0) === 0,
            }}
          />
        </div>
      </div>

      {/* Latency & Token Charts */}
      <MetricCharts metrics={metrics} />

      {/* Live Telemetry Table */}
      <LiveRequestFeed requests={requests} onSelectTrace={onSelectTrace} />
    </div>
  );
};
