import React, { useState } from 'react';
import { 
  BarChart2, 
  Grid, 
  ArrowRightLeft, 
  Layers, 
  Calendar 
} from 'lucide-react';
import { SessionRecord } from '../../types';
import { AnalyticsService } from '../../core/analytics/stats';
import { StorageService } from '../../core/storage/db';

interface AnalyticsViewProps {
  onInspectSession: (session: SessionRecord) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ onInspectSession }) => {
  const [heatmapSize, setHeatmapSize] = useState<12 | 20>(12);
  const sessions = StorageService.getSessions();
  const overall = AnalyticsService.calculateOverallStats(sessions);
  const categoryBreakdown = AnalyticsService.calculateCategoryBreakdown(sessions);
  const tableGrid = AnalyticsService.calculateTableHeatmap(sessions, heatmapSize);

  // Session comparison state
  const [compareIdA, setCompareIdA] = useState<string>(sessions[1]?.id || '');
  const [compareIdB, setCompareIdB] = useState<string>(sessions[0]?.id || '');

  const sessionA = sessions.find((s) => s.id === compareIdA);
  const sessionB = sessions.find((s) => s.id === compareIdB);

  const comparison = sessionA && sessionB ? AnalyticsService.compareSessions(sessionA, sessionB) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Page Title */}
      <div className="pb-4 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-1">
            Telemetry &amp; History
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 flex items-center space-x-2.5">
            <BarChart2 className="w-6 h-6 text-cyan-400" />
            <span>Radar Log</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Sector accuracy, times tables matrix, and flight comparisons.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-xl bg-bg-surface border border-border-subtle">
            <span className="text-slate-400">Total Solved: </span>
            <span className="text-slate-100 font-bold">{overall.totalQuestions}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-bg-surface border border-border-subtle">
            <span className="text-slate-400">Accuracy: </span>
            <span className="text-emerald-400 font-bold">{overall.overallAccuracy}%</span>
          </div>
        </div>
      </div>

      {/* Category Breakdown Table */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-100 flex items-center space-x-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Sector Performance Breakdown</span>
        </h2>

        {Object.keys(categoryBreakdown).length === 0 ? (
          <div className="py-6 text-center text-xs font-mono text-slate-500">
            No category metrics recorded yet. Complete practice sessions to populate.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-mono">
              <thead>
                <tr className="border-b border-border-subtle text-slate-300 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Discipline</th>
                  <th className="py-2.5 px-3">Total Qs</th>
                  <th className="py-2.5 px-3">Correct</th>
                  <th className="py-2.5 px-3">Accuracy</th>
                  <th className="py-2.5 px-3">Avg Response Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60 text-slate-300">
                {Object.values(categoryBreakdown).map((cat) => (
                  <tr key={cat.categoryId} className="hover:bg-slate-800/20">
                    <td className="py-2.5 px-3 font-semibold text-slate-100 uppercase">
                      {cat.categoryId.replace(/_/g, ' ')}
                    </td>
                    <td className="py-2.5 px-3">{cat.totalQuestions}</td>
                    <td className="py-2.5 px-3">{cat.correctCount}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded border text-[11px] ${
                        cat.accuracy >= 90
                          ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                          : 'bg-amber-950/40 border-amber-500/30 text-amber-400'
                      }`}>
                        {cat.accuracy}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-cyan-300 font-semibold">
                      {(cat.avgSpeedMs / 1000).toFixed(2)}s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Multiplication Table Heatmap Matrix */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100 flex items-center space-x-2">
              <Grid className="w-4 h-4 text-cyan-400" />
              <span>Times Tables Fluency Matrix ({heatmapSize} × {heatmapSize})</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Cell colors represent recall speed: Emerald (&lt;1.5s), Indigo (1.5–2.5s), Amber (2.5–3.5s), Rose (&gt;3.5s or &lt;80% acc).
            </p>
          </div>
          <div className="flex rounded-lg overflow-hidden border border-border-subtle text-xs font-mono self-start">
            <button
              type="button"
              onClick={() => setHeatmapSize(12)}
              className={`px-3 py-1.5 ${heatmapSize === 12 ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-bg-base text-slate-400'}`}
            >
              12 × 12
            </button>
            <button
              type="button"
              onClick={() => setHeatmapSize(20)}
              className={`px-3 py-1.5 ${heatmapSize === 20 ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-bg-base text-slate-400'}`}
            >
              20 × 20
            </button>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="inline-block min-w-full">
            <div
              className="grid gap-1 text-[11px] font-mono text-center"
              style={{ gridTemplateColumns: `repeat(${heatmapSize + 1}, minmax(36px, 1fr))` }}
            >
              {/* Header Row: Multipliers 1 to heatmapSize */}
              <div className="p-1.5 font-bold text-slate-500">×</div>
              {Array.from({ length: heatmapSize }, (_, i) => i + 1).map((m) => (
                <div key={m} className="p-1.5 font-semibold text-slate-400 bg-bg-base/40 rounded">
                  {m}
                </div>
              ))}

              {/* Rows */}
              {tableGrid.map((row, rIdx) => {
                const tableNum = rIdx + 1;
                return (
                  <React.Fragment key={tableNum}>
                    {/* Row Header */}
                    <div className="p-1.5 font-semibold text-slate-400 bg-bg-base/40 rounded flex items-center justify-center">
                      {tableNum}
                    </div>

                    {/* Cells */}
                    {row.map((cell) => {
                      let cellClass = 'bg-slate-900/40 border-border-subtle/50 text-slate-600';
                      if (cell.totalAttempts > 0) {
                        if (cell.accuracy < 80 || cell.avgSpeedMs > 3500) {
                          cellClass = 'bg-rose-950/60 border-rose-500/50 text-rose-300 font-bold';
                        } else if (cell.avgSpeedMs > 2500) {
                          cellClass = 'bg-amber-950/60 border-amber-500/50 text-amber-300';
                        } else if (cell.avgSpeedMs > 1500) {
                          cellClass = 'bg-sky-950/60 border-sky-500/50 text-sky-300';
                        } else {
                          cellClass = 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 font-bold';
                        }
                      }

                      return (
                        <div
                          key={cell.multiplier}
                          title={`Table ${cell.table} × ${cell.multiplier} = ${cell.table * cell.multiplier}\nAttempts: ${cell.totalAttempts}\nAccuracy: ${cell.accuracy}%\nAvg Speed: ${(cell.avgSpeedMs / 1000).toFixed(2)}s`}
                          className={`p-1.5 rounded border flex flex-col items-center justify-center text-[10px] min-h-[36px] transition cursor-default ${cellClass}`}
                        >
                          <span>{cell.table * cell.multiplier}</span>
                          {cell.totalAttempts > 0 && (
                            <span className="text-[8px] opacity-80">
                              {(cell.avgSpeedMs / 1000).toFixed(1)}s
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Session Comparison Tool */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-100 flex items-center space-x-2">
          <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
          <span>Sortie Comparison</span>
        </h2>

        {sessions.length < 2 ? (
          <div className="py-4 text-xs font-mono text-slate-500">
            Complete at least 2 sessions to compare historical performance.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Baseline Session (A):</label>
                <select
                  value={compareIdA}
                  onChange={(e) => setCompareIdA(e.target.value)}
                  className="w-full px-3 py-2 bg-bg-base border border-border-subtle rounded-lg text-slate-200 text-xs font-mono"
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.config.name} ({new Date(s.startedAt).toLocaleTimeString()}) - {s.summary.accuracyPercentage}% acc, {(s.summary.averageResponseTimeMs / 1000).toFixed(2)}s
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Comparison Session (B):</label>
                <select
                  value={compareIdB}
                  onChange={(e) => setCompareIdB(e.target.value)}
                  className="w-full px-3 py-2 bg-bg-base border border-border-subtle rounded-lg text-slate-200 text-xs font-mono"
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.config.name} ({new Date(s.startedAt).toLocaleTimeString()}) - {s.summary.accuracyPercentage}% acc, {(s.summary.averageResponseTimeMs / 1000).toFixed(2)}s
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {comparison && sessionA && sessionB && (
              <div className="p-4 rounded-xl bg-bg-base/80 border border-border-subtle grid grid-cols-2 sm:grid-cols-4 gap-4 text-center font-mono">
                <div className="space-y-1">
                  <span className="text-[11px] text-slate-400">Accuracy Delta</span>
                  <div className={`text-xl font-bold ${
                    comparison.accuracyDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {comparison.accuracyDelta >= 0 ? `+${comparison.accuracyDelta}%` : `${comparison.accuracyDelta}%`}
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {sessionA.summary.accuracyPercentage}% → {sessionB.summary.accuracyPercentage}%
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-slate-400">Speed Delta</span>
                  <div className={`text-xl font-bold ${
                    comparison.speedDeltaMs <= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {comparison.speedDeltaMs <= 0
                      ? `${(comparison.speedDeltaMs / 1000).toFixed(2)}s (Faster)`
                      : `+${(comparison.speedDeltaMs / 1000).toFixed(2)}s`}
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {(sessionA.summary.averageResponseTimeMs / 1000).toFixed(2)}s → {(sessionB.summary.averageResponseTimeMs / 1000).toFixed(2)}s
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-slate-400">Questions Delta</span>
                  <div className="text-xl font-bold text-slate-200">
                    {comparison.questionsDelta >= 0 ? `+${comparison.questionsDelta}` : comparison.questionsDelta}
                  </div>
                  <span className="text-[10px] text-slate-500">Total answered</span>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-slate-400">Streak Delta</span>
                  <div className="text-xl font-bold text-amber-400">
                    {comparison.streakDelta >= 0 ? `+${comparison.streakDelta}` : comparison.streakDelta}
                  </div>
                  <span className="text-[10px] text-slate-500">Longest run</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Historical Sessions Archive */}
      <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-100 flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <span>Flight Archive</span>
        </h2>

        {sessions.length === 0 ? (
          <div className="py-4 text-xs font-mono text-slate-500">
            No completed sessions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-mono">
              <thead>
                <tr className="border-b border-border-subtle text-slate-300 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Discipline</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">Accuracy</th>
                  <th className="py-2.5 px-3">Avg Speed</th>
                  <th className="py-2.5 px-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60 text-slate-300">
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-slate-800/20">
                    <td className="py-2.5 px-3 text-slate-400">
                      {new Date(session.startedAt).toLocaleDateString()} {new Date(session.startedAt).toLocaleTimeString()}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-100">
                      {session.config.name}
                    </td>
                    <td className="py-2.5 px-3 capitalize text-slate-400">
                      {session.config.timerMode.replace('_', ' ')}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-emerald-400">
                      {session.summary.accuracyPercentage}%
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">
                      {(session.summary.averageResponseTimeMs / 1000).toFixed(2)}s
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => onInspectSession(session)}
                        className="text-cyan-400 hover:text-cyan-300 font-medium"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
