import React, { useState } from 'react';
import {
  Brain,
  Eye,
  EyeOff,
  Play,
  Sparkles,
  Hash,
  Calculator,
  Box,
  Lightbulb,
  RotateCcw,
  Bookmark,
} from 'lucide-react';
import { SessionConfig } from '../../types';
import { MathDisplay } from '../../components/common/MathDisplay';
import {
  ALL_FORMULAE,
  FORMULA_GROUP_LABELS,
  FormulaGroupId,
} from '../../core/math/formulaVaultData';

interface MemoryVaultViewProps {
  onStartSession: (config: SessionConfig) => void;
}

type MemoryTab = 'tables' | 'squares' | 'cubes' | 'formulae' | 'techniques';

const TABLE_TRICKS: Record<number, { rule: string; example: string }> = {
  11: {
    rule: 'Split & Sum: For 2-digit numbers, place the sum of digits in the middle.',
    example: '11 × 24 → 2 (2+4) 4 = 264',
  },
  12: {
    rule: '10× + Double: Multiply by 10, then add double the number.',
    example: '12 × 7 → 70 + 14 = 84',
  },
  13: {
    rule: '10× + 3×: Add triple the number to 10 times the number.',
    example: '13 × 8 → 80 + 24 = 104',
  },
  14: {
    rule: 'Double the 7s: Double the 7-times table, or 10× + 4×.',
    example: '14 × 6 → (7 × 6) × 2 = 42 × 2 = 84',
  },
  15: {
    rule: 'Half & Shift: Add half the number to itself, then multiply by 10.',
    example: '15 × 8 → (8 + 4) × 10 = 120',
  },
  16: {
    rule: 'Double 4 times (×2×2×2×2), or 15× + 1×.',
    example: '16 × 7 → 105 + 7 = 112',
  },
  17: {
    rule: 'Anchor at ×5 (85) and ×10 (170). Ending digits cycle: 7,4,1,8,5,2,9,6,3,0.',
    example: '17 × 6 → 85 + 17 = 102',
  },
  18: {
    rule: '20× minus Double: Multiply by 20, then subtract 2× the number.',
    example: '18 × 7 → 140 − 14 = 126',
  },
  19: {
    rule: '20× minus 1×: Multiply by 20, then subtract the number itself.',
    example: '19 × 8 → 160 − 8 = 152',
  },
  25: {
    rule: 'Quarter of 100×: Divide by 4 and multiply by 100.',
    example: '25 × 16 → (16 ÷ 4) × 100 = 400',
  },
};

const CUBE_HOOKS: Record<number, string> = {
  1: 'Unit identity',
  2: 'Byte / octave',
  3: '3³ = 27 (ends in 7)',
  4: '2⁶ = 64 (8² also!)',
  5: 'Always ends in 25',
  6: '216 = 6 × 36',
  7: '343 (palindrome)',
  8: '512 (2⁹, half KB)',
  9: '729 (27² also!)',
  10: '1,000 (1K)',
  11: '1-3-3-1 (Pascal palindrome)',
  12: '1,728 (Ramanujan 1729 − 1)',
  13: '21 → 97 (just under 2,200)',
  14: '27 → 44 (double 4 at end)',
  15: '33 → 75 (ends in 75)',
  16: '4,096 (2¹² = 4K)',
  17: '49 → 13 (7² then 13)',
  18: '58 → 32',
  19: '68 → 59',
  20: '8,000',
  21: '9,261 (ends in 1)',
  22: '10,648 (106 → 48)',
  23: '12,167 (ends in 7)',
  24: '13,824 (ends in 4)',
  25: '15,625 (ends in 625)',
};

