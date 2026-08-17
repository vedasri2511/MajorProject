import React from 'react';
import { X, ShieldAlert, Cpu, Wrench, Activity } from 'lucide-react';
import { IncidentReportData } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface RCAModalProps {
  incident: IncidentReportData | null;
  onClose: () => void;
}

export const RCAModal: React.FC<RCAModalProps> = ({ incident, onClose }) => {
  if (!incident) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-panel border border-slate-700 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-white">{incident.title}</h3>
              <StatusBadge status={incident.severity} size="sm" />
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Service: <span className="text-emerald-400">{incident.affected_service}</span> • Timestamp: {new Date(incident.timestamp).toLocaleTimeString()}
            </p>
          </div>
        </div>

        {/* Diagnostics Body */}
        <div className="space-y-4 text-xs">
          {/* Root Cause Summary */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-1.5 flex items-center space-x-1.5">
              <Activity className="w-3.5 h-3.5 text-rose-400" />
              <span>Root Cause Diagnosis</span>
            </h4>
            <p className="text-slate-300 leading-relaxed font-sans">
              {incident.root_cause_summary}
            </p>
          </div>

          {/* Recommended Remediation Action */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
            <h4 className="font-bold text-emerald-300 uppercase tracking-wider text-[11px] mb-1.5 flex items-center space-x-1.5">
              <Wrench className="w-3.5 h-3.5 text-emerald-400" />
              <span>Recommended Operator Action</span>
            </h4>
            <div className="text-emerald-200/90 leading-relaxed whitespace-pre-wrap font-sans">
              {incident.recommended_action}
            </div>
          </div>

          {/* Metrics Snapshot */}
          <div>
            <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[11px] mb-2">
              Telemetry Snapshot at Incident Trigger
            </h4>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300">
              <pre>{JSON.stringify(incident.metrics_snapshot, null, 2)}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
