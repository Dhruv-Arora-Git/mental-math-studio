import React, { useState } from 'react';
import {
  Play,
  Sliders,
  AlertTriangle,
  Hash,
  Calculator,
  Plus,
  Minus,
  X as MulIcon,
  Divide,
  Binary,
  Sigma,
  Bookmark,
  ChevronRight,
  Crosshair,
} from 'lucide-react';
import { CategoryId, SessionConfig, SessionRecord } from '../../types';
import { AnalyticsService } from '../../core/analytics/stats';
import { StorageService, BUILT_IN_PRESETS } from '../../core/storage/db';
import { CategoryConfigModal } from '../categories/configs/CategoryConfigModal';

interface DashboardViewProps {
  onStartSession: (config: SessionConfig) => void;
  onNavigate: (view: any) => void;
  onInspectSession: (record: SessionRecord) => void;
}

const SECTORS: Array<{
  id: CategoryId;
  code: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'tables', code: 'SEC-01', title: 'Times Tables', desc: 'Single/multi table · Dodge & Reverse', icon: Hash },
  { id: 'squares_cubes', code: 'SEC-02', title: 'Squares & Cubes', desc: 'Direct powers & exact integer roots', icon: Calculator },
  { id: 'addition', code: 'SEC-03', title: 'Addition', desc: '2–5 operands · Carry intensity', icon: Plus },
  { id: 'subtraction', code: 'SEC-04', title: 'Subtraction', desc: 'Borrow control · Positive or signed', icon: Minus },
  { id: 'multiplication', code: 'SEC-05', title: 'Multiplication', desc: '1×1 up to 3×3 · Fixed multipliers', icon: MulIcon },
  { id: 'division', code: 'SEC-06', title: 'Division', desc: 'Exact integer or decimal precision', icon: Divide },
  { id: 'logarithms', code: 'SEC-07', title: 'Logarithms', desc: 'Evaluation, log laws & change of base', icon: Binary },
  { id: 'exponentials', code: 'SEC-08', title: 'Exponentials (e)', desc: 'Natural logs ln(eⁿ) & inverse e^(ln x)', icon: Sigma },
  { id: 'formulas', code: 'SEC-09', title: 'Formula Shortcuts', desc: 'Identities, base-100 & percentages', icon: Bookmark },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onStartSession,
  onNavigate,
  onInspectSession,
}) => {
  const [selectedSector, setSelectedSector] = useState<CategoryId | null>(null);

  const sessions = StorageService.getSessions();
  const settings = StorageService.getSettings();
  const dailyCount = StorageService.getDailyCount();
  const overallStats = AnalyticsService.calculateOverallStats(sessions);
  const breakdown = AnalyticsService.calculateCategoryBreakdown(sessions);
  const weakAreas = AnalyticsService.detectWeakAreas(sessions);
  const recentMistakes = AnalyticsService.extractRecentMistakes(sessions);

  const lastSession = sessions.length > 0 ? sessions[0] : null;
  const goalTarget = settings.dailyGoalQuestions || 50;

  const handleQuickResumeLast = () => {
    if (lastSession) {
      onStartSession(lastSession.config);
    } else {
      onStartSession(BUILT_IN_PRESETS[0].config);
    }
  };

  const handleQuickAtcDrill = () => {
    onStartSession(BUILT_IN_PRESETS[1].config);
  };

  const handleQuickReviewMistakes = () => {
    if (recentMistakes.length === 0) return;
    const mistakeSlice = recentMistakes.slice(0, 15);
    const config: SessionConfig = {
      id: `session_mistake_review_${Date.now()}`,
      name: `Mistake Drill (${mistakeSlice.length} Qs)`,
      categoryId: mistakeSlice[0].categoryId,
      timerMode: 'stopwatch',
      sessionDurationSeconds: 60,
      targetQuestionCount: mistakeSlice.length,
      perQuestionTimerSeconds: 0,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 150,
      categoryConfig: {},
      fixedQuestions: mistakeSlice,
    };
    onStartSession(config);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-7 animate-fade-in">
      {/* Compact HUD Telemetry + Quick Sortie Bar */}
      <section className="rounded-2xl bg-bg-surface border border-border-subtle p-5 atc-grid-bg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left: Clean Inline Telemetry */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-[11px] font-mono uppercase tracking-widest text-cyan-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>ATC Flight Deck · Ready for Departure</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              <div>
                <div className="text-xs font-mono text-slate-400 uppercase">Daily Quota</div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-slate-100">
                  {dailyCount}<span className="text-base font-normal text-slate-400">/{goalTarget}</span>
                </div>
              </div>
              <div className="h-8 w-px bg-border-subtle hidden sm:block" />
              <div>
                <div className="text-xs font-mono text-slate-400 uppercase">Accuracy</div>
                <div className={`text-2xl sm:text-3xl font-mono font-bold ${
                  overallStats.overallAccuracy >= 90 ? 'text-emerald-400' : 'text-amber-400'
                }`}>
                  {overallStats.overallAccuracy}%
                </div>
              </div>
              <div className="h-8 w-px bg-border-subtle hidden sm:block" />
              <div>
                <div className="text-xs font-mono text-slate-400 uppercase">Avg Pace</div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-cyan-300">
                  {(overallStats.averageResponseTimeMs / 1000).toFixed(2)}s
                </div>
              </div>
              <div className="h-8 w-px bg-border-subtle hidden sm:block" />
              <div>
                <div className="text-xs font-mono text-slate-400 uppercase">Streak</div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-slate-100">
                  {overallStats.currentStreak}
                  <span className="text-sm font-normal text-slate-400 ml-1.5">(Best {overallStats.longestStreak})</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Clean Quick-Launch Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleQuickResumeLast}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs sm:text-sm transition shadow-lg shadow-cyan-500/15"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>{lastSession ? `Repeat: ${lastSession.config.name}` : 'Start Warmup'}</span>
            </button>

            <button
              onClick={handleQuickAtcDrill}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-bg-elevated hover:bg-slate-800 border border-border-subtle hover:border-cyan-500/40 text-slate-200 font-medium text-xs sm:text-sm transition"
            >
              <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
              <span>ATC 60s</span>
            </button>

            {recentMistakes.length > 0 && (
              <button
                onClick={handleQuickReviewMistakes}
                className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-medium text-xs sm:text-sm transition"
              >
                <span>Fix Mistakes ({recentMistakes.length})</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Weak Sector Notice (Compact single strip if needed) */}
      {weakAreas.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-amber-500/5 border border-amber-500/25 text-xs">
          <div className="flex items-center space-x-2 text-amber-300 font-mono">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>
              Attention needed:{' '}
              {weakAreas.map((w) => `${w.title} (${w.accuracy}%)`).join(' · ')}
            </span>
          </div>
          <button
            onClick={() => setSelectedSector(weakAreas[0].category)}
            className="text-cyan-400 hover:text-cyan-300 font-mono font-medium"
          >
            Train {weakAreas[0].title} →
          </button>
        </div>
      )}

      {/* Primary Training Sectors */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400">
            Select Sector to Train
          </h2>
          <button
            onClick={() => onNavigate('mixed')}
            className="flex items-center space-x-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Custom Mixed Builder →</span>
          </button>
        </div>

        {/* Clean 3x3 ATC Sector Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SECTORS.map((sec) => {
            const Icon = sec.icon;
            const stat = breakdown[sec.id];
            return (
              <button
                key={sec.id}
                onClick={() => setSelectedSector(sec.id)}
                className="group text-left p-5 rounded-xl bg-bg-surface border border-border-subtle hover:border-cyan-500/40 hover:bg-bg-elevated/60 transition-all flex flex-col justify-between min-h-[120px]"
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono text-cyan-400/90 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                      {sec.code}
                    </span>
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-cyan-300 transition" />
                  </div>

                  {stat && stat.totalQuestions > 0 ? (
                    <span className="text-xs font-mono text-slate-300">
                      <span className={stat.accuracy >= 90 ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                        {stat.accuracy}%
                      </span>
                      {' · '}
                      {(stat.avgSpeedMs / 1000).toFixed(1)}s
                    </span>
                  ) : (
                    <span className="text-xs font-mono text-slate-500 group-hover:text-cyan-400/80 transition">
                      READY
                    </span>
                  )}
                </div>

                <div className="mt-3.5 flex items-end justify-between">
                  <div>
                    <div className="text-base font-semibold text-slate-100 group-hover:text-white">
                      {sec.title}
                    </div>
                    <div className="text-sm text-slate-300/90 mt-0.5">
                      {sec.desc}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition shrink-0 ml-2" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Sleek Mixed, Memory, Trigonometry & Calculus Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={() => onNavigate('mixed')}
            className="w-full p-4 rounded-xl bg-bg-surface border border-border-subtle hover:border-cyan-500/40 hover:bg-bg-elevated/60 transition flex items-center justify-between text-left group"
          >
            <div className="flex items-center space-x-3">
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded">
                MIX-00
              </span>
              <div>
                <div className="text-base font-semibold text-slate-100 group-hover:text-cyan-300 transition">
                  Mixed Sortie Builder
                </div>
                <div className="text-sm text-slate-300/90">
                  Combine any sectors with custom % weights &amp; rules
                </div>
              </div>
            </div>
            <span className="text-sm font-mono text-cyan-400 group-hover:translate-x-0.5 transition shrink-0 ml-2">
              Open →
            </span>
          </button>

          <button
            onClick={() => onNavigate('memory')}
            className="w-full p-4 rounded-xl bg-bg-surface border border-border-subtle hover:border-cyan-500/40 hover:bg-bg-elevated/60 transition flex items-center justify-between text-left group"
          >
            <div className="flex items-center space-x-3">
              <span className="text-xs font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-2.5 py-1 rounded">
                MEM-00
              </span>
              <div>
                <div className="text-base font-semibold text-slate-100 group-hover:text-cyan-300 transition">
                  Memory Vault &amp; Tricks
                </div>
                <div className="text-sm text-slate-300/90">
                  Tables, Squares, Cubes, Blindfold Recall &amp; Speed Hacks
                </div>
              </div>
            </div>
            <span className="text-sm font-mono text-cyan-400 group-hover:translate-x-0.5 transition shrink-0 ml-2">
              Study →
            </span>
          </button>

          <button
            onClick={() => onNavigate('trigonometry')}
            className="w-full p-4 rounded-xl bg-bg-surface border border-border-subtle hover:border-cyan-500/40 hover:bg-bg-elevated/60 transition flex items-center justify-between text-left group"
          >
            <div className="flex items-center space-x-3">
              <span className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded">
                TRIG-00
              </span>
              <div>
                <div className="text-base font-semibold text-slate-100 group-hover:text-cyan-300 transition">
                  Trigonometry ATC
                </div>
                <div className="text-sm text-slate-300/90">
                  10 PDF Modules, Tables &amp; 24 Solved Examples
                </div>
              </div>
            </div>
            <span className="text-sm font-mono text-cyan-400 group-hover:translate-x-0.5 transition shrink-0 ml-2">
              Study →
            </span>
          </button>

          <button
            onClick={() => onNavigate('calculus')}
            className="w-full p-4 rounded-xl bg-bg-surface border border-border-subtle hover:border-cyan-500/40 hover:bg-bg-elevated/60 transition flex items-center justify-between text-left group"
          >
            <div className="flex items-center space-x-3">
              <span className="text-xs font-mono text-violet-300 bg-violet-500/10 border border-violet-500/25 px-2.5 py-1 rounded">
                CALC-00
              </span>
              <div>
                <div className="text-base font-semibold text-slate-100 group-hover:text-cyan-300 transition">
                  Calculus ATC
                </div>
                <div className="text-sm text-slate-300/90">
                  Limits, Continuity, Differentiation &amp; Integration
                </div>
              </div>
            </div>
            <span className="text-sm font-mono text-cyan-400 group-hover:translate-x-0.5 transition shrink-0 ml-2">
              Study →
            </span>
          </button>
        </div>
      </section>

      {/* Compact Recent Flights Strip */}
      {sessions.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400">
              Recent Flight Log
            </h2>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs font-mono text-slate-400 hover:text-cyan-300 transition"
            >
              Full Radar Log →
            </button>
          </div>

          <div className="rounded-xl bg-bg-surface border border-border-subtle divide-y divide-border-subtle/70">
            {sessions.slice(0, 3).map((s) => (
              <div
                key={s.id}
                onClick={() => onInspectSession(s)}
                className="px-4 py-3 flex items-center justify-between text-sm font-mono hover:bg-bg-elevated/50 cursor-pointer transition"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    s.summary.accuracyPercentage >= 90 ? 'bg-emerald-400' : 'bg-amber-400'
                  }`} />
                  <span className="font-sans font-medium text-slate-200 truncate">
                    {s.config.name}
                  </span>
                  <span className="text-slate-500 hidden sm:inline">
                    {s.summary.totalQuestions} Qs
                  </span>
                </div>

                <div className="flex items-center space-x-4 shrink-0">
                  <span className={s.summary.accuracyPercentage >= 90 ? 'text-emerald-400' : 'text-amber-400'}>
                    {s.summary.accuracyPercentage}%
                  </span>
                  <span className="text-slate-400">
                    {(s.summary.averageResponseTimeMs / 1000).toFixed(2)}s
                  </span>
                  <span className="text-cyan-400">Inspect</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sector Config Modal */}
      {selectedSector && (
        <CategoryConfigModal
          categoryId={selectedSector}
          isOpen={true}
          onClose={() => setSelectedSector(null)}
          onStartSession={(cfg) => {
            setSelectedSector(null);
            onStartSession(cfg);
          }}
        />
      )}
    </div>
  );
};
