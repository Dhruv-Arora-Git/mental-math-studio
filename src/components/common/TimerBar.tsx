import React from 'react';

interface TimerBarProps {
  totalMs: number;
  remainingMs: number;
  label?: string;
}

export const TimerBar: React.FC<TimerBarProps> = ({ totalMs, remainingMs, label }) => {
  if (totalMs <= 0) return null;

  const pct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const isUrgent = pct < 25;

  return (
    <div className="w-full max-w-md mx-auto my-2">
      {label && (
        <div className="flex justify-between items-center text-xs font-mono text-slate-400 mb-1">
          <span>{label}</span>
          <span>{(remainingMs / 1000).toFixed(1)}s</span>
        </div>
      )}
      <div className="w-full h-1 bg-slate-800/90 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-75 ${
            isUrgent ? 'bg-rose-500' : 'bg-cyan-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
