import React, { useState } from 'react';
import { 
  Layers, 
  Play, 
  Save, 
  Trash2, 
  RotateCcw, 
  Clock,
  ChevronDown,
  ChevronUp,
  Sliders
} from 'lucide-react';
import { 
  CategoryId, 
  MixedPracticeCategoryItem, 
  Preset, 
  SessionConfig, 
  TimerMode 
} from '../../types';
import { StorageService } from '../../core/storage/db';
import { QuestionGeneratorRegistry } from '../../core/generators';
import { CategorySubConfigForm } from '../categories/configs/CategorySubConfigForm';

interface MixedPracticeViewProps {
  onStartSession: (config: SessionConfig) => void;
}

const ALL_CATEGORY_OPTIONS: { id: CategoryId; name: string }[] = [
  { id: 'tables', name: 'Multiplication Tables' },
  { id: 'squares_cubes', name: 'Squares & Cubes' },
  { id: 'addition', name: 'Addition' },
  { id: 'subtraction', name: 'Subtraction' },
  { id: 'multiplication', name: 'Multiplication' },
  { id: 'division', name: 'Division' },
  { id: 'logarithms', name: 'Logarithms' },
  { id: 'exponentials', name: 'Exponentials & e' },
  { id: 'formulas', name: 'Formula Practice' },
];

