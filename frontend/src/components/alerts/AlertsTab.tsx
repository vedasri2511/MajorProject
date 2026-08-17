import React, { useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Trash2,
  Activity,
  FileText,
  Wrench,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { AlertRuleData, IncidentReportData } from '../../types';
import { api } from '../../services/api';
import { StatusBadge } from '../common/StatusBadge';
import { AlertRuleModal } from './AlertRuleModal';
import { RCAModal } from './RCAModal';

interface AlertsTabProps {
  alerts: AlertRuleData[];
  incidents: IncidentReportData[];
  onRefresh: () => void;
}

export const AlertsTab: React.FC<AlertsTabProps> = ({ alerts, incidents, onRefresh }) => {
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<IncidentReportData | null>(null);
  const [rcaLoading, setRcaLoading] = useState(false);

  const handleDeleteRule = async (id: string) => {
    try {
      await api.deleteAlert(id);
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleGenerateManualRCA = async () => {
    setRcaLoading(true);
    try {
      const rep = await api.triggerRCA();
      setSelectedIncident(rep);
      onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setRcaLoading(false);
    }
  };

  const triggeredAlerts = alerts.filter((a) => a.is_triggered);

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="glass-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-bold text-white">Alert Rules & Incident Root Cause Analysis</h2>
            {triggeredAlerts.length > 0 && (
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse">
                {triggeredAlerts.length} Active SLA Breaches
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">Automated threshold triggers, anomaly detectors, and incident diagnostics</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleGenerateManualRCA}
            disabled={rcaLoading}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold transition"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>{rcaLoading ? 'Synthesizing...' : 'Generate AI RCA Report'}</span>
          </button>

          <button
            onClick={() => setIsRuleModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-md shadow-emerald-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>New Alert Rule</span>
          </button>
        </div>
      </div>

      {/* Grid: Left Alert Rules, Right Incident Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Alert Rules */}
        <div className="lg:col-span-6 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Alert Rules ({alerts.length})
            </h3>
          </div>

          <div className="space-y-3">
            {alerts.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs font-mono">
                No alert rules defined yet.
              </div>
            ) : (
              alerts.map((rule) => {
                return (
                  <div
                    key={rule.alert_id}
                    className={`p-4 rounded-xl border transition text-xs flex items-center justify-between ${
                      rule.is_triggered
                        ? 'bg-rose-950/20 border-rose-500/40 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-white text-sm">{rule.name}</span>
                        <StatusBadge status={rule.is_triggered ? rule.severity : 'NOMINAL'} size="sm" />
                      </div>
                      <div className="font-mono text-slate-400 text-[11px]">
                        Condition: <span className="text-emerald-400">{rule.metric_name}</span> {rule.operator} {rule.threshold}
                      </div>
                      {rule.last_triggered && (
                        <div className="text-[10px] text-slate-500 font-mono">
                          Last triggered: {new Date(rule.last_triggered).toLocaleTimeString()}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteRule(rule.alert_id)}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition"
                      title="Delete Rule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Synthesized Incident Reports */}
        <div className="lg:col-span-6 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              AI-Generated Incident Reports ({incidents.length})
            </h3>
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {incidents.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs font-mono">
                Zero active incidents recorded. System is operating nominally.
              </div>
            ) : (
              incidents.map((inc) => {
                return (
                  <div
                    key={inc.report_id}
                    onClick={() => setSelectedIncident(inc)}
                    className="p-4 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-purple-500/40 transition cursor-pointer text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">{inc.title}</span>
                      <StatusBadge status={inc.severity} size="sm" />
                    </div>

                    <p className="text-slate-300 text-xs line-clamp-2">
                      {inc.root_cause_summary}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-2 border-t border-slate-800/60">
                      <span>Service: {inc.affected_service}</span>
                      <span className="text-purple-400 font-bold">Click to view RCA & Remediation →</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AlertRuleModal
        isOpen={isRuleModalOpen}
        onClose={() => setIsRuleModalOpen(false)}
        onRuleCreated={onRefresh}
      />

      <RCAModal
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
      />
    </div>
  );
};
