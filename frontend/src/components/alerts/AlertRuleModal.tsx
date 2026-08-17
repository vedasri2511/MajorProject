import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { api } from '../../services/api';

interface AlertRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRuleCreated: () => void;
}

export const AlertRuleModal: React.FC<AlertRuleModalProps> = ({
  isOpen,
  onClose,
  onRuleCreated,
}) => {
  const [name, setName] = useState('');
  const [metricName, setMetricName] = useState('latency_p95');
  const [operator, setOperator] = useState('>');
  const [threshold, setThreshold] = useState(1500);
  const [severity, setSeverity] = useState('CRITICAL');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await api.createAlert({
        name,
        metric_name: metricName,
        operator,
        threshold: Number(threshold),
        severity,
      });
      onRuleCreated();
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-base font-bold text-white mb-1">Create Observability Alert Rule</h3>
        <p className="text-xs text-slate-400 mb-4">Set threshold conditions to flag SLA breaches and failures.</p>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Rule Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Pinecone Retrieval High Latency"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-emerald-500 font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Metric</label>
              <select
                value={metricName}
                onChange={(e) => setMetricName(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-emerald-500 font-mono"
              >
                <option value="latency_p95">latency_p95 (ms)</option>
                <option value="error_rate">error_rate (ratio)</option>
                <option value="gpu_utilization">gpu_utilization (ratio)</option>
                <option value="quality_score">quality_score (ratio)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Operator</label>
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-emerald-500 font-mono"
              >
                <option value=">">&gt; (Greater than)</option>
                <option value=">=">&gt;= (Greater or equal)</option>
                <option value="<">&lt; (Less than)</option>
                <option value="<=">&lt;= (Less or equal)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Threshold Value</label>
              <input
                type="number"
                step="any"
                required
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-white focus:outline-none focus:border-emerald-500 font-mono"
              >
                <option value="CRITICAL">CRITICAL</option>
                <option value="WARNING">WARNING</option>
                <option value="INFO">INFO</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-md"
            >
              {loading ? 'Creating...' : 'Save Alert Rule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
