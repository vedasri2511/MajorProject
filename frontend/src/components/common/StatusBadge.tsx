import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const norm = (status || 'UNKNOWN').toUpperCase();

  let styles = 'bg-slate-800 text-slate-300 border-slate-700';

  if (norm === 'SUCCESS' || norm === 'OK' || norm === 'HEALTHY' || norm === 'CONNECTED' || norm === 'ACTIVE') {
    styles = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
  } else if (norm === 'WARNING' || norm === 'DEGRADED' || norm === 'FALLBACK_IN_MEMORY') {
    styles = 'bg-amber-500/10 text-amber-300 border-amber-500/30';
  } else if (norm === 'ERROR' || norm === 'CRITICAL' || norm === 'TIMEOUT' || norm === 'FAILED') {
    styles = 'bg-rose-500/10 text-rose-300 border-rose-500/30 animate-pulse';
  }

  const padding = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span className={`inline-flex items-center space-x-1.5 font-semibold font-mono rounded-full border ${padding} ${styles}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      <span>{norm}</span>
    </span>
  );
};