export const MemoryVaultView: React.FC<MemoryVaultViewProps> = ({ onStartSession }) => {
  const [activeTab, setActiveTab] = useState<MemoryTab>('tables');
  const [blindfold, setBlindfold] = useState<boolean>(false);
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());

  // Tables state
  const [selectedTable, setSelectedTable] = useState<number>(14);
  const [tableMaxMultiplier, setTableMaxMultiplier] = useState<10 | 20>(10);
  const [tableLayout, setTableLayout] = useState<'vertical' | 'columns'>('vertical');

  // Squares state
  const [squareGroup, setSquareGroup] = useState<'1_20' | '21_35' | '36_50'>('1_20');

  // Formulae state
  const [formulaGroup, setFormulaGroup] = useState<FormulaGroupId>('all');

  // Interactive Cube Root Decoder state
  const [decoderCube, setDecoderCube] = useState<number>(17);

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const resetReveals = () => setRevealedKeys(new Set());

  const isAnswerHidden = (key: string) => blindfold && !revealedKeys.has(key);

  const launchTableDrill = (table: number) => {
    onStartSession({
      id: `mem_table_${Date.now()}`,
      name: `Table ${table} (Dodge)`,
      categoryId: 'tables',
      timerMode: 'stopwatch',
      sessionDurationSeconds: 60,
      targetQuestionCount: tableMaxMultiplier,
      perQuestionTimerSeconds: 0,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 120,
      categoryConfig: {
        selectedTables: [table],
        rangeStart: 1,
        rangeEnd: tableMaxMultiplier,
        sequenceMode: 'dodge',
        direction: 'direct',
      },
    });
  };

  const launchSquaresDrill = (minBase: number, maxBase: number) => {
    onStartSession({
      id: `mem_sq_${Date.now()}`,
      name: `Squares ${minBase}–${maxBase}`,
      categoryId: 'squares_cubes',
      timerMode: 'stopwatch',
      sessionDurationSeconds: 60,
      targetQuestionCount: Math.min(20, maxBase - minBase + 1),
      perQuestionTimerSeconds: 0,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 120,
      categoryConfig: {
        practiceType: 'direct_squares',
        minBase,
        maxBase,
        direction: 'direct',
      },
    });
  };

  const launchCubesDrill = () => {
    onStartSession({
      id: `mem_cb_${Date.now()}`,
      name: 'Cubes 2–20',
      categoryId: 'squares_cubes',
      timerMode: 'stopwatch',
      sessionDurationSeconds: 60,
      targetQuestionCount: 15,
      perQuestionTimerSeconds: 0,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 120,
      categoryConfig: {
        practiceType: 'direct_cubes',
        minBase: 2,
        maxBase: 20,
        direction: 'direct',
      },
    });
  };

  const launchCubicFormulaDrill = () => {
    onStartSession({
      id: `mem_cubic_formula_${Date.now()}`,
      name: 'Cubic Algebra Formulae',
      categoryId: 'formulas',
      timerMode: 'stopwatch',
      sessionDurationSeconds: 120,
      targetQuestionCount: 12,
      perQuestionTimerSeconds: 0,
      pauseOnTabHidden: true,
      feedbackMode: 'instant',
      instantAdvanceDelayMs: 150,
      categoryConfig: {
        categories: {
          diffSquares: false,
          nearHundred: false,
          squaringEndsIn5: false,
          percentageFraction: false,
          cubicIdentity: true,
        },
      },
    });
  };

  const squareBounds =
    squareGroup === '1_20' ? [1, 20] : squareGroup === '21_35' ? [21, 35] : [36, 50];

  const cubeVal = decoderCube * decoderCube * decoderCube;
  const cubeLastDigit = cubeVal % 10;
  const cubePrefix = Math.floor(cubeVal / 1000);
  const cubeTens = Math.floor(decoderCube / 10);
  const cubeUnits = decoderCube % 10;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6 animate-fade-in">
      {/* Header + Blindfold Active Recall Switch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-border-subtle">
        <div>
          <div className="text-xs font-mono uppercase tracking-widest text-cyan-400 mb-1">
            Memory Vault · Rapid Recall
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 flex items-center space-x-2.5">
            <Brain className="w-7 h-7 text-cyan-400" />
            <span>Tables, Squares, Cubes &amp; Formulae</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-1">
            Study at a glance, toggle Blindfold Mode to test recall, then launch a live drill.
          </p>
        </div>

        {/* Blindfold Active Recall Control */}
        {activeTab !== 'techniques' && (
          <div className="flex items-center space-x-2.5 self-start md:self-auto">
            <button
              onClick={() => {
                setBlindfold((prev) => !prev);
                resetReveals();
              }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition ${
                blindfold
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/20'
                  : 'bg-bg-surface border-border-subtle text-slate-200 hover:border-cyan-500/40'
              }`}
            >
              {blindfold ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-cyan-400" />}
              <span>{blindfold ? 'Blindfold ON (Click cards to peek)' : 'Blindfold Mode'}</span>
            </button>

            {blindfold && revealedKeys.size > 0 && (
              <button
                onClick={resetReveals}
                title="Hide all revealed answers"
                className="p-2.5 rounded-xl bg-bg-surface border border-border-subtle text-slate-300 hover:text-white transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-bg-surface p-1.5 rounded-xl border border-border-subtle w-fit">
        {[
          { id: 'tables' as MemoryTab, label: 'Times Tables (2–25)', icon: Hash },
          { id: 'squares' as MemoryTab, label: 'Squares (1–50)', icon: Calculator },
          { id: 'cubes' as MemoryTab, label: 'Cubes (1–25)', icon: Box },
          { id: 'formulae' as MemoryTab, label: 'All Formulae', icon: Bookmark },
          { id: 'techniques' as MemoryTab, label: 'Fast Memory Tricks', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                resetReveals();
              }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                active
                  ? 'bg-bg-elevated text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: TIMES TABLES */}
      {activeTab === 'tables' && (
        <div className="space-y-6">
          {/* Table Selector Pills */}
          <div className="bg-bg-surface rounded-2xl border border-border-subtle p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-sm font-medium text-slate-300">
                Choose a table to memorize:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-lg overflow-hidden border border-border-subtle text-xs font-mono">
                  <button
                    onClick={() => setTableLayout('vertical')}
                    className={`px-3 py-1.5 ${
                      tableLayout === 'vertical'
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'bg-bg-base text-slate-400'
                    }`}
                  >
                    Vertical
                  </button>
                  <button
                    onClick={() => setTableLayout('columns')}
                    className={`px-3 py-1.5 ${
                      tableLayout === 'columns'
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'bg-bg-base text-slate-400'
                    }`}
                  >
                    2 Cols
                  </button>
                </div>

                <div className="flex rounded-lg overflow-hidden border border-border-subtle text-xs font-mono">
                  <button
                    onClick={() => setTableMaxMultiplier(10)}
                    className={`px-3 py-1.5 ${
                      tableMaxMultiplier === 10
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'bg-bg-base text-slate-400'
                    }`}
                  >
                    1–10
                  </button>
                  <button
                    onClick={() => setTableMaxMultiplier(20)}
                    className={`px-3 py-1.5 ${
                      tableMaxMultiplier === 20
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'bg-bg-base text-slate-400'
                    }`}
                  >
                    1–20
                  </button>
                </div>

                <button
                  onClick={() => launchTableDrill(selectedTable)}
                  className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold transition"
                >
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                  <span>Drill {selectedTable}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 24 }, (_, i) => i + 2).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setSelectedTable(t);
                    resetReveals();
                  }}
                  className={`min-w-[44px] px-3 py-2 rounded-xl font-mono text-sm font-semibold transition ${
                    selectedTable === t
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                      : 'bg-bg-base border border-border-subtle text-slate-300 hover:border-cyan-500/40'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Mental Shortcut Tip for Selected Table */}
          {TABLE_TRICKS[selectedTable] && (
            <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start space-x-3">
                <Lightbulb className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-cyan-200">
                    Quick Trick for {selectedTable}×
                  </div>
                  <p className="text-sm text-slate-200 mt-0.5">
                    {TABLE_TRICKS[selectedTable].rule}
                  </p>
                </div>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-bg-base/80 border border-cyan-500/25 font-mono text-sm text-emerald-300 shrink-0">
                {TABLE_TRICKS[selectedTable].example}
              </div>
            </div>
          )}

          {/* Large Easy-to-Read Multiplication Rows (Vertical or Top-to-Bottom 2-Column) */}
          {tableLayout === 'vertical' ? (
            <div className="max-w-lg mx-auto rounded-2xl bg-bg-surface border border-border-subtle divide-y divide-border-subtle/70 overflow-hidden">
              {Array.from({ length: tableMaxMultiplier }, (_, i) => i + 1).map((m) => {
                const key = `t_${selectedTable}_${m}`;
                const hidden = isAnswerHidden(key);
                const prod = selectedTable * m;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => blindfold && toggleReveal(key)}
                    className={`w-full px-6 py-3.5 flex items-center justify-between text-left transition ${
                      blindfold ? 'hover:bg-bg-elevated/60 cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <span className="font-mono text-2xl sm:text-3xl text-slate-300">
                      <span className="text-slate-100 font-semibold">{selectedTable}</span>
                      <span className="text-slate-500 mx-2.5">×</span>
                      <span className="text-slate-100 font-semibold">{m}</span>
                    </span>

                    <span className="font-mono text-2xl sm:text-3xl font-bold">
                      {hidden ? (
                        <span className="px-3.5 py-1 rounded-lg bg-bg-elevated border border-dashed border-cyan-500/40 text-cyan-400 text-lg">
                          ?
                        </span>
                      ) : (
                        <span className="text-emerald-400">{prod}</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0, 1].map((colIdx) => {
                const half = Math.ceil(tableMaxMultiplier / 2);
                const startM = colIdx === 0 ? 1 : half + 1;
                const endM = colIdx === 0 ? half : tableMaxMultiplier;
                return (
                  <div
                    key={colIdx}
                    className="rounded-2xl bg-bg-surface border border-border-subtle divide-y divide-border-subtle/70 overflow-hidden"
                  >
                    {Array.from({ length: endM - startM + 1 }, (_, i) => startM + i).map((m) => {
                      const key = `t_${selectedTable}_${m}`;
                      const hidden = isAnswerHidden(key);
                      const prod = selectedTable * m;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => blindfold && toggleReveal(key)}
                          className={`w-full px-6 py-3.5 flex items-center justify-between text-left transition ${
                            blindfold ? 'hover:bg-bg-elevated/60 cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          <span className="font-mono text-2xl text-slate-300">
                            <span className="text-slate-100 font-semibold">{selectedTable}</span>
                            <span className="text-slate-500 mx-2.5">×</span>
                            <span className="text-slate-100 font-semibold">{m}</span>
                          </span>

                          <span className="font-mono text-2xl font-bold">
                            {hidden ? (
                              <span className="px-3.5 py-1 rounded-lg bg-bg-elevated border border-dashed border-cyan-500/40 text-cyan-400 text-lg">
                                ?
                              </span>
                            ) : (
                              <span className="text-emerald-400">{prod}</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SQUARES (1-50) */}
      {activeTab === 'squares' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-bg-surface p-4 rounded-2xl border border-border-subtle">
            <div className="flex flex-wrap gap-2">
              {[
                { id: '1_20' as const, label: '1² – 20² (Core)' },
                { id: '21_35' as const, label: '21² – 35² (Pro)' },
                { id: '36_50' as const, label: '36² – 50² (Master)' },
              ].map((g) => (
                <button
                  key={g.id}
                  onClick={() => {
                    setSquareGroup(g.id);
                    resetReveals();
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-mono font-semibold transition ${
                    squareGroup === g.id
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-bg-base border border-border-subtle text-slate-300 hover:border-cyan-500/40'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => launchSquaresDrill(squareBounds[0], squareBounds[1])}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold transition self-start sm:self-auto"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>Drill {squareBounds[0]}–{squareBounds[1]}</span>
            </button>
          </div>

          {/* Group-specific Memorization Hack */}
          <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-start space-x-3">
            <Lightbulb className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div className="text-sm text-slate-200 leading-relaxed">
              {squareGroup === '1_20' && (
                <>
                  <strong className="text-cyan-200">Anchor Strategy:</strong> Memorize the teens by rhythm —{' '}
                  <span className="font-mono text-emerald-300">13²=169, 14²=196</span> (last two digits flip: 69 ↔ 96!),{' '}
                  <span className="font-mono text-emerald-300">15²=225</span>,{' '}
                  <span className="font-mono text-emerald-300">16²=256, 17²=289, 18²=324, 19²=361</span>.
                </>
              )}
              {squareGroup === '21_35' && (
                <>
                  <strong className="text-cyan-200">25-Mirror Trick:</strong> Every pair equally far from 25 shares the exact same last 2 digits and jumps by a clean multiple of 100!{' '}
                  <span className="font-mono text-emerald-300">24²=576 ↔ 26²=676 (+100)</span> ·{' '}
                  <span className="font-mono text-emerald-300">23²=529 ↔ 27²=729 (+200)</span> ·{' '}
                  <span className="font-mono text-emerald-300">22²=484 ↔ 28²=784 (+300)</span> ·{' '}
                  <span className="font-mono text-emerald-300">21²=441 ↔ 29²=841 (+400)</span>.
                </>
              )}
              {squareGroup === '36_50' && (
                <>
                  <strong className="text-cyan-200">50-Base Formula:</strong> For any number near 50, write{' '}
                  <span className="font-mono text-emerald-300">(25 − d) | d²</span> where <span className="font-mono">d = 50 − n</span>.{' '}
                  Example: <span className="font-mono text-emerald-300">47² (d=3) → (25−3) | 09 = 2209</span>,{' '}
                  <span className="font-mono text-emerald-300">42² (d=8) → (25−8) | 64 = 1764</span>!
                </>
              )}
            </div>
          </div>

          {/* Squares Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
            {Array.from(
              { length: squareBounds[1] - squareBounds[0] + 1 },
              (_, i) => squareBounds[0] + i
            ).map((n) => {
              const key = `sq_${n}`;
              const hidden = isAnswerHidden(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => blindfold && toggleReveal(key)}
                  className={`p-4 rounded-xl bg-bg-surface border border-border-subtle flex flex-col items-center justify-center text-center transition min-h-[96px] ${
                    blindfold ? 'hover:border-cyan-500/50 cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div className="font-mono text-lg text-slate-300">
                    {n}
                    <sup className="text-cyan-400 font-bold ml-0.5">2</sup>
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold mt-1.5">
                    {hidden ? (
                      <span className="px-3 py-0.5 rounded-lg bg-bg-elevated border border-dashed border-cyan-500/40 text-cyan-400 text-lg">
                        ?
                      </span>
                    ) : (
                      <span className="text-emerald-400">{n * n}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CUBES (1-25) */}
      {activeTab === 'cubes' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-bg-surface p-4 rounded-2xl border border-border-subtle">
            <div className="flex items-start space-x-3">
              <Lightbulb className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-200">
                <strong className="text-cyan-200">Chunking Method:</strong> Learn cubes in 3 groups of 5 (11–15, 16–20, 21–25) using the two-part memory hooks below each number.
              </div>
            </div>

            <button
              onClick={launchCubesDrill}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold transition shrink-0 self-start sm:self-auto"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>Drill Cubes</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {Array.from({ length: 25 }, (_, i) => i + 1).map((n) => {
              const key = `cb_${n}`;
              const hidden = isAnswerHidden(key);
              const val = n * n * n;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => blindfold && toggleReveal(key)}
                  className={`p-4 rounded-xl bg-bg-surface border border-border-subtle flex items-center justify-between text-left transition ${
                    blindfold ? 'hover:border-cyan-500/50 cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div>
                    <div className="font-mono text-xl font-bold text-slate-100">
                      {n}
                      <sup className="text-cyan-400 ml-0.5">3</sup>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {CUBE_HOOKS[n]}
                    </div>
                  </div>

                  <div className="font-mono text-2xl font-bold pl-3">
                    {hidden ? (
                      <span className="px-3 py-1 rounded-lg bg-bg-elevated border border-dashed border-cyan-500/40 text-cyan-400 text-lg">
                        ?
                      </span>
                    ) : (
                      <span className="text-emerald-400">{val.toLocaleString()}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ALL FORMULAE VAULT */}
      {activeTab === 'formulae' && (
        <div className="space-y-5">
          {/* Group Filters + Quick Drill */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-bg-surface p-4 rounded-2xl border border-border-subtle">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(FORMULA_GROUP_LABELS) as FormulaGroupId[]).map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setFormulaGroup(g);
                    resetReveals();
                  }}
                  className={`px-3.5 py-2 rounded-xl text-sm font-mono font-medium transition ${
                    formulaGroup === g
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-bg-base border border-border-subtle text-slate-300 hover:border-cyan-500/40'
                  }`}
                >
                  {FORMULA_GROUP_LABELS[g]}
                </button>
              ))}
            </div>

            <button
              onClick={() =>
                onStartSession({
                  id: `mem_all_formula_${Date.now()}`,
                  name: 'Formula Practice',
                  categoryId: 'formulas',
                  timerMode: 'stopwatch',
                  sessionDurationSeconds: 120,
                  targetQuestionCount: 15,
                  perQuestionTimerSeconds: 0,
                  pauseOnTabHidden: true,
                  feedbackMode: 'instant',
                  instantAdvanceDelayMs: 150,
                  categoryConfig: {
                    categories: {
                      diffSquares: true,
                      nearHundred: true,
                      squaringEndsIn5: true,
                      percentageFraction: true,
                      cubicIdentity: true,
                      pythagoreanTriplets: true,
                    },
                  },
                })
              }
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold transition shrink-0 self-start sm:self-auto"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>Drill Formulae</span>
            </button>
          </div>

          {/* Clean Single-Column Formula List for Maximum Visibility */}
          <div className="max-w-4xl mx-auto rounded-2xl bg-bg-surface border border-border-subtle divide-y divide-border-subtle/70 overflow-hidden">
            {ALL_FORMULAE.filter((f) => formulaGroup === 'all' || f.group === formulaGroup).map((f) => {
              const key = `form_${f.id}`;
              const hidden = isAnswerHidden(key);
              const sep = f.separator || '=';
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => blindfold && toggleReveal(key)}
                  className={`w-full px-6 py-4 sm:py-5 text-left flex flex-col space-y-2.5 transition ${
                    blindfold ? 'hover:bg-bg-elevated/60 cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 w-full">
                    <span className="text-sm font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                      {f.name}
                    </span>
                    {f.note && (
                      <span className="text-sm text-slate-300">{f.note}</span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-lg sm:text-2xl text-slate-100 py-0.5 leading-relaxed">
                    <MathDisplay math={f.lhs} displayMode={false} />
                    <span className="text-slate-400 font-mono">{sep}</span>
                    {hidden ? (
                      <span className="px-4 py-0.5 rounded-lg bg-bg-elevated border border-dashed border-cyan-500/40 text-cyan-400 font-mono text-base">
                        ?
                      </span>
                    ) : (
                      <MathDisplay math={f.rhs} displayMode={false} className="text-emerald-300" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: CREATIVE RAPID MEMORY TECHNIQUES */}
      {activeTab === 'techniques' && (
        <div className="space-y-6">
          {/* Interactive 2-Second Cube Root Decoder */}
          <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 space-y-5 atc-grid-bg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                  Interactive Technique #1
                </div>
                <h2 className="text-xl font-bold text-slate-100 mt-0.5">
                  Instant Cube Root Decoder (Under 2 Seconds)
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  Every digit 0–9 maps to a <strong>unique</strong> cube ending digit! Pick any number below to watch the 2-step mental decode.
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <label className="text-xs font-mono text-slate-400">Pick Base:</label>
                <select
                  value={decoderCube}
                  onChange={(e) => setDecoderCube(parseInt(e.target.value, 10))}
                  className="px-3 py-2 rounded-xl bg-bg-base border border-border-subtle text-cyan-300 font-mono text-base font-bold"
                >
                  {Array.from({ length: 89 }, (_, i) => i + 11).map((n) => (
                    <option key={n} value={n}>
                      {n}³ = {(n * n * n).toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
              <div className="p-4 rounded-xl bg-bg-base/80 border border-border-subtle space-y-1.5">
                <div className="text-xs text-slate-400">TARGET CUBE</div>
                <div className="text-3xl font-bold text-slate-100">
                  ∛{cubeVal.toLocaleString()}
                </div>
                <div className="text-xs text-slate-400">
                  Look at last digit (<span className="text-cyan-400 font-bold">{cubeLastDigit}</span>) &amp; prefix (<span className="text-amber-300 font-bold">{cubePrefix}</span>)
                </div>
              </div>

              <div className="p-4 rounded-xl bg-bg-base/80 border border-border-subtle space-y-1.5">
                <div className="text-xs text-cyan-400">STEP 1 · UNITS DIGIT</div>
                <div className="text-2xl font-bold text-emerald-400">
                  Ends in {cubeLastDigit} → {cubeUnits}
                </div>
                <div className="text-xs text-slate-300 font-sans">
                  {cubeLastDigit === 2 || cubeLastDigit === 8
                    ? 'Flip pair 2 ↔ 8'
                    : cubeLastDigit === 3 || cubeLastDigit === 7
                    ? 'Flip pair 3 ↔ 7'
                    : 'Self-matching digit (0,1,4,5,6,9)'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-bg-base/80 border border-border-subtle space-y-1.5">
                <div className="text-xs text-amber-400">STEP 2 · TENS DIGIT</div>
                <div className="text-2xl font-bold text-emerald-400">
                  {cubeTens}³={cubeTens ** 3} ≤ {cubePrefix} → {cubeTens}
                </div>
                <div className="text-xs text-slate-300 font-sans">
                  Drop last 3 digits ({String(cubeVal).slice(-3)}), pick largest cube ≤ {cubePrefix} → Answer: <strong className="text-white font-mono">{decoderCube}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Creative Playbook Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-bg-surface border border-border-subtle space-y-3">
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                Technique #2 · 50-Base &amp; 100-Base Squaring
              </div>
              <h3 className="text-lg font-semibold text-slate-100">
                Calculate 26² to 125² Without Memorizing
              </h3>
              <ul className="text-sm text-slate-300 space-y-2 leading-relaxed">
                <li>
                  • <strong className="text-slate-100">Near 50 (35–65):</strong> Let <span className="font-mono text-cyan-300">d = n − 50</span>. Answer is{' '}
                  <span className="font-mono text-emerald-300">(25 + d) | d²</span>.<br />
                  <span className="font-mono text-xs text-slate-400">56² → (25+6) | 36 = 3136 · 44² → (25−6) | 36 = 1936</span>
                </li>
                <li>
                  • <strong className="text-slate-100">Near 100 (85–115):</strong> Let <span className="font-mono text-cyan-300">d = n − 100</span>. Answer is{' '}
                  <span className="font-mono text-emerald-300">(n + d) | d²</span>.<br />
                  <span className="font-mono text-xs text-slate-400">94² → (94−6) | 36 = 8836 · 107² → (107+7) | 49 = 11449</span>
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-bg-surface border border-border-subtle space-y-3">
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                Technique #3 · Powers of 2 Memory Chain
              </div>
              <h3 className="text-lg font-semibold text-slate-100">
                Logarithms &amp; Binary Anchor Ladder
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Memorizing <span className="font-mono text-cyan-300">2¹</span> to <span className="font-mono text-cyan-300">2¹⁰</span> instantly unlocks Base-2 Logs, Base-4 Logs (even powers), and Base-8 Logs (multiples of 3):
              </p>
              <div className="grid grid-cols-5 gap-2 pt-1 font-mono text-center text-sm">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((p) => (
                  <div key={p} className="p-2 rounded-lg bg-bg-base border border-border-subtle">
                    <div className="text-xs text-slate-400">2^{p}</div>
                    <div className="font-bold text-emerald-400">{Math.pow(2, p)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-bg-surface border border-border-subtle space-y-3">
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                Technique #4 · Prime Table Multiplication
              </div>
              <h3 className="text-lg font-semibold text-slate-100">
                Break Hard Tables (13, 17, 19, 23) Into Friendly Parts
              </h3>
              <ul className="text-sm text-slate-300 space-y-2 leading-relaxed">
                <li>• <strong className="text-slate-100">17 × n:</strong> Always think <span className="font-mono text-emerald-300">10n + 7n</span> (or anchor at <span className="font-mono">17×5 = 85</span>).</li>
                <li>• <strong className="text-slate-100">19 × n:</strong> Never multiply by 19 — do <span className="font-mono text-emerald-300">20n − n</span>.</li>
                <li>• <strong className="text-slate-100">23 × n:</strong> Split into <span className="font-mono text-emerald-300">20n + 3n</span> (e.g. <span className="font-mono">23×8 = 160 + 24 = 184</span>).</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-bg-surface border border-border-subtle space-y-3">
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                Technique #5 · The 3-Pass Active Recall Loop
              </div>
              <h3 className="text-lg font-semibold text-slate-100">
                How to Lock Any Table or Range in 5 Minutes
              </h3>
              <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li><strong className="text-slate-100">Scan Pass (30s):</strong> Read the pattern aloud (e.g., 14×1..10) looking for anchors (×5, ×10).</li>
                <li><strong className="text-slate-100">Blindfold Pass (60s):</strong> Turn on <strong>Blindfold Mode</strong> above and click only the ones you hesitate on.</li>
                <li><strong className="text-slate-100">Dodge Drill (60s):</strong> Hit <strong>Drill</strong> to force shuffled retrieval under clock pressure, then review slow (&gt;2.5s) items.</li>
              </ol>
            </div>
          </div>

          {/* Cubic Algebra 4-Form Reference Card */}
          <div className="bg-bg-surface rounded-2xl border border-border-subtle p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                  Algebraic Identity · 4 Equivalent Forms
                </div>
                <h2 className="text-xl font-bold text-slate-100 mt-1 flex flex-wrap items-center gap-2">
                  <span>Cubic Expansion:</span>
                  <MathDisplay math="a^3 + b^3 + c^3 - 3abc" displayMode={false} className="text-emerald-300 font-semibold" />
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  All 4 forms are algebraically identical — pick whichever matches the numbers given in the problem.
                </p>
              </div>
              <button
                onClick={launchCubicFormulaDrill}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold transition shrink-0 self-start sm:self-auto"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                <span>Drill Cubic Formulae</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {[
                {
                  num: 'Form 1 · Standard',
                  tex: '(a + b + c)(a^2 + b^2 + c^2 - ab - bc - ac)',
                  use: 'Use when all individual terms or a+b+c=0 apply (if a+b+c=0, then a³+b³+c³ = 3abc).',
                },
                {
                  num: 'Form 2 · Sum & Pairwise',
                  tex: '(a + b + c)\\left[(a + b + c)^2 - 3(ab + bc + ac)\\right]',
                  use: 'Fastest when (a+b+c) and (ab+bc+ac) are given.',
                },
                {
                  num: 'Form 3 · Sum & Squares',
                  tex: '\\frac{a + b + c}{2}\\left[3(a^2 + b^2 + c^2) - (a + b + c)^2\\right]',
                  use: 'Fastest when (a+b+c) and (a²+b²+c²) are given.',
                },
                {
                  num: 'Form 4 · Near-Equal / Consecutive',
                  tex: '\\frac{a + b + c}{2}\\left[(a - b)^2 + (b - c)^2 + (c - a)^2\\right]',
                  use: '1-second mental trick for consecutive/close numbers (e.g. 99, 100, 101 → 150 × 6 = 900).',
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="p-4 rounded-xl bg-bg-base/80 border border-border-subtle space-y-2.5"
                >
                  <div className="text-xs font-mono text-cyan-400 uppercase">{item.num}</div>
                  <div className="py-1 text-base sm:text-lg text-slate-100 overflow-x-auto">
                    <MathDisplay math={item.tex} displayMode={false} />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.use}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
