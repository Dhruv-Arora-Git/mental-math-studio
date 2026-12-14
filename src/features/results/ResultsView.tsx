import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Settings2, 
  LayoutDashboard, 
  Zap, 
  Filter,
  Gauge
} from 'lucide-react';
import { SessionRecord, SessionConfig } from '../../types';
import { MathDisplay } from '../../components/common/MathDisplay';

interface ResultsViewProps {
  session: SessionRecord;
  onPlayAgain: () => void;
  onDrillMistakes: (mistakeSessionConfig: SessionConfig) => void;
  onChangeSettings: () => void;
  onGoDashboard: () => void;
}

export type SpeedTier = 'super_fast' | 'fast' | 'moderate' | 'slow' | 'super_slow';

export interface SpeedRating {
  tier: SpeedTier;
  label: string;
  badgeClass: string;
  dotColor: string;
  icon: string;
  description: string;
}

export function getSpeedRating(timeMs: number): SpeedRating {
  const sec = timeMs / 1000;
  if (sec < 1.5) {
    return {
      tier: 'super_fast',
      label: 'Super Fast',
      badgeClass: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 font-bold',
      dotColor: 'bg-emerald-400',
      icon: '⚡',
      description: '< 1.5s',
    };
  } else if (sec <= 2.5) {
    return {
      tier: 'fast',
      label: 'Fast',
      badgeClass: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300 font-semibold',
      dotColor: 'bg-cyan-400',
      icon: '🟢',
      description: '1.5s – 2.5s',
    };
  } else if (sec <= 4.0) {
    return {
      tier: 'moderate',
      label: 'Moderate',
      badgeClass: 'bg-sky-950/60 border-sky-500/40 text-sky-300',
      dotColor: 'bg-sky-400',
      icon: '🟡',
      description: '2.5s – 4.0s',
    };
  } else if (sec <= 6.0) {
    return {
      tier: 'slow',
      label: 'Slow',
      badgeClass: 'bg-amber-950/60 border-amber-500/40 text-amber-300 font-medium',
      dotColor: 'bg-amber-400',
      icon: '🟠',
      description: '4.0s – 6.0s',
    };
  } else {
    return {
      tier: 'super_slow',
      label: 'Super Slow',
      badgeClass: 'bg-rose-950/60 border-rose-500/40 text-rose-300 font-bold',
      dotColor: 'bg-rose-400',
      icon: '🔴',
      description: '> 6.0s',
    };
  }
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  session,
  onPlayAgain,
  onDrillMistakes,
  onChangeSettings,
  onGoDashboard,
}) => {
  const [filter, setFilter] = useState<'all' | SpeedTier | 'incorrect'>('all');

  const { summary, attempts } = session;
  const incorrectAttempts = attempts.filter((a) => !a.isCorrect);

  // Fallbacks for total elapsed time and streak (prevents 0.0s elapsed and 0 streak)
  const calculatedSumMs = attempts.reduce((acc, curr) => acc + curr.timeSpentMs, 0);
  const totalElapsedMs = session.totalDurationMs > 0 ? session.totalDurationMs : calculatedSumMs;
  const displayTotalTimeSec = (totalElapsedMs / 1000).toFixed(1);

  let calcMaxStreak = 0;
  let running = 0;
  for (const a of attempts) {
    if (a.isCorrect) {
      running++;
      if (running > calcMaxStreak) calcMaxStreak = running;
    } else {
      running = 0;
    }
  }
  const displayStreak = Math.max(summary.longestStreak || 0, calcMaxStreak);

  // Speed statistics
  const avgSpeedMs = summary.averageResponseTimeMs > 0 
    ? summary.averageResponseTimeMs 
    : (calculatedSumMs / Math.max(1, attempts.length));
  const avgSpeedSec = (avgSpeedMs / 1000).toFixed(2);

  // Find fastest and slowest times among attempts
  const allAttemptTimes = attempts.map(a => a.timeSpentMs);
  const minTimeMs = allAttemptTimes.length > 0 ? Math.min(...allAttemptTimes) : 0;
  const maxTimeMs = allAttemptTimes.length > 0 ? Math.max(...allAttemptTimes) : 0;

  // Breakdown by speed tier
  const tierCounts: Record<SpeedTier, number> = {
    super_fast: 0,
    fast: 0,
    moderate: 0,
    slow: 0,
    super_slow: 0,
  };

  attempts.forEach((a) => {
    const rating = getSpeedRating(a.timeSpentMs);
    tierCounts[rating.tier]++;
  });

  const filteredAttempts = attempts.filter((a) => {
    if (filter === 'all') return true;
    if (filter === 'incorrect') return !a.isCorrect;
    const rating = getSpeedRating(a.timeSpentMs);
    return rating.tier === filter;
  });

  const handleDrillMistakes = () => {
    if (incorrectAttempts.length === 0) return;

    const mistakeConfig: SessionConfig = {
      ...session.config,
      id: `session_mistakes_${Date.now()}`,
      name: `Mistake Drill (${incorrectAttempts.length} Qs)`,
      timerMode: 'stopwatch',
      targetQuestionCount: incorrectAttempts.length,
      perQuestionTimerSeconds: 0,
      fixedQuestions: incorrectAttempts.map((a) => a.question),
    };
    onDrillMistakes(mistakeConfig);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-1">
            Mission Debrief
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Sortie Complete
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {session.config.name} · {session.summary.totalQuestions} Questions
          </p>
        </div>

        <button
          onClick={onGoDashboard}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-bg-surface border border-border-subtle hover:border-cyan-500/40 text-xs font-medium text-slate-300 transition self-start sm:self-auto"
        >
          <LayoutDashboard className="w-4 h-4 text-cyan-400" />
          <span>Control</span>
        </button>
      </div>

      {/* Hero Stats Card */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center atc-grid-bg">
        <div className="space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Accuracy</span>
          <div className={`text-3xl sm:text-4xl font-bold font-mono ${
            summary.accuracyPercentage >= 90 ? 'text-emerald-400' : 'text-amber-400'
          }`}>
            {summary.accuracyPercentage}%
          </div>
          <span className="text-xs text-slate-400">
            {summary.correctCount} / {summary.totalQuestions} locked
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Flight Time</span>
          <div className="text-3xl sm:text-4xl font-bold font-mono text-slate-100">
            {displayTotalTimeSec}s
          </div>
          <span className="text-xs text-slate-400">Elapsed</span>
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Avg Pace / Q</span>
          <div className="text-3xl sm:text-4xl font-bold font-mono text-cyan-300">
            {avgSpeedSec}s
          </div>
          <span className="text-xs text-slate-400">Per question</span>
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">Best Lock</span>
          <div className="text-3xl sm:text-4xl font-bold font-mono text-emerald-400">
            {(summary.fastestCorrectResponseMs > 0 ? summary.fastestCorrectResponseMs / 1000 : minTimeMs / 1000).toFixed(2)}s
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Streak: <span className="text-amber-400 font-semibold">{displayStreak}</span>
          </span>
        </div>
      </div>

      {/* Speed Evaluation & Pace Profile Summary Card */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
          <div className="flex items-center space-x-2">
            <Gauge className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Pace Evaluation Profile
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Session Avg: <span className="text-cyan-300 font-bold">{avgSpeedSec}s</span>
          </span>
        </div>

        {/* Visual Proportional Segmented Speed Bar */}
        {attempts.length > 0 && (
          <div className="w-full h-3 rounded-full bg-slate-800/80 overflow-hidden flex">
            {tierCounts.super_fast > 0 && (
              <div 
                style={{ width: `${(tierCounts.super_fast / attempts.length) * 100}%` }} 
                className="bg-emerald-500 transition-all" 
                title={`Super Fast: ${tierCounts.super_fast} questions`}
              />
            )}
            {tierCounts.fast > 0 && (
              <div 
                style={{ width: `${(tierCounts.fast / attempts.length) * 100}%` }} 
                className="bg-cyan-500 transition-all" 
                title={`Fast: ${tierCounts.fast} questions`}
              />
            )}
            {tierCounts.moderate > 0 && (
              <div 
                style={{ width: `${(tierCounts.moderate / attempts.length) * 100}%` }} 
                className="bg-sky-500 transition-all" 
                title={`Moderate: ${tierCounts.moderate} questions`}
              />
            )}
            {tierCounts.slow > 0 && (
              <div 
                style={{ width: `${(tierCounts.slow / attempts.length) * 100}%` }} 
                className="bg-amber-500 transition-all" 
                title={`Slow: ${tierCounts.slow} questions`}
              />
            )}
            {tierCounts.super_slow > 0 && (
              <div 
                style={{ width: `${(tierCounts.super_slow / attempts.length) * 100}%` }} 
                className="bg-rose-500 transition-all" 
                title={`Super Slow: ${tierCounts.super_slow} questions`}
              />
            )}
          </div>
        )}

        {/* Clickable Speed Tier Summary Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1 text-xs font-mono">
          <button
            onClick={() => setFilter(filter === 'super_fast' ? 'all' : 'super_fast')}
            className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
              filter === 'super_fast'
                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500/40'
                : 'bg-bg-base/60 border-border-subtle hover:border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center space-x-1.5 text-emerald-400">
              <span className="text-sm">⚡</span>
              <span className="font-semibold">Super Fast</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-bold text-slate-100">{tierCounts.super_fast}</span>
              <span className="text-[10px] text-slate-500">&lt; 1.5s</span>
            </div>
          </button>

          <button
            onClick={() => setFilter(filter === 'fast' ? 'all' : 'fast')}
            className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
              filter === 'fast'
                ? 'bg-cyan-950/60 border-cyan-500 text-cyan-200 ring-1 ring-cyan-500/40'
                : 'bg-bg-base/60 border-border-subtle hover:border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center space-x-1.5 text-cyan-400">
              <span className="text-sm">🟢</span>
              <span className="font-semibold">Fast</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-bold text-slate-100">{tierCounts.fast}</span>
              <span className="text-[10px] text-slate-500">1.5–2.5s</span>
            </div>
          </button>

          <button
            onClick={() => setFilter(filter === 'moderate' ? 'all' : 'moderate')}
            className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
              filter === 'moderate'
                ? 'bg-sky-950/60 border-sky-500 text-sky-200 ring-1 ring-sky-500/40'
                : 'bg-bg-base/60 border-border-subtle hover:border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center space-x-1.5 text-sky-400">
              <span className="text-sm">🟡</span>
              <span className="font-semibold">Moderate</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-bold text-slate-100">{tierCounts.moderate}</span>
              <span className="text-[10px] text-slate-500">2.5–4.0s</span>
            </div>
          </button>

          <button
            onClick={() => setFilter(filter === 'slow' ? 'all' : 'slow')}
            className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
              filter === 'slow'
                ? 'bg-amber-950/60 border-amber-500 text-amber-200 ring-1 ring-amber-500/40'
                : 'bg-bg-base/60 border-border-subtle hover:border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center space-x-1.5 text-amber-400">
              <span className="text-sm">🟠</span>
              <span className="font-semibold">Slow</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-bold text-slate-100">{tierCounts.slow}</span>
              <span className="text-[10px] text-slate-500">4.0–6.0s</span>
            </div>
          </button>

          <button
            onClick={() => setFilter(filter === 'super_slow' ? 'all' : 'super_slow')}
            className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
              filter === 'super_slow'
                ? 'bg-rose-950/60 border-rose-500 text-rose-200 ring-1 ring-rose-500/40'
                : 'bg-bg-base/60 border-border-subtle hover:border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center space-x-1.5 text-rose-400">
              <span className="text-sm">🔴</span>
              <span className="font-semibold">Super Slow</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-lg font-bold text-slate-100">{tierCounts.super_slow}</span>
              <span className="text-[10px] text-slate-500">&gt; 6.0s</span>
            </div>
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        {incorrectAttempts.length > 0 && (
          <button
            onClick={handleDrillMistakes}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-300 hover:bg-rose-600/30 text-sm font-semibold transition"
          >
            <Zap className="w-4 h-4 text-rose-400" />
            <span>Drill Mistakes ({incorrectAttempts.length})</span>
          </button>
        )}

        <button
          onClick={onPlayAgain}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold shadow-lg shadow-cyan-500/15 transition-all hover:scale-[1.02]"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Fly Again</span>
        </button>

        <button
          onClick={onChangeSettings}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-bg-surface border border-border-subtle hover:border-slate-700 text-slate-300 text-sm font-medium transition"
        >
          <Settings2 className="w-4 h-4 text-slate-400" />
          <span>Change Settings</span>
        </button>
      </div>

      {/* Question Breakdown Table */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle overflow-hidden space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-subtle">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Question Breakdown & Pace Review
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Evaluated response time per question with speed tiers and comparative delta
            </p>
          </div>

          {/* Table Filters */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <span className="text-slate-500 mr-1 flex items-center space-x-1">
              <Filter className="w-3 h-3" />
              <span>Filter:</span>
            </span>
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-lg ${
                filter === 'all'
                  ? 'bg-slate-700 text-white font-semibold'
                  : 'bg-bg-base text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({attempts.length})
            </button>
            <button
              onClick={() => setFilter('super_fast')}
              className={`px-2.5 py-1 rounded-lg ${
                filter === 'super_fast'
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-semibold'
                  : 'bg-bg-base text-slate-400 hover:text-slate-200'
              }`}
            >
              ⚡ Super Fast ({tierCounts.super_fast})
            </button>
            <button
              onClick={() => setFilter('fast')}
              className={`px-2.5 py-1 rounded-lg ${
                filter === 'fast'
                  ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 font-semibold'
                  : 'bg-bg-base text-slate-400 hover:text-slate-200'
              }`}
            >
              Fast ({tierCounts.fast})
            </button>
            <button
              onClick={() => setFilter('moderate')}
              className={`px-2.5 py-1 rounded-lg ${
                filter === 'moderate'
                  ? 'bg-sky-600/30 text-sky-300 border border-sky-500/40 font-semibold'
                  : 'bg-bg-base text-slate-400 hover:text-slate-200'
              }`}
            >
              Moderate ({tierCounts.moderate})
            </button>
            <button
              onClick={() => setFilter('slow')}
              className={`px-2.5 py-1 rounded-lg ${
                filter === 'slow'
                  ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40 font-semibold'
                  : 'bg-bg-base text-slate-400 hover:text-slate-200'
              }`}
            >
              Slow ({tierCounts.slow})
            </button>
            {tierCounts.super_slow > 0 && (
              <button
                onClick={() => setFilter('super_slow')}
                className={`px-2.5 py-1 rounded-lg ${
                  filter === 'super_slow'
                    ? 'bg-rose-600/30 text-rose-300 border border-rose-500/40 font-semibold'
                    : 'bg-bg-base text-slate-400 hover:text-slate-200'
                }`}
              >
                Super Slow ({tierCounts.super_slow})
              </button>
            )}
            <button
              onClick={() => setFilter('incorrect')}
              className={`px-2.5 py-1 rounded-lg ${
                filter === 'incorrect'
                  ? 'bg-rose-600/30 text-rose-300 border border-rose-500/30 font-semibold'
                  : 'bg-bg-base text-slate-400 hover:text-slate-200'
              }`}
            >
              Incorrect ({incorrectAttempts.length})
            </button>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-mono">
            <thead>
              <tr className="border-b border-border-subtle text-slate-300 text-xs font-semibold uppercase tracking-wider">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Expression</th>
                <th className="py-2.5 px-3">Your Answer</th>
                <th className="py-2.5 px-3">Expected</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Pace Evaluation</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/60 text-slate-300">
              {filteredAttempts.map((attempt, index) => {
                const rating = getSpeedRating(attempt.timeSpentMs);
                const attemptSec = attempt.timeSpentMs / 1000;
                const diffSec = attemptSec - (avgSpeedMs / 1000);
                const isFastest = attempt.isCorrect && attempt.timeSpentMs === minTimeMs;
                const isSlowest = attempt.timeSpentMs === maxTimeMs && attempts.length > 1;

                return (
                  <tr key={attempt.questionId + index} className="hover:bg-slate-800/25 transition">
                    <td className="py-3.5 px-3 text-slate-400">{index + 1}</td>
                    <td className="py-3.5 px-3 text-base text-slate-100 font-medium">
                      <MathDisplay math={attempt.question.displayKaTeX} displayMode={false} />
                    </td>
                    <td className="py-3 px-3">
                      {attempt.userInput || <span className="text-slate-600 italic">Timed out</span>}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-100">
                      {attempt.question.expectedAnswer}
                    </td>

                    {/* Speed & Delta */}
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-100">
                        {attemptSec.toFixed(2)}s
                      </div>
                      <div className={`text-[10px] ${
                        diffSec <= 0 ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        {diffSec <= 0 ? `${diffSec.toFixed(2)}s vs avg` : `+${diffSec.toFixed(2)}s vs avg`}
                      </div>
                    </td>

                    {/* Pace Evaluation Badge */}
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full border text-[11px] ${rating.badgeClass}`}>
                          <span>{rating.icon}</span>
                          <span>{rating.label}</span>
                        </span>

                        {isFastest && (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold">
                            <span>🏆 Fastest</span>
                          </span>
                        )}

                        {isSlowest && (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-[10px]">
                            <span>Slowest</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3 text-right">
                      {attempt.isCorrect ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Correct</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-rose-400 font-medium">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{attempt.timedOut ? 'Timeout' : 'Incorrect'}</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