export const MixedPracticeView: React.FC<MixedPracticeViewProps> = ({ onStartSession }) => {
  const [presets, setPresets] = useState<Preset[]>(StorageService.getPresets());
  const [activePresetId, setActivePresetId] = useState<string>('preset_daily_arithmetic');
  const [expandedCategory, setExpandedCategory] = useState<CategoryId | null>(null);

  // Session parameters
  const [timerMode, setTimerMode] = useState<TimerMode>('stopwatch');
  const [sessionDurationSeconds, setSessionDurationSeconds] = useState<number>(60);
  const [targetQuestionCount, setTargetQuestionCount] = useState<number>(30);
  const [perQuestionTimerSeconds, setPerQuestionTimerSeconds] = useState<number>(0);

  // Category items
  const [categoryItems, setCategoryItems] = useState<MixedPracticeCategoryItem[]>([
    {
      categoryId: 'addition',
      enabled: true,
      weight: 30,
      config: { numOperands: 2, digitLengths: [2, 2], carryFilter: 'standard' },
    },
    {
      categoryId: 'subtraction',
      enabled: true,
      weight: 30,
      config: { minuendDigits: 2, subtrahendDigits: 2, allowNegative: false, borrowFilter: 'standard' },
    },
    {
      categoryId: 'multiplication',
      enabled: true,
      weight: 40,
      config: { preset: 'single_double', operand1Digits: 1, operand2Digits: 2 },
    },
  ]);

  // Preset save dialog
  const [showSavePresetModal, setShowSavePresetModal] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetDesc, setNewPresetDesc] = useState('');

  const loadPreset = (preset: Preset) => {
    setActivePresetId(preset.id);
    setTimerMode(preset.config.timerMode);
    setSessionDurationSeconds(preset.config.sessionDurationSeconds || 60);
    setTargetQuestionCount(preset.config.targetQuestionCount || 30);
    setPerQuestionTimerSeconds(preset.config.perQuestionTimerSeconds || 0);

    const cats = preset.config.categoryConfig?.categories || [];
    setCategoryItems(cats);
    setExpandedCategory(null);
  };

  const handleToggleCategory = (catId: CategoryId) => {
    const existing = categoryItems.find((c) => c.categoryId === catId);
    if (existing) {
      setCategoryItems((prev) =>
        prev.map((c) => (c.categoryId === catId ? { ...c, enabled: !c.enabled } : c))
      );
      if (existing.enabled && expandedCategory === catId) {
        setExpandedCategory(null);
      }
    } else {
      const generator = QuestionGeneratorRegistry.get(catId);
      setCategoryItems((prev) => [
        ...prev,
        {
          categoryId: catId,
          enabled: true,
          weight: 20,
          config: { ...generator.defaultConfig },
        },
      ]);
    }
  };

  const handleWeightChange = (catId: CategoryId, newWeight: number) => {
    setCategoryItems((prev) =>
      prev.map((c) => (c.categoryId === catId ? { ...c, weight: Math.max(0, newWeight) } : c))
    );
  };

  const handleSubConfigChange = (catId: CategoryId, newConfig: Record<string, any>) => {
    setCategoryItems((prev) =>
      prev.map((c) => (c.categoryId === catId ? { ...c, config: newConfig } : c))
    );
  };

  const handleNormalizeWeights = () => {
    const enabled = categoryItems.filter((c) => c.enabled);
    if (enabled.length === 0) return;
    const currentSum = enabled.reduce((acc, curr) => acc + curr.weight, 0);
    if (currentSum === 0) {
      const equalWeight = Math.floor(100 / enabled.length);
      setCategoryItems((prev) =>
        prev.map((c) => (c.enabled ? { ...c, weight: equalWeight } : c))
      );
      return;
    }

    setCategoryItems((prev) =>
      prev.map((c) => {
        if (!c.enabled) return c;
        const normalized = Math.round((c.weight / currentSum) * 100);
        return { ...c, weight: normalized };
      })
    );
  };

  const handleSaveCustomPreset = () => {
    if (!newPresetName.trim()) return;
    const newPreset: Preset = {
      id: `preset_user_${Date.now()}`,
      name: newPresetName.trim(),
      description: newPresetDesc.trim() || 'Custom user mixed workout',
      isBuiltIn: false,
      createdAt: Date.now(),
      config: {
        id: `cfg_user_${Date.now()}`,
        name: newPresetName.trim(),
        categoryId: 'mixed',
        timerMode,
        sessionDurationSeconds,
        targetQuestionCount,
        perQuestionTimerSeconds,
        pauseOnTabHidden: true,
        feedbackMode: 'instant',
        instantAdvanceDelayMs: 150,
        categoryConfig: {
          categories: categoryItems.filter((c) => c.enabled),
        },
      },
    };
    StorageService.savePreset(newPreset);
    setPresets(StorageService.getPresets());
    setActivePresetId(newPreset.id);
    setShowSavePresetModal(false);
    setNewPresetName('');
    setNewPresetDesc('');
  };

  const handleDeletePreset = (id: string) => {
    StorageService.deletePreset(id);
    setPresets(StorageService.getPresets());
    setActivePresetId('preset_daily_arithmetic');
  };

  const handleStart = () => {
    const enabled = categoryItems.filter((c) => c.enabled && c.weight > 0);
    if (enabled.length === 0) {
      alert('Please enable at least one category with weight > 0');
      return;
    }

    const activePreset = presets.find((p) => p.id === activePresetId);
    const sessionConfig: SessionConfig = {
      id: `session_${Date.now()}`,
      name: activePreset ? `Mixed: ${activePreset.name}` : 'Mixed Practice Session',
      categoryId: 'mixed',
      timerMode,
      sessionDurationSeconds: Math.max(5, sessionDurationSeconds || 60),
      targetQuestionCount: Math.max(1, targetQuestionCount || 30),
      perQuestionTimerSeconds,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 150,
      categoryConfig: {
        categories: enabled,
      },
    };
    onStartSession(sessionConfig);
  };

  const totalActiveWeight = categoryItems
    .filter((c) => c.enabled)
    .reduce((acc, c) => acc + c.weight, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border-subtle">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-1">
            Custom Sortie
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 flex items-center space-x-2.5">
            <Layers className="w-6 h-6 text-cyan-400" />
            <span>Mixed Practice Builder</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Select sectors, configure rules, and set percentage weights.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSavePresetModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-bg-surface border border-border-subtle hover:border-cyan-500/40 text-xs font-medium text-slate-200 transition"
          >
            <Save className="w-3.5 h-3.5 text-cyan-400" />
            <span>Save Preset</span>
          </button>
        </div>
      </div>

      {/* Preset Carousel */}
      <div className="space-y-2">
        <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
          Saved Workout Presets:
        </label>
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => {
            const isActive = activePresetId === p.id;
            return (
              <div
                key={p.id}
                onClick={() => loadPreset(p)}
                className={`group flex items-center space-x-2 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer transition ${
                  isActive
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200'
                    : 'bg-bg-surface border-border-subtle text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <span>{p.name}</span>
                {!p.isBuiltIn && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePreset(p.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Categories & Weighting */}
      <div className="space-y-4 bg-bg-surface p-6 rounded-2xl border border-border-subtle">
        <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Active Operations, Sub-rules & Weighting
            </h2>
            <p className="text-xs text-slate-400">
              Total Weight: <span className="font-mono text-cyan-400 font-semibold">{totalActiveWeight}%</span>
            </p>
          </div>

          <button
            onClick={handleNormalizeWeights}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-bg-base border border-border-subtle hover:border-slate-700 text-xs font-mono text-slate-300"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Normalize to 100%</span>
          </button>
        </div>

        {/* Categories Toggles, Sliders, and Expandable Sub-rules */}
        <div className="space-y-3">
          {ALL_CATEGORY_OPTIONS.map((cat) => {
            const item = categoryItems.find((c) => c.categoryId === cat.id);
            const isEnabled = item?.enabled ?? false;
            const weight = item?.weight ?? 0;
            const isExpanded = expandedCategory === cat.id && isEnabled;

            return (
              <div
                key={cat.id}
                className={`p-4 rounded-xl border transition-all ${
                  isEnabled
                    ? 'bg-bg-elevated/40 border-slate-700'
                    : 'bg-bg-base/40 border-border-subtle/60 opacity-60'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => handleToggleCategory(cat.id)}
                      className="w-4 h-4 rounded border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer"
                    />
                    <span
                      onClick={() => handleToggleCategory(cat.id)}
                      className="text-base font-semibold text-slate-100 cursor-pointer select-none"
                    >
                      {cat.name}
                    </span>

                    {isEnabled && (
                      <button
                        type="button"
                        onClick={() => setExpandedCategory(isExpanded ? null : cat.id)}
                        className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg bg-bg-base border border-border-subtle hover:border-cyan-500/40 text-[11px] font-mono text-cyan-300 transition"
                      >
                        <Sliders className="w-3 h-3" />
                        <span>Rules</span>
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    )}
                  </div>

                  {isEnabled && (
                    <div className="flex items-center space-x-4 flex-1 max-w-xs">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={weight}
                        onChange={(e) =>
                          handleWeightChange(cat.id, parseInt(e.target.value, 10))
                        }
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                      <span className="font-mono text-xs text-slate-300 w-10 text-right font-semibold">
                        {weight}%
                      </span>
                    </div>
                  )}
                </div>

                {isExpanded && item && (
                  <div className="mt-4 pt-3 border-t border-border-subtle/60">
                    <CategorySubConfigForm
                      categoryId={cat.id}
                      categoryConfig={item.config}
                      onChange={(newCfg) => handleSubConfigChange(cat.id, newCfg)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Timing Setup */}
      <div className="bg-bg-surface p-6 rounded-2xl border border-border-subtle space-y-4">
        <h2 className="text-base font-semibold text-slate-100 flex items-center space-x-2">
          <Clock className="w-4 h-4 text-cyan-400" />
          <span>Session Timing</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Session Mode:</label>
            <div className="flex rounded-lg overflow-hidden border border-border-subtle">
              <button
                type="button"
                onClick={() => setTimerMode('stopwatch')}
                className={`flex-1 py-2 text-xs font-medium ${
                  timerMode === 'stopwatch'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-bg-base text-slate-400'
                }`}
              >
                Stopwatch Mode
              </button>
              <button
                type="button"
                onClick={() => setTimerMode('time_attack')}
                className={`flex-1 py-2 text-xs font-medium ${
                  timerMode === 'time_attack'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-bg-base text-slate-400'
                }`}
              >
                Time Attack
              </button>
            </div>
          </div>

          <div>
            {timerMode === 'stopwatch' ? (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Target Questions:</label>
                <div className="flex flex-wrap gap-2">
                  {[10, 20, 30, 50].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTargetQuestionCount(c)}
                      className={`flex-1 py-2 rounded-lg text-xs font-mono font-medium ${
                        targetQuestionCount === c
                          ? 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'bg-bg-base border border-border-subtle text-slate-400'
                      }`}
                    >
                      {c} Qs
                    </button>
                  ))}
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={targetQuestionCount}
                    onChange={(e) => setTargetQuestionCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-20 px-2 py-1.5 bg-bg-base border border-border-subtle rounded-lg text-slate-100 font-mono text-xs text-center"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs text-slate-400 mb-1">Duration (seconds):</label>
                <div className="flex flex-wrap gap-2">
                  {[30, 60, 120, 300].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSessionDurationSeconds(s)}
                      className={`flex-1 py-2 rounded-lg text-xs font-mono font-medium ${
                        sessionDurationSeconds === s
                          ? 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'bg-bg-base border border-border-subtle text-slate-400'
                      }`}
                    >
                      {s >= 60 ? `${s / 60}m` : `${s}s`}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={5}
                    max={3600}
                    value={sessionDurationSeconds}
                    onChange={(e) => setSessionDurationSeconds(Math.max(5, parseInt(e.target.value, 10) || 60))}
                    className="w-20 px-2 py-1.5 bg-bg-base border border-border-subtle rounded-lg text-slate-100 font-mono text-xs text-center"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Per-Question Timer:</label>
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
                    : 'bg-bg-base border border-border-subtle text-slate-400'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Start Button */}
      <div className="flex justify-end pt-2">
        <button
          onClick={handleStart}
          className="flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-base font-semibold shadow-xl shadow-cyan-500/20 transition-all hover:scale-[1.02]"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          <span>Launch Mixed Sortie</span>
        </button>
      </div>

      {/* Save Preset Modal */}
      {showSavePresetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-bg-surface border border-border-subtle rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-100">Save Custom Preset</h3>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Preset Name:</label>
              <input
                type="text"
                placeholder="e.g. ATC Mental Maths 2.0"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                className="w-full px-3 py-2 bg-bg-base border border-border-subtle rounded-lg text-slate-100 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Description (Optional):</label>
              <input
                type="text"
                placeholder="e.g. High intensity 30s drill"
                value={newPresetDesc}
                onChange={(e) => setNewPresetDesc(e.target.value)}
                className="w-full px-3 py-2 bg-bg-base border border-border-subtle rounded-lg text-slate-100 text-sm"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowSavePresetModal(false)}
                className="px-4 py-2 rounded-lg text-slate-400 text-sm hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCustomPreset}
                className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold"
              >
                Save Preset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
