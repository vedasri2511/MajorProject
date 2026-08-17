import React from 'react';
import { Radio, RefreshCw, Cpu, Database, Bell } from 'lucide-react';
import { HealthData } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface HeaderProps {
  health: HealthData | null;
  liveCount: number;
  onRefresh: () => void;
  onOpenAlerts: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  health,
  liveCount,
  onRefresh,
  onOpenAlerts,
}) => {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 px-6 flex items-center justify-between">
      {/* Platform Title */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-bold">
          <Cpu className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-bold text-white tracking-tight">AI Infrastructure Observability</h1>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded bg-slate-800 text-emerald-400 border border-slate-700">
              v1.0-MVP
            </span>
          </div>
          <p className="text-xs text-slate-400">Unified Inference Traces & GPU Telemetry</p>
        </div>
      </div>

      {/* Real-time Status Badges & Controls */}
      <div className="flex items-center space-x-4">
        {/* Live WebSocket Indicator */}
        <div className="hidden sm:flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-slate-300 font-mono">Live Stream</span>
          {liveCount > 0 && (
            <span className="px-1.5 py-0.2 text-[10px] font-bold rounded bg-emerald-500/20 text-emerald-300">
              +{liveCount}
            </span>
          )}
        </div>

        {/* Kafka & DB Status */}
        {health?.services && (
          <div className="hidden md:flex items-center space-x-2 text-xs">
            <span className="text-slate-400">Kafka:</span>
            <StatusBadge status={health.services.event_bus_kafka || 'ACTIVE'} size="sm" />
          </div>
        )}

        {/* Alerts Badge */}
        <button
          onClick={onOpenAlerts}
          className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
          title="Active Alerts"
        >
          <Bell className="w-4 h-4" />
          {(health?.active_alerts_count ?? 0) > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center animate-bounce">
              {health?.active_alerts_count}
            </span>
          )}
        </button>

        {/* Refresh Button */}
        <button
          onClick={onRefresh}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>
    </header>
  );
};
