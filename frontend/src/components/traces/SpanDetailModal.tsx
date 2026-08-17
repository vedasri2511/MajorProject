import React from 'react';
import { X, Clock, Database, Layers, CheckCircle2, AlertCircle } from 'lucide-react';
import { SpanData } from '../../types';

interface SpanDetailModalProps {
  span: SpanData | null;
  onClose: () => void;
}

export const SpanDetailModal: React.FC<SpanDetailModalProps> = ({ span, onClose }) => {
  if (!span) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel border border-slate-700 rounded-2xl w-full max-w-xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className={`p-2.5 rounded-xl border ${
            span.status_code === 'OK'
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
          }`}>
            {span.status_code === 'OK' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-base font-bold text-white font-mono">{span.operation}</h3>
            <p className="text-xs text-slate-400">Service: <span className="text-emerald-400 font-mono">{span.service_name}</span></p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase">Duration</span>
            <span className="text-emerald-400 font-bold text-sm">{span.duration_ms} ms</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase">Span ID</span>
            <span className="text-slate-300 font-bold text-xs truncate block">{span.span_id}</span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            OpenTelemetry Attributes & Metadata
          </h4>
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 max-h-60 overflow-y-auto">
            <pre className="text-xs font-mono text-emerald-300/90 whitespace-pre-wrap">
              {JSON.stringify(span.attributes, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
