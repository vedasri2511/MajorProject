import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { AggregatedMetricsData } from '../../types';

interface MetricChartsProps {
  metrics: AggregatedMetricsData | null;
}

const COLORS = ['#10b981', '#38bdf8', '#c084fc', '#fbbf24', '#fb7185'];

export const MetricCharts: React.FC<MetricChartsProps> = ({ metrics }) => {
  const timeline = metrics?.timeline || [];
  const models = metrics?.models_breakdown || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* 1. Request Latency Over Time */}
      <div className="lg:col-span-2 glass-panel rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Inference Latency Trend</h3>
            <p className="text-xs text-slate-400">Average response duration per time window (ms)</p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-mono">
            <span className="flex items-center space-x-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Latency (ms)</span>
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          {timeline.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              No historical timeseries data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="latency_ms"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorLatency)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. Model Usage Breakdown */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Requests by Model</h3>
          <p className="text-xs text-slate-400">Traffic distribution across active LLMs</p>
        </div>

        <div className="h-52 w-full my-2">
          {models.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              No model usage data recorded.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={models} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="model" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="requests" radius={[6, 6, 0, 0]}>
                  {models.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Model Cost Legend */}
        <div className="space-y-1.5 text-xs pt-2 border-t border-slate-800">
          {models.map((m, idx) => (
            <div key={m.model} className="flex items-center justify-between text-slate-300">
              <span className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="font-mono text-[11px]">{m.model}</span>
              </span>
              <span className="font-mono text-emerald-400">${m.cost.toFixed(4)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
