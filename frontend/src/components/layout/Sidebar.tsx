import React from 'react';
import {
  LayoutDashboard,
  GitMerge,
  FileText,
  Cpu,
  Layers,
  AlertTriangle,
  PlaySquare
} from 'lucide-react';

export type ActiveTab = 'overview' | 'traces' | 'logs' | 'infra' | 'comparison' | 'alerts';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  activeAlertCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  activeAlertCount,
}) => {
  const navItems = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'traces', label: 'Trace Waterfall (OTel)', icon: GitMerge },
    { id: 'logs', label: 'AI Prompt & Logs Explorer', icon: FileText },
    { id: 'infra', label: 'Host & GPU Telemetry', icon: Cpu },
    { id: 'comparison', label: 'Model Comparison Sandbox', icon: Layers },
    { id: 'alerts', label: 'Alerts & Incident RCA', icon: AlertTriangle, badge: activeAlertCount > 0 ? activeAlertCount : undefined },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-950/40 p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Observability Views
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id as ActiveTab)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                isActive
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tech Stack Footer Badge */}
      <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
        <div className="font-semibold text-slate-300">Active Pipeline Spine:</div>
        <div className="font-mono text-[10px] text-emerald-400">FastAPI • Kafka • OTel • Postgres</div>
      </div>
    </aside>
  );
};
