import React from 'react';
import { Cpu, HardDrive, Server, Zap, Database, CheckCircle2, ShieldAlert } from 'lucide-react';
import { AggregatedMetricsData, HealthData } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface InfraTabProps {
  metrics: AggregatedMetricsData | null;
  health: HealthData | null;
}

export const InfraTab: React.FC<InfraTabProps> = ({ metrics, health }) => {
  const infra = metrics?.system_infra || { cpu_ratio: 0.28, memory_ratio: 0.42, gpu_ratio: 0.35 };

  const getPercent = (ratio: number) => Math.round(ratio * 100);

  return (
    <div className="space-y-6">
      {/* Infrastructure Summary Banner */}
      <div className="glass-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 border-l-4 border-emerald-500">
        <div className="flex items-center space-x-4">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">AI Cluster & Hardware Telemetry</h2>
            <p className="text-xs text-slate-400">Prometheus scrapers, GPU load, Kafka message brokers, and Redis caches</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono">
          <span className="text-slate-400">Collector Engine:</span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400 font-bold">
            Prometheus 2.50 + OTel
          </span>
        </div>
      </div>

      {/* Hardware Gauges: GPU, CPU, RAM */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* GPU Load */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">NVIDIA GPU Compute</h3>
                <p className="text-xs text-slate-400">Tensor Core & VRAM Load</p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-purple-400">
              {getPercent(infra.gpu_ratio)}%
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Core Utilization</span>
                <span className="font-mono text-purple-300">{getPercent(infra.gpu_ratio)}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${getPercent(infra.gpu_ratio)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>VRAM Allocated</span>
                <span className="font-mono text-purple-300">14.2 GB / 24 GB</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div className="bg-purple-400 h-2 rounded-full" style={{ width: '59%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* CPU Load */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Host CPU Cluster</h3>
                <p className="text-xs text-slate-400">Processor Thread Load</p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-cyan-400">
              {getPercent(infra.cpu_ratio)}%
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>CPU Load</span>
                <span className="font-mono text-cyan-300">{getPercent(infra.cpu_ratio)}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-cyan-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${getPercent(infra.cpu_ratio)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Active Worker Threads</span>
                <span className="font-mono text-cyan-300">16 Threads (Nominal)</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div className="bg-cyan-400 h-2 rounded-full" style={{ width: '38%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* RAM Usage */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">System Memory (RAM)</h3>
                <p className="text-xs text-slate-400">Host Virtual Memory</p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-emerald-400">
              {getPercent(infra.memory_ratio)}%
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>RAM In Use</span>
                <span className="font-mono text-emerald-300">{getPercent(infra.memory_ratio)}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${getPercent(infra.memory_ratio)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Buffer / Cache</span>
                <span className="font-mono text-emerald-300">4.8 GB Allocated</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div className="bg-emerald-400 h-2 rounded-full" style={{ width: '45%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Grid (Kafka, Postgres, Redis, Prometheus, Jaeger) */}
      <div className="glass-panel rounded-2xl p-6">
        <h3 className="text-sm font-bold text-white mb-4">Subsystem Connectivity & Health Matrix</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-bold">Apache Kafka</span>
              <StatusBadge status={health?.services?.event_bus_kafka || 'CONNECTED'} size="sm" />
            </div>
            <p className="text-[11px] text-slate-400">Topics: requests.events, trace.spans, metric.event</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-bold">PostgreSQL</span>
              <StatusBadge status={health?.services?.database || 'CONNECTED'} size="sm" />
            </div>
            <p className="text-[11px] text-slate-400">Stores requests, traces, alerts & models</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-bold">Redis Cache</span>
              <StatusBadge status={health?.services?.redis_cache || 'ACTIVE'} size="sm" />
            </div>
            <p className="text-[11px] text-slate-400">Sliding window latency counters & session cache</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-bold">Jaeger / OTel</span>
              <StatusBadge status={health?.services?.jaeger_tracing || 'ACTIVE'} size="sm" />
            </div>
            <p className="text-[11px] text-slate-400">OTLP collector on port 4317 / 4318</p>
          </div>
        </div>
      </div>
    </div>
  );
};
