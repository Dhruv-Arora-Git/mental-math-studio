import React from 'react';
import {
  Radar,
  Compass,
  Sliders,
  Brain,
  Triangle,
  Sigma,
  Activity,
  Settings,
  Eye,
  EyeOff,
} from 'lucide-react';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: any) => void;
  zenMode: boolean;
  onToggleZen: () => void;
  dailyCount: number;
  dailyGoal: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  zenMode,
  onToggleZen,
  dailyCount,
  dailyGoal,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Control', icon: Compass },
    { id: 'memory', label: 'Memory Vault', icon: Brain },
    { id: 'trigonometry', label: 'Trigonometry', icon: Triangle },
    { id: 'calculus', label: 'Calculus', icon: Sigma },
    { id: 'mixed', label: 'Mixed', icon: Sliders },
    { id: 'analytics', label: 'Radar Log', icon: Activity },
  ];

  const goalPct = Math.min(100, Math.round((dailyCount / Math.max(1, dailyGoal)) * 100));

  return (
    <header className="border-b border-border-subtle bg-bg-surface/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* ATC Callsign Brand */}
        <button
          onClick={() => onNavigate('dashboard')}
          className="flex items-center space-x-2.5 text-left group"
        >
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition">
            <Radar className="w-5 h-5" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="font-semibold text-slate-100 tracking-tight text-base sm:text-lg">
              Mental Math
            </span>
            <span className="hidden sm:inline-block text-xs font-mono uppercase tracking-widest text-cyan-400/90">
              ATC
            </span>
          </div>
        </button>

        {/* Clean 4-Tab Navigation */}
        <nav className="hidden md:flex items-center bg-bg-base/70 p-1 rounded-xl border border-border-subtle">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-bg-elevated text-cyan-300 border border-cyan-500/25 shadow-sm'
                    : 'text-slate-300 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Utility Strip: Target, Zen, Settings */}
        <div className="flex items-center space-x-2.5">
          {/* Compact Daily Target */}
          <button
            onClick={() => onNavigate('analytics')}
            title={`Daily Target: ${dailyCount} / ${dailyGoal}`}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-bg-base/80 border border-border-subtle hover:border-slate-700 transition"
          >
            <span className={`w-2 h-2 rounded-full ${goalPct >= 100 ? 'bg-emerald-400' : 'bg-cyan-400'}`} />
            <span className="text-sm font-mono text-slate-300">
              <span className="text-slate-100 font-semibold">{dailyCount}</span>
              <span className="text-slate-400">/{dailyGoal}</span>
            </span>
          </button>

          {/* Zen Mode Toggle */}
          <button
            onClick={onToggleZen}
            title={zenMode ? 'Exit Zen Mode (Z)' : 'Zen Mode (Z)'}
            className={`p-2 sm:px-3 sm:py-1.5 rounded-lg border text-sm flex items-center space-x-1.5 transition ${
              zenMode
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'border-border-subtle bg-bg-base/80 text-slate-300 hover:text-white'
            }`}
          >
            {zenMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="hidden sm:inline font-mono text-xs">ZEN</span>
          </button>

          {/* Settings Gear */}
          <button
            onClick={() => onNavigate('settings')}
            title="Console Settings"
            className={`p-2 rounded-lg border transition ${
              currentView === 'settings'
                ? 'bg-bg-elevated border-cyan-500/40 text-cyan-300'
                : 'border-border-subtle bg-bg-base/80 text-slate-300 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Subnav */}
      <div className="md:hidden flex items-center justify-around border-t border-border-subtle py-2 bg-bg-surface px-2 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center space-x-1.5 py-1.5 px-2.5 rounded-lg text-xs ${
                isActive ? 'text-cyan-300 bg-bg-elevated font-medium' : 'text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
