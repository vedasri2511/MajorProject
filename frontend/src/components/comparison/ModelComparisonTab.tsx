import React, { useState } from 'react';
import { Play, Sparkles, Clock, Coins, Layers, CheckCircle2, Copy } from 'lucide-react';
import { api } from '../../services/api';
import { ModelCompareResponseData } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

const PRESET_PROMPTS = [
  'Explain the difference between dense retrieval and sparse BM25 indexing in hybrid RAG systems.',
  'Write a Python decorator that measures execution time and emits OpenTelemetry trace spans.',
  'What are the key trade-offs between Quantized 4-bit LLMs vs FP16 in terms of throughput and perplexity?',
];

export const ModelComparisonTab: React.FC = () => {
  const [prompt, setPrompt] = useState(PRESET_PROMPTS[0]);
  const [selectedModels, setSelectedModels] = useState<string[]>([
    'llama-3-8b',
    'gpt-4o',
    'mistral-7b',
  ]);
  const [loading, setLoading] = useState(false);
  const [comparisonData, setComparisonData] = useState<ModelCompareResponseData | null>(null);

  const availableModels = [
    { id: 'llama-3-8b', label: 'Meta Llama 3 8B (Local/OSS)', type: 'OSS' },
    { id: 'gpt-4o', label: 'OpenAI GPT-4o (Remote)', type: 'Proprietary' },
    { id: 'mistral-7b', label: 'Mistral 7B Instruct (Local/OSS)', type: 'OSS' },
    { id: 'claude-3-5-sonnet', label: 'Anthropic Claude 3.5 (Remote)', type: 'Proprietary' },
  ];

  const handleToggleModel = (modelId: string) => {
    if (selectedModels.includes(modelId)) {
      if (selectedModels.length > 1) {
        setSelectedModels(selectedModels.filter((m) => m !== modelId));
      }
    } else {
      setSelectedModels([...selectedModels, modelId]);
    }
  };

  const handleRunComparison = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await api.compareModels(prompt, selectedModels);
      setComparisonData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration Header */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Model Comparison Sandbox</h2>
            <p className="text-xs text-slate-400">Run prompts side-by-side to evaluate latency, cost, and output consistency</p>
          </div>
        </div>

        {/* Prompt Input */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1.5">
            Test Prompt
          </label>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type your evaluation prompt..."
            className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 font-sans transition"
          />
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">Presets:</span>
          {PRESET_PROMPTS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => setPrompt(p)}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-[11px] truncate max-w-xs transition"
            >
              Preset {idx + 1}
            </button>
          ))}
        </div>

        {/* Model Checkboxes & Run Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Select Models:</span>
            {availableModels.map((m) => {
              const isChecked = selectedModels.includes(m.id);
              return (
                <button
                  key={m.id}
                  onClick={() => handleToggleModel(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition border ${
                    isChecked
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {m.id}
                </button>
              );
            })}
          </div>

          <button
            onClick={handleRunComparison}
            disabled={loading}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 transition disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loading ? 'Evaluating Models...' : 'Run Side-by-Side Benchmark'}</span>
          </button>
        </div>
      </div>

      {/* Comparison Results Grid */}
      {comparisonData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
          {comparisonData.results.map((res) => {
            return (
              <div
                key={res.model}
                className="glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-4 border-t-2 border-t-purple-500"
              >
                <div>
                  {/* Model Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <span className="font-mono text-sm font-bold text-white">{res.model}</span>
                    <StatusBadge status={res.status} size="sm" />
                  </div>

                  {/* Metrics Row */}
                  <div className="grid grid-cols-3 gap-2 my-3 text-xs font-mono">
                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                      <span className="text-slate-500 block text-[10px]">LATENCY</span>
                      <span className="text-emerald-400 font-bold">{Math.round(res.latency_ms)} ms</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                      <span className="text-slate-500 block text-[10px]">TOKENS</span>
                      <span className="text-cyan-400 font-bold">{res.tokens_in + res.tokens_out}</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                      <span className="text-slate-500 block text-[10px]">EST. COST</span>
                      <span className="text-purple-400 font-bold">${res.cost_usd.toFixed(5)}</span>
                    </div>
                  </div>

                  {/* Response Text Box */}
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      Output Response
                    </span>
                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap font-sans">
                      {res.response}
                    </div>
                  </div>
                </div>

                {/* Similarity Score footer */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span>Semantic Alignment:</span>
                  <span className="text-purple-300 font-bold">{Math.round(res.similarity_score * 100)}% Match</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
