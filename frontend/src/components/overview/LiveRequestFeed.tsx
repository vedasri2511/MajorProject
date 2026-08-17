import React from 'react';
import { ArrowRight, Clock, Coins, Hash } from 'lucide-react';
import { RequestLogData } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface LiveRequestFeedProps {
  requests: RequestLogData[];
  onSelectTrace: (traceId: string) => void;
}

export const LiveRequestFeed: React.FC<LiveRequestFeedProps> = ({ requests, onSelectTrace }) => {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-white">Live Ingested Requests</h3>
          <p className="text-xs text-slate-400">Real-time Kafka stream via WebSocket</p>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Showing latest {requests.length} events
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
              <th className="pb-3 font-medium">Trace / Request ID</th>
              <th className="pb-3 font-medium">Model</th>
              <th className="pb-3 font-medium">Latency</th>
              <th className="pb-3 font-medium">Tokens</th>
              <th className="pb-3 font-medium">Cost</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {requests.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  No telemetry ingested yet. Start the simulator above or submit a request!
                </td>
              </tr>
            ) : (
              requests.map((req) => {
                const isFast = req.latency_ms < 500;
                const isSlow = req.latency_ms > 1500;

                return (
                  <tr
                    key={req.request_id || Math.random().toString()}
                    className="hover:bg-slate-900/50 transition cursor-pointer group"
                    onClick={() => onSelectTrace(req.trace_id || req.request_id)}
                  >
                    <td className="py-3 font-mono text-slate-300">
                      <span className="group-hover:text-emerald-400 transition">
                        {(req.trace_id || req.request_id)?.slice(0, 16)}...
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-md font-mono bg-slate-900 border border-slate-800 text-slate-200">
                        {req.model}
                      </span>
                    </td>
                    <td className="py-3 font-mono font-semibold">
                      <span
                        className={
                          isSlow
                            ? 'text-rose-400'
                            : isFast
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                        }
                      >
                        {req.latency_ms ? `${Math.round(req.latency_ms)}ms` : '-'}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-slate-300">
                      {(req.tokens_in || 0) + (req.tokens_out || 0)}
                    </td>
                    <td className="py-3 font-mono text-slate-300">
                      ${(req.cost || 0).toFixed(5)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTrace(req.trace_id || req.request_id);
                        }}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-slate-950 transition text-[11px] font-semibold"
                      >
                        <span>Trace</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
