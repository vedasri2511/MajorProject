import React, { useState, useEffect } from 'react';
import { Search, GitMerge, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { RequestLogData, SpanData } from '../../types';
import { TraceWaterfall } from './TraceWaterfall';
import { StatusBadge } from '../common/StatusBadge';

interface TracesTabProps {
  initialTraceId?: string | null;
  requests: RequestLogData[];
}

export const TracesTab: React.FC<TracesTabProps> = ({ initialTraceId, requests }) => {
  const [selectedTraceId, setSelectedTraceId] = useState<string>(
    initialTraceId || requests[0]?.trace_id || requests[0]?.request_id || ''
  );
  const [searchInput, setSearchInput] = useState<string>('');
  const [traceData, setTraceData] = useState<{
    trace_id: string;
    request: RequestLogData | null;
    spans: SpanData[];
    total_spans: number;
    total_duration_ms: number;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const loadTrace = async (id: string) => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.getTraceDetails(id);
      setTraceData(data);
      setSelectedTraceId(id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTraceId) {
      loadTrace(initialTraceId);
    } else if (requests.length > 0 && !selectedTraceId) {
      const firstId = requests[0].trace_id || requests[0].request_id;
      loadTrace(firstId);
    }
  }, [initialTraceId, requests]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      loadTrace(searchInput.trim());
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex items-center space-x-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Trace ID or Request ID (e.g. trace-seed-001)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition"
        >
          Lookup Trace
        </button>
      </form>

      {/* Main View: Left List of Traces, Right: Waterfall */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Recent Trace Quick Selector */}
        <div className="glass-panel rounded-2xl p-4 lg:col-span-1 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Recent Telemetry Traces
          </h3>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {requests.map((r) => {
              const tid = r.trace_id || r.request_id;
              const isSelected = selectedTraceId === tid;

              return (
                <button
                  key={r.request_id || tid}
                  onClick={() => loadTrace(tid)}
                  className={`w-full text-left p-3 rounded-xl border transition text-xs ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                      : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[11px] font-semibold text-slate-300 truncate">
                      {tid.slice(0, 16)}...
                    </span>
                    <StatusBadge status={r.status} size="sm" />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                    <span>{r.model}</span>
                    <span className="text-emerald-400 font-semibold">{Math.round(r.latency_ms || 0)}ms</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Trace Waterfall Panel */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="glass-panel rounded-2xl p-16 flex items-center justify-center text-slate-400 text-xs font-mono">
              Loading OpenTelemetry span graph...
            </div>
          ) : traceData ? (
            <TraceWaterfall
              traceId={traceData.trace_id}
              request={traceData.request}
              spans={traceData.spans}
              totalDurationMs={traceData.total_duration_ms}
            />
          ) : (
            <div className="glass-panel rounded-2xl p-16 flex flex-col items-center justify-center text-slate-500 text-xs">
              <GitMerge className="w-10 h-10 text-slate-600 mb-3" />
              <p>Select a trace from the sidebar or enter a Trace ID above.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
