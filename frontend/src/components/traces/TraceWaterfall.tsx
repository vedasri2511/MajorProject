import React, { useState } from 'react';
import { Clock, Info, CheckCircle2, AlertCircle, Cpu, Database, Shield, Zap, Sparkles } from 'lucide-react';
import { SpanData, RequestLogData } from '../../types';
import { SpanDetailModal } from './SpanDetailModal';
import { StatusBadge } from '../common/StatusBadge';

interface TraceWaterfallProps {
  traceId: string;
  request: RequestLogData | null;
  spans: SpanData[];
  totalDurationMs: number;
}

export const TraceWaterfall: React.FC<TraceWaterfallProps> = ({
  traceId,
  request,
  spans,
  totalDurationMs,
}) => {
  const [selectedSpan, setSelectedSpan] = useState<SpanData | null>(null);

  const getServiceIcon = (op: string) => {
    if (op.includes('guardrail')) return Shield;
    if (op.includes('embedding')) return Sparkles;
    if (op.includes('retriever')) return Database;
    if (op.includes('llm')) return Cpu;
    if (op.includes('tool')) return Zap;
    return Info;
  };

  const getBarColor = (op: string, status: string) => {
    if (status === 'ERROR') return 'bg-rose-500 shadow-rose-500/50';
    if (op.includes('retriever')) return 'bg-amber-400 shadow-amber-400/30';
    if (op.includes('llm')) return 'bg-emerald-400 shadow-emerald-400/30';
    if (op.includes('embedding')) return 'bg-cyan-400 shadow-cyan-400/30';
    if (op.includes('guardrail')) return 'bg-purple-400 shadow-purple-400/30';
    return 'bg-blue-400 shadow-blue-400/30';
  };

  const totalTime = Math.max(totalDurationMs, 100);

  // Compute accumulated offsets for sequential waterfall rendering
  let currentOffset = 0;
  const renderedSpans = spans.map((span) => {
    const startPercent = (currentOffset / totalTime) * 100;
    const widthPercent = Math.max((span.duration_ms / totalTime) * 100, 3);
    currentOffset += span.duration_ms;
    return { ...span, startPercent, widthPercent };
  });

  return (
    <div className="glass-panel rounded-2xl p-6 space-y-6">
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold uppercase text-slate-400">Trace Waterfall</span>
            <StatusBadge status={request?.status || (spans.some(s => s.status_code === 'ERROR') ? 'ERROR' : 'SUCCESS')} />
          </div>
          <h2 className="text-lg font-bold font-mono text-emerald-400 mt-1">{traceId}</h2>
          {request?.prompt_text && (
            <p className="text-xs text-slate-300 mt-1 max-w-2xl truncate">
              <span className="text-slate-500">Prompt:</span> "{request.prompt_text}"
            </p>
          )}
        </div>

        <div className="flex items-center space-x-6 text-xs font-mono">
          <div>
            <span className="text-slate-500 block text-[10px]">TOTAL DURATION</span>
            <span className="text-white font-bold text-sm">{Math.round(totalDurationMs)} ms</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px]">TOTAL SPANS</span>
            <span className="text-white font-bold text-sm">{spans.length}</span>
          </div>
          {request?.model && (
            <div>
              <span className="text-slate-500 block text-[10px]">MODEL</span>
              <span className="text-emerald-400 font-bold text-sm">{request.model}</span>
            </div>
          )}
        </div>
      </div>

      {/* Timeline Ruler */}
      <div className="space-y-1">
        <div className="flex justify-between text-[10px] font-mono text-slate-500 px-4">
          <span>0ms</span>
          <span>{Math.round(totalTime * 0.25)}ms</span>
          <span>{Math.round(totalTime * 0.50)}ms</span>
          <span>{Math.round(totalTime * 0.75)}ms</span>
          <span>{Math.round(totalTime)}ms</span>
        </div>
        <div className="h-1 w-full bg-slate-800/80 rounded-full" />
      </div>

      {/* Waterfall Rows */}
      <div className="space-y-2.5">
        {renderedSpans.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs font-mono">
            No spans recorded for this trace.
          </div>
        ) : (
          renderedSpans.map((span) => {
            const Icon = getServiceIcon(span.operation);
            const barColor = getBarColor(span.operation, span.status_code);

            return (
              <div
                key={span.span_id}
                onClick={() => setSelectedSpan(span)}
                className="group relative flex flex-col md:flex-row md:items-center justify-between p-3 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-emerald-500/30 transition cursor-pointer"
              >
                {/* Left: Operation & Service Name */}
                <div className="w-full md:w-64 shrink-0 flex items-center space-x-3 mb-2 md:mb-0">
                  <div className="p-1.5 rounded-lg bg-slate-800 text-slate-300 group-hover:text-emerald-400 transition">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-slate-200 font-mono group-hover:text-emerald-400 transition truncate">
                      {span.operation}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      {span.service_name}
                    </div>
                  </div>
                </div>

                {/* Center: Gantt Horizontal Bar */}
                <div className="flex-1 mx-4 relative h-6 bg-slate-950/60 rounded-md overflow-hidden flex items-center px-1">
                  <div
                    className={`h-4 rounded transition-all shadow-sm ${barColor}`}
                    style={{
                      marginLeft: `${span.startPercent}%`,
                      width: `${span.widthPercent}%`,
                    }}
                  />
                </div>

                {/* Right: Duration & Status */}
                <div className="w-full md:w-32 shrink-0 flex items-center justify-end space-x-3 text-xs font-mono">
                  <span className="font-semibold text-slate-200">{span.duration_ms}ms</span>
                  {span.status_code === 'OK' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Span Details Modal */}
      <SpanDetailModal span={selectedSpan} onClose={() => setSelectedSpan(null)} />
    </div>
  );
};
