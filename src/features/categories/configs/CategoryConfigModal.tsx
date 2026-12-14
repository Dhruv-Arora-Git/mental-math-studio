import React, { useState, useEffect } from 'react';
import { 
  X, 
  Play, 
  Clock, 
  Timer, 
  Settings2 
} from 'lucide-react';
import { CategoryId, SessionConfig, TimerMode } from '../../../types';
import { QuestionGeneratorRegistry } from '../../../core/generators';
import { CategorySubConfigForm } from './CategorySubConfigForm';

interface CategoryConfigModalProps {
  categoryId: CategoryId;
  isOpen: boolean;
  onClose: () => void;
  onStartSession: (config: SessionConfig) => void;
}

export const CategoryConfigModal: React.FC<CategoryConfigModalProps> = ({
  categoryId,
  isOpen,
  onClose,
  onStartSession,
}) => {
  if (!isOpen) return null;

  const generator = QuestionGeneratorRegistry.get(categoryId);

  // Global Session Controls
  const [timerMode, setTimerMode] = useState<TimerMode>('stopwatch');
  const [sessionDurationSeconds, setSessionDurationSeconds] = useState<number>(60);
  const [targetQuestionCount, setTargetQuestionCount] = useState<number>(20);
  const [perQuestionTimerSeconds, setPerQuestionTimerSeconds] = useState<number>(0);

  // Category specific state initialized with generator defaults
  const [categoryConfig, setCategoryConfig] = useState<Record<string, any>>({
    ...generator.defaultConfig,
  });

  useEffect(() => {
    const gen = QuestionGeneratorRegistry.get(categoryId);
    setCategoryConfig({ ...gen.defaultConfig });
  }, [categoryId]);

  const handleStart = () => {
    const sessionName =
      categoryId === 'tables' && Array.isArray(categoryConfig.selectedTables)
        ? `Table ${categoryConfig.selectedTables.join(', ')} (${categoryConfig.sequenceMode === 'dodge' ? 'Dodge' : 'Normal'})`
        : `${generator.name} Practice`;

    const sessionConfig: SessionConfig = {
      id: `session_${Date.now()}`,
      name: sessionName,
      categoryId,
      timerMode,
      sessionDurationSeconds: Math.max(5, sessionDurationSeconds || 60),
      targetQuestionCount: Math.max(1, targetQuestionCount || 20),
      perQuestionTimerSeconds,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 150,
      categoryConfig,
    };
    onStartSession(sessionConfig);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-bg-surface border border-border-subtle rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between bg-bg-elevated/40">
          <div>
            <h2 className="text-lg font-semibold text-slate-100 flex items-center space-x-2">
              <Settings2 className="w-4 h-4 text-cyan-400" />
              <span>{generator.name}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{generator.description}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-300">
          {/* SECTION 1: CATEGORY SPECIFIC RULES */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-semibold">
              Sector Parameters
            </h3>

            <CategorySubConfigForm
              categoryId={categoryId}
              categoryConfig={categoryConfig}
              onChange={setCategoryConfig}
            />
          </div>

          {/* SECTION 2: GLOBAL SESSION & TIMER CONFIG */}
          <div className="space-y-4 pt-4 border-t border-border-subtle">
            <h3 className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-semibold">
              Flight Timing
            </h3>

            {/* Mode Selector */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTimerMode('stopwatch')}
                className={`p-3 rounded-xl border flex flex-col items-start transition ${
                  timerMode === 'stopwatch'
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                    : 'bg-bg-base/60 border-border-subtle text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <Clock className="w-4 h-4" />
                  <span className="font-semibold text-slate-100">Stopwatch Mode</span>
                </div>
                <span className="text-[11px] text-slate-400">Fixed questions count. Track total time.</span>
              </button>

              <button
                type="button"
                onClick={() => setTimerMode('time_attack')}
                className={`p-3 rounded-xl border flex flex-col items-start transition ${
                  timerMode === 'time_attack'
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                    : 'bg-bg-base/60 border-border-subtle text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <Timer className="w-4 h-4" />
                  <span className="font-semibold text-slate-100">Time Attack</span>
                </div>
                <span className="text-[11px] text-slate-400">Fixed countdown. Maximize throughput.</span>
              </button>
            </div>

            {/* Mode Target */}
            {timerMode === 'stopwatch' ? (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Target Number of Questions:</label>
                <div className="flex flex-wrap gap-2">
                  {[10, 20, 30, 50].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setTargetQuestionCount(count)}
                      className={`flex-1 min-w-[60px] py-1.5 rounded-lg text-xs font-mono font-medium ${
                        targetQuestionCount === count
                          ? 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'bg-bg-base/60 border border-border-subtle text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {count} Qs
                    </button>
                  ))}
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={targetQuestionCount}
                    onChange={(e) => setTargetQuestionCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    title="Custom question count"
                    className="w-24 px-2.5 py-1.5 bg-bg-base/60 border border-border-subtle rounded-lg text-slate-100 font-mono text-xs text-center"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Time Attack Duration (seconds):</label>
                <div className="flex flex-wrap gap-2">
                  {[30, 60, 120, 300].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSessionDurationSeconds(sec)}
                      className={`flex-1 min-w-[60px] py-1.5 rounded-lg text-xs font-mono font-medium ${
                        sessionDurationSeconds === sec
                          ? 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'bg-bg-base/60 border border-border-subtle text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {sec >= 60 ? `${sec / 60}m` : `${sec}s`}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={5}
                    max={3600}
                    value={sessionDurationSeconds}
                    onChange={(e) => setSessionDurationSeconds(Math.max(5, parseInt(e.target.value, 10) || 60))}
                    title="Custom duration in seconds"
                    className="w-24 px-2.5 py-1.5 bg-bg-base/60 border border-border-subtle rounded-lg text-slate-100 font-mono text-xs text-center"
                  />
                </div>
              </div>
            )}

            {/* Per-Question Timer */}
            <div>
              <label className="block text-xs text-slate-400 mb-1">Per-Question Limit (Optional):</label>
              <div className="flex gap-2">
                {[
                  { label: 'Off', val: 0 },
                  { label: '2.0s', val: 2 },
                  { label: '3.0s', val: 3 },
                  { label: '5.0s', val: 5 },
                  { label: '10.0s', val: 10 },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setPerQuestionTimerSeconds(item.val)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-medium ${
                      perQuestionTimerSeconds === item.val
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'bg-bg-base/60 border border-border-subtle text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer CTA */}
        <div className="px-6 py-4 border-t border-border-subtle bg-bg-elevated/40 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200 text-sm font-medium transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleStart}
            className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold shadow-lg shadow-cyan-500/20 transition-all hover:scale-[1.02]"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>Launch Sortie</span>
          </button>
        </div>
      </div>
    </div>
  );
};
