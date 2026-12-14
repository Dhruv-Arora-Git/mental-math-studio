import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border-subtle/60 py-3 px-4 sm:px-6 bg-bg-base text-slate-500 text-[11px] font-mono mt-auto">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center space-x-3 text-slate-500">
          <span>[ENTER] Submit</span>
          <span>·</span>
          <span>[ESC] Hold</span>
          <span>·</span>
          <span>[Z] Zen</span>
        </div>

        <div className="flex items-center space-x-2 text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
          <span>LOCAL ENGINE · ZERO LATENCY</span>
        </div>
      </div>
    </footer>
  );
};
