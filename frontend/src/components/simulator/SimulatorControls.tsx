import React, { useState, useEffect } from 'react';
import { Play, Square, Zap, AlertOctagon, Flame, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';

export const SimulatorControls: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('NORMAL');
  const [interval, setIntervalVal] = useState(2.0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getSimulatorStatus().then((res) => {
      setIsRunning(res.active);
      setMode(res.mode);
      setIntervalVal(res.interval_seconds);
    }).catch(console.error);
  }, []);

  const handleToggle = async () => {
    setLoading(true);
    try {
      if (isRunning) {
        await api.stopSimulator();
        setIsRunning(false);
      } else {
        await api.startSimulator(mode, interval);
        setIsRunning(true);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeMode = async (newMode: string) => {
    setMode(newMode);
    if (isRunning) {
      setLoading(true);
      try {
        await api.startSimulator(newMode, interval);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-4 mb-6 border border-emerald-500/20 shadow-lg shadow-emerald-500/5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Info */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-bold text-white">Live AI Workload Simulator</h3>
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                isRunning ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse' : 'bg-slate-800 text-slate-400'
              }`}>
                {isRunning ? 'TRANSMITTING' : 'IDLE'}
              </span>
            </div>
            <p className="text-xs text-slate-400">Inject multi-step RAG queries, simulated latency bottlenecks, or error storms</p>
          </div>
        </div>

        {/* Middle: Mode Selectors */}
        <div className="flex items-center space-x-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => handleChangeMode('NORMAL')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition ${
              mode === 'NORMAL' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Normal</span>
          </button>

          <button
            onClick={() => handleChangeMode('LATENCY_SPIKE')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition ${
              mode === 'LATENCY_SPIKE' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Latency Spike</span>
          </button>

          <button
            onClick={() => handleChangeMode('TOKEN_SURGE')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition ${
              mode === 'TOKEN_SURGE' ? 'bg-purple-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Token Blast</span>
          </button>

          <button
            onClick={() => handleChangeMode('ERROR_BURST')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold transition ${
              mode === 'ERROR_BURST' ? 'bg-rose-500 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>Error Burst</span>
          </button>
        </div>

        {/* Right: Start/Stop Button */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handleToggle}
            disabled={loading}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-md ${
              isRunning
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-emerald-500/20'
            }`}
          >
            {isRunning ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Traffic</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Traffic</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
