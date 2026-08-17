import React, { useState, useEffect } from 'react';
import { Search, Filter, ArrowUpRight, MessageSquare, Sparkles, Hash, Coins } from 'lucide-react';
import { api } from '../../services/api';
import { RequestLogData } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface PromptLogsTabProps {
  onSelectTrace: (traceId: string) => void;
}

export const PromptLogsTab: React.FC<PromptLogsTabProps> = ({ onSelectTrace }) => {
  const [logs, setLogs] = useState<RequestLogData[]>([]);
  const [selectedLog, setSelectedLog] = useState<RequestLogData | null>(null);
  const [modelFilter, setModelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await api.getPrompts({
        model: modelFilter || undefined,
        status: statusFilter || undefined,
        search: searchQuery || undefined,
        limit: 50,
      });
      setLogs(data);
      if (data.length > 0 && !selectedLog) {
        setSelectedLog(data[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [modelFilter, statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs();
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <form onSubmit={handleSearch} className="flex-1 min-w-[280px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search prompt content, responses, or error messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
          />
        </form>

        <div className="flex items-center space-x-3 text-xs">
          {/* Model Filter */}
          <select
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
          >
            <option value="">All Models</option>
            <option value="llama-3-8b">Llama 3 8B</option>
            <option value="gpt-4o">GPT-4o</option>
            <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
            <option value="mistral-7b">Mistral 7B</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
          >
            <option value="">All Statuses</option>
            <option value="SUCCESS">Success Only</option>
            <option value="ERROR">Errors Only</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Log List & Full Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Logs List Table */}
        <div className="lg:col-span-6 glass-panel rounded-2xl p-4 overflow-hidden">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Indexed Prompt Logs ({logs.length})
          </div>

          <div className="space-y-2 max-h-[650px] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs">
                No logs match your filter query.
              </div>
            ) : (
              logs.map((log) => {
                const isSelected = selectedLog?.request_id === log.request_id;
                return (
                  <div
                    key={log.request_id}
                    onClick={() => setSelectedLog(log)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer text-xs space-y-2 ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                        : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {log.model}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                          {Math.round(log.latency_ms)}ms
                        </span>
                        <StatusBadge status={log.status} size="sm" />
                      </div>
                    </div>

                    <p className="text-slate-200 line-clamp-2 text-xs font-medium">
                      "{log.prompt_text}"
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-800/60">
                      <span>Tokens: {(log.tokens_in || 0) + (log.tokens_out || 0)}</span>
                      <span>Cost: ${(log.cost || 0).toFixed(5)}</span>
                      <span>{log.user_id || 'anonymous'}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Log Inspector Panel */}
        <div className="lg:col-span-6 glass-panel rounded-2xl p-6 flex flex-col justify-between">
          {selectedLog ? (
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold uppercase text-slate-400">Request Inspector</span>
                    <StatusBadge status={selectedLog.status} />
                  </div>
                  <h3 className="font-mono text-xs text-slate-400 mt-1 truncate">ID: {selectedLog.request_id}</h3>
                </div>

                <button
                  onClick={() => onSelectTrace(selectedLog.trace_id || selectedLog.request_id)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition"
                >
                  <span>Inspect Trace Waterfall</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* KPI Chips */}
              <div className="grid grid-cols-4 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">LATENCY</span>
                  <span className="text-emerald-400 font-bold">{Math.round(selectedLog.latency_ms)}ms</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">TOTAL TOKENS</span>
                  <span className="text-white font-bold">{selectedLog.tokens_in + selectedLog.tokens_out}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">EST. SPEND</span>
                  <span className="text-purple-400 font-bold">${selectedLog.cost.toFixed(5)}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">QUALITY SCORE</span>
                  <span className="text-cyan-400 font-bold">{Math.round(selectedLog.evaluation_score * 100)}%</span>
                </div>
              </div>

              {/* Prompt Text Box */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1.5 flex items-center space-x-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Input Prompt</span>
                </label>
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {selectedLog.prompt_text}
                </div>
              </div>

              {/* Response Text Box */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1.5 flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  <span>Model Completion Response</span>
                </label>
                {selectedLog.status === 'ERROR' ? (
                  <div className="bg-rose-950/30 border border-rose-500/30 p-3.5 rounded-xl text-xs text-rose-300 font-mono">
                    <p className="font-bold mb-1">Execution Error:</p>
                    {selectedLog.error_message || 'Timeout / Gateway Failure'}
                  </div>
                ) : (
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed max-h-56 overflow-y-auto whitespace-pre-wrap">
                    {selectedLog.response_text || 'No response generated.'}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              Select a prompt from the left column to inspect telemetry.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
