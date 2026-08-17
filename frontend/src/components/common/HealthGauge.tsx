import React from 'react';
import { Activity, ShieldCheck, AlertTriangle } from 'lucide-react';

interface HealthGaugeProps {
  score: number;
  grade: string;
  breakdown: {
    latency_score: number;
    error_score: number;
    quality_score: number;
    infra_score: number;
  };
}

export const HealthGauge: React.FC<HealthGaugeProps> = ({ score, grade, breakdown }) => {
  // Determine color based on score
  const getColor = (s: number) => {
    if (s >= 85) return 'text-emerald-400 stroke-emerald-500';
    if (s >= 70) return 'text-amber-400 stroke-amber-500';
    return 'text-rose-500 stroke-rose-500';
  };

  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
      {/* Background Accent Glow */}
      <div className={`absolute -right-10 -top-10 w-36 h-36 rounded-full blur-3xl opacity-20 ${
        score >= 85 ? 'bg-emerald-500' : score >= 70 ? 'bg-amber-500' : 'bg-rose-500'
      }`} />

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">AI Composite Health</h3>
            <p className="text-xs text-slate-400">Weighted SLA, Errors, Quality & Infra</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${
          score >= 85
            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
            : score >= 70
            ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
            : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
        }`}>
          Grade: {grade}
        </span>
      </div>

      <div className="flex items-center justify-around my-2">
        {/* Animated Radial Meter */}
        <div className="relative flex items-center justify-center w-28 h-28">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              className="stroke-slate-800"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              className={`${getColor(score)} transition-all duration-1000 ease-out`}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-2xl font-black tracking-tight text-white">{Math.round(score)}%</span>
            <span className="text-[10px] uppercase font-semibold text-slate-400">Score</span>
          </div>
        </div>

        {/* Score Breakdown Bar Indicators */}
        <div className="flex flex-col space-y-2 text-xs w-48">
          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Latency SLA (35%)</span>
              <span className="font-mono text-emerald-400">{breakdown?.latency_score ?? 100}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: `${breakdown?.latency_score ?? 100}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Error Free (35%)</span>
              <span className="font-mono text-cyan-400">{breakdown?.error_score ?? 100}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div className="bg-cyan-400 h-1.5 rounded-full" style={{ width: `${breakdown?.error_score ?? 100}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Model Quality (20%)</span>
              <span className="font-mono text-purple-400">{breakdown?.quality_score ?? 95}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div className="bg-purple-400 h-1.5 rounded-full" style={{ width: `${breakdown?.quality_score ?? 95}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
