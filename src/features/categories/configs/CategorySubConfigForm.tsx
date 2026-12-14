import React, { useState } from 'react';
import { CategoryId } from '../../../types';

interface CategorySubConfigFormProps {
  categoryId: CategoryId;
  categoryConfig: Record<string, any>;
  onChange: (newConfig: Record<string, any>) => void;
}

export const CategorySubConfigForm: React.FC<CategorySubConfigFormProps> = ({
  categoryId,
  categoryConfig,
  onChange,
}) => {
  const [tableSelectionMode, setTableSelectionMode] = useState<'single' | 'multi'>(() =>
    (categoryConfig.selectedTables || []).length > 1 ? 'multi' : 'single'
  );
  const [customTableInput, setCustomTableInput] = useState<string>('');

  const updateSubConfig = (key: string, value: any) => {
    onChange({ ...categoryConfig, [key]: value });
  };

  if (categoryId === 'tables') {
    const selectedTables: number[] = categoryConfig.selectedTables || [14];
    const presetTables = [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 23, 25];
    // Include any custom selected tables that aren't in the preset list
    const allDisplayedTables = Array.from(new Set([...presetTables, ...selectedTables])).sort((a, b) => a - b);

    const handleTableClick = (t: number) => {
      if (tableSelectionMode === 'single') {
        updateSubConfig('selectedTables', [t]);
      } else {
        const isSelected = selectedTables.includes(t);
        const next = isSelected ? selectedTables.filter((x) => x !== t) : [...selectedTables, t];
        updateSubConfig('selectedTables', next.length > 0 ? next : [t]);
      }
    };

    const handleAddCustomTable = () => {
      const parsed = parseInt(customTableInput, 10);
      if (isNaN(parsed) || parsed < 1 || parsed > 999) return;
      if (tableSelectionMode === 'single') {
        updateSubConfig('selectedTables', [parsed]);
      } else {
        const next = selectedTables.includes(parsed) ? selectedTables : [...selectedTables, parsed];
        updateSubConfig('selectedTables', next);
      }
      setCustomTableInput('');
    };

    return (
      <div className="space-y-4 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Select Table(s):{' '}
              <span className="font-mono text-cyan-300 font-semibold">
                {selectedTables.slice().sort((a, b) => a - b).join(', ')}
              </span>
            </label>
          </div>
          <div className="flex rounded-lg overflow-hidden border border-border-subtle text-[11px] font-mono self-start">
            <button
              type="button"
              onClick={() => {
                setTableSelectionMode('single');
                if (selectedTables.length > 1) {
                  updateSubConfig('selectedTables', [selectedTables[selectedTables.length - 1]]);
                }
              }}
              className={`px-2.5 py-1 ${
                tableSelectionMode === 'single' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-bg-surface text-slate-400'
              }`}
            >
              Single Table
            </button>
            <button
              type="button"
              onClick={() => setTableSelectionMode('multi')}
              className={`px-2.5 py-1 ${
                tableSelectionMode === 'multi' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-bg-surface text-slate-400'
              }`}
            >
              Multi-Table
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {allDisplayedTables.map((t) => {
            const selected = selectedTables.includes(t);
            return (
              <button
                key={t}
                type="button"
                onClick={() => handleTableClick(t)}
                className={`px-3 py-1.5 rounded-lg font-mono text-xs font-medium transition ${
                  selected
                    ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm ring-1 ring-cyan-400/50'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        {/* Custom Table Input */}
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={999}
            placeholder="Custom table (e.g. 27)"
            value={customTableInput}
            onChange={(e) => setCustomTableInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustomTable();
              }
            }}
            className="w-48 px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono text-xs"
          />
          <button
            type="button"
            onClick={handleAddCustomTable}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
          >
            Select
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Multiplier Range Start:</label>
            <input
              type="number"
              min={1}
              max={categoryConfig.rangeEnd || 20}
              value={categoryConfig.rangeStart || 1}
              onChange={(e) => updateSubConfig('rangeStart', Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Multiplier Range End:</label>
            <input
              type="number"
              min={categoryConfig.rangeStart || 1}
              max={100}
              value={categoryConfig.rangeEnd || 10}
              onChange={(e) => updateSubConfig('rangeEnd', Math.max(1, parseInt(e.target.value, 10) || 10))}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Sequence Mode:</label>
            <div className="flex rounded-lg overflow-hidden border border-border-subtle">
              <button
                type="button"
                onClick={() => updateSubConfig('sequenceMode', 'normal')}
                className={`flex-1 py-1.5 text-xs font-medium ${
                  categoryConfig.sequenceMode === 'normal'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-bg-surface text-slate-400'
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => updateSubConfig('sequenceMode', 'dodge')}
                className={`flex-1 py-1.5 text-xs font-medium ${
                  categoryConfig.sequenceMode === 'dodge'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-bg-surface text-slate-400'
                }`}
              >
                Dodge (Shuffle)
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Direction:</label>
            <div className="flex rounded-lg overflow-hidden border border-border-subtle">
              <button
                type="button"
                onClick={() => updateSubConfig('direction', 'direct')}
                className={`flex-1 py-1.5 text-xs font-medium ${
                  categoryConfig.direction === 'direct'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-bg-surface text-slate-400'
                }`}
              >
                Direct
              </button>
              <button
                type="button"
                onClick={() => updateSubConfig('direction', 'reverse')}
                className={`flex-1 py-1.5 text-xs font-medium ${
                  categoryConfig.direction === 'reverse'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-bg-surface text-slate-400'
                }`}
              >
                Reverse (÷)
              </button>
              <button
                type="button"
                onClick={() => updateSubConfig('direction', 'mixed')}
                className={`flex-1 py-1.5 text-xs font-medium ${
                  categoryConfig.direction === 'mixed'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-bg-surface text-slate-400'
                }`}
              >
                Mixed
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (categoryId === 'squares_cubes') {
    return (
      <div className="space-y-4 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Practice Operation:</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'direct_squares', label: 'Direct Squares (x²)' },
              { id: 'reverse_squares', label: 'Reverse Squares (√x)' },
              { id: 'direct_cubes', label: 'Direct Cubes (x³)' },
              { id: 'reverse_cubes', label: 'Reverse Cubes (∛x)' },
              { id: 'mixed', label: 'Mixed Operations' },
            ].map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => updateSubConfig('practiceType', op.id)}
                className={`p-2 rounded-lg text-xs font-medium border text-left transition ${
                  categoryConfig.practiceType === op.id
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                    : 'bg-bg-surface border-border-subtle text-slate-400 hover:text-slate-200'
                }`}
              >
                {op.label}
              </button>
            ))}
          </div>
        </div>

        {categoryConfig.practiceType === 'mixed' && (
          <div>
            <label className="block text-xs text-slate-400 mb-1">Mixed Direction Filter:</label>
            <div className="flex rounded-lg overflow-hidden border border-border-subtle">
              {[
                { id: 'direct', label: 'Direct Only' },
                { id: 'reverse', label: 'Reverse Only' },
                { id: 'mixed', label: 'Both Direct & Reverse' },
              ].map((dir) => (
                <button
                  key={dir.id}
                  type="button"
                  onClick={() => updateSubConfig('direction', dir.id)}
                  className={`flex-1 py-1.5 text-xs font-medium ${
                    (categoryConfig.direction || 'mixed') === dir.id
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-bg-surface text-slate-400'
                  }`}
                >
                  {dir.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Min Base Number:</label>
            <input
              type="number"
              min={1}
              max={100}
              value={categoryConfig.minBase || 2}
              onChange={(e) => updateSubConfig('minBase', Math.max(1, parseInt(e.target.value, 10) || 2))}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Max Base Number:</label>
            <input
              type="number"
              min={categoryConfig.minBase || 2}
              max={100}
              value={categoryConfig.maxBase || 30}
              onChange={(e) => updateSubConfig('maxBase', Math.max(1, parseInt(e.target.value, 10) || 30))}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono"
            />
          </div>
        </div>
      </div>
    );
  }

  if (categoryId === 'addition') {
    const numOperands = categoryConfig.numOperands || 2;
    const digitLengths: number[] = categoryConfig.digitLengths || [2, 2];

    return (
      <div className="space-y-4 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Number of Operands:</label>
            <div className="flex gap-2">
              {[2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    const newLengths = Array.from({ length: num }, (_, i) => digitLengths[i] ?? digitLengths[digitLengths.length - 1] ?? 2);
                    onChange({
                      ...categoryConfig,
                      numOperands: num,
                      digitLengths: newLengths,
                    });
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-medium ${
                    numOperands === num
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-bg-surface border border-border-subtle text-slate-400'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Carry Difficulty:</label>
            <select
              value={categoryConfig.carryFilter || 'standard'}
              onChange={(e) => updateSubConfig('carryFilter', e.target.value)}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 text-xs"
            >
              <option value="standard">Standard Random</option>
              <option value="carry_heavy">Carry-Heavy (Intense)</option>
              <option value="low_carry">Low Carry / Clean</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Quick Digit Presets:</label>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Single + Single', lengths: [1, 1] },
              { label: 'Double + Double', lengths: [2, 2] },
              { label: 'Single + Double', lengths: [1, 2] },
              { label: 'Double + Triple', lengths: [2, 3] },
              { label: 'Triple + Triple', lengths: [3, 3] },
            ].map((preset) => {
              const isMatch =
                numOperands === preset.lengths.length &&
                preset.lengths.every((d, i) => digitLengths[i] === d);
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...categoryConfig,
                      digitLengths: preset.lengths,
                      numOperands: preset.lengths.length,
                    })
                  }
                  className={`px-3 py-1 rounded-lg text-xs border transition ${
                    isMatch
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-bg-surface border-border-subtle hover:border-slate-600 text-slate-300'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1.5">Digits per Operand:</label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {Array.from({ length: numOperands }, (_, idx) => (
              <div key={idx}>
                <span className="block text-[10px] font-mono text-slate-500 mb-1">
                  Operand {idx + 1}
                </span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={digitLengths[idx] ?? 2}
                  onChange={(e) => {
                    const nextLengths = Array.from({ length: numOperands }, (__, i) =>
                      i === idx ? Math.max(1, Math.min(5, parseInt(e.target.value, 10) || 1)) : (digitLengths[i] ?? 2)
                    );
                    updateSubConfig('digitLengths', nextLengths);
                  }}
                  className="w-full px-2.5 py-1 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (categoryId === 'subtraction') {
    return (
      <div className="space-y-4 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Minuend Digits (First):</label>
            <input
              type="number"
              min={1}
              max={5}
              value={categoryConfig.minuendDigits || 2}
              onChange={(e) => updateSubConfig('minuendDigits', Math.max(1, Math.min(5, parseInt(e.target.value, 10) || 2)))}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Subtrahend Digits (Second):</label>
            <input
              type="number"
              min={1}
              max={5}
              value={categoryConfig.subtrahendDigits || 2}
              onChange={(e) => updateSubConfig('subtrahendDigits', Math.max(1, Math.min(5, parseInt(e.target.value, 10) || 2)))}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Borrowing Intensity:</label>
            <select
              value={categoryConfig.borrowFilter || 'standard'}
              onChange={(e) => updateSubConfig('borrowFilter', e.target.value)}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 text-xs"
            >
              <option value="standard">Standard Random</option>
              <option value="borrowing_heavy">Borrowing-Heavy</option>
              <option value="clean">Clean (No Borrowing)</option>
            </select>
          </div>
          <div className="flex items-center pt-5">
            <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={categoryConfig.allowNegative || false}
                onChange={(e) => updateSubConfig('allowNegative', e.target.checked)}
                className="rounded border-slate-700 text-cyan-500 focus:ring-0"
              />
              <span>Allow Negative Results</span>
            </label>
          </div>
        </div>
      </div>
    );
  }

  if (categoryId === 'multiplication') {
    return (
      <div className="space-y-4 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Digit Configuration Presets:</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'single_single', label: 'Single × Single', d1: 1, d2: 1 },
              { id: 'single_double', label: 'Single × Double', d1: 1, d2: 2 },
              { id: 'double_double', label: 'Double × Double', d1: 2, d2: 2 },
              { id: 'double_triple', label: 'Double × Triple', d1: 2, d2: 3 },
              { id: 'triple_triple', label: 'Triple × Triple', d1: 3, d2: 3 },
              { id: 'custom', label: 'Custom Digits', d1: categoryConfig.operand1Digits || 2, d2: categoryConfig.operand2Digits || 2 },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...categoryConfig,
                    preset: p.id,
                    operand1Digits: p.d1,
                    operand2Digits: p.d2,
                  })
                }
                className={`p-2 rounded-lg text-xs font-medium border text-left transition ${
                  categoryConfig.preset === p.id
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                    : 'bg-bg-surface border-border-subtle text-slate-400 hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {categoryConfig.preset === 'custom' && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">First Operand Digits:</label>
              <input
                type="number"
                min={1}
                max={4}
                value={categoryConfig.operand1Digits || 2}
                onChange={(e) => updateSubConfig('operand1Digits', Math.max(1, Math.min(4, parseInt(e.target.value, 10) || 2)))}
                className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Second Operand Digits:</label>
              <input
                type="number"
                min={1}
                max={4}
                value={categoryConfig.operand2Digits || 2}
                onChange={(e) => updateSubConfig('operand2Digits', Math.max(1, Math.min(4, parseInt(e.target.value, 10) || 2)))}
                className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={categoryConfig.singleDigitMultiplierOnly || false}
              onChange={(e) => updateSubConfig('singleDigitMultiplierOnly', e.target.checked)}
              className="rounded border-slate-700 text-cyan-500"
            />
            <span>Force One-Digit Multiplier</span>
          </label>

          <div className="flex items-center space-x-2">
            <label className="text-xs text-slate-400">Fixed Multiplier (opt):</label>
            <input
              type="number"
              min={0}
              max={999}
              placeholder="Any"
              value={categoryConfig.specificMultiplier || ''}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                updateSubConfig('specificMultiplier', isNaN(v) || v <= 0 ? undefined : v);
              }}
              className="w-20 px-2.5 py-1 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono text-xs"
            />
          </div>
        </div>
      </div>
    );
  }

  if (categoryId === 'division') {
    const preset = categoryConfig.dividendPreset || '2_by_1';

    return (
      <div className="space-y-4 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Dividend ÷ Divisor Preset:</label>
            <select
              value={preset}
              onChange={(e) => {
                const val = e.target.value;
                const map: Record<string, { div: number; dvr: 1 | 2 | 3 }> = {
                  '2_by_1': { div: 2, dvr: 1 },
                  '3_by_1': { div: 3, dvr: 1 },
                  '3_by_2': { div: 3, dvr: 2 },
                  '4_by_2': { div: 4, dvr: 2 },
                  'custom': { div: categoryConfig.dividendDigits || 3, dvr: categoryConfig.divisorDigits || 1 },
                };
                const mapped = map[val] || map['2_by_1'];
                onChange({
                  ...categoryConfig,
                  dividendPreset: val,
                  dividendDigits: mapped.div,
                  divisorDigits: mapped.dvr,
                });
              }}
              className="w-full px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 text-xs"
            >
              <option value="2_by_1">2-digit ÷ 1-digit</option>
              <option value="3_by_1">3-digit ÷ 1-digit</option>
              <option value="3_by_2">3-digit ÷ 2-digit</option>
              <option value="4_by_2">4-digit ÷ 2-digit</option>
              <option value="custom">Custom Digit Configuration</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Divisor Digits:</label>
            <div className="flex gap-2">
              {([1, 2, 3] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...categoryConfig,
                      divisorDigits: d,
                      dividendPreset: 'custom',
                      dividendDigits: Math.max(d, categoryConfig.dividendDigits || d + 1),
                    })
                  }
                  className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-medium ${
                    categoryConfig.divisorDigits === d
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-bg-surface border border-border-subtle text-slate-400'
                  }`}
                >
                  {d}-digit
                </button>
              ))}
            </div>
          </div>
        </div>

        {preset === 'custom' && (
          <div>
            <label className="block text-xs text-slate-400 mb-1">Dividend Digits:</label>
            <input
              type="number"
              min={categoryConfig.divisorDigits || 1}
              max={5}
              value={categoryConfig.dividendDigits || 3}
              onChange={(e) =>
                updateSubConfig(
                  'dividendDigits',
                  Math.max(categoryConfig.divisorDigits || 1, Math.min(5, parseInt(e.target.value, 10) || 2))
                )
              }
              className="w-32 px-3 py-1.5 bg-bg-surface border border-border-subtle rounded-lg text-slate-100 font-mono text-xs"
            />
          </div>
        )}

        <div>
          <label className="block text-xs text-slate-400 mb-1">Answer Mode:</label>
          <div className="flex rounded-lg overflow-hidden border border-border-subtle">
            <button
              type="button"
              onClick={() => updateSubConfig('mode', 'exact_integer')}
              className={`flex-1 py-1.5 text-xs font-medium ${
                categoryConfig.mode !== 'decimal'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'bg-bg-surface text-slate-400'
              }`}
            >
              Exact Integer Division (0 Remainder)
            </button>
            <button
              type="button"
              onClick={() => updateSubConfig('mode', 'decimal')}
              className={`flex-1 py-1.5 text-xs font-medium ${
                categoryConfig.mode === 'decimal'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'bg-bg-surface text-slate-400'
              }`}
            >
              Decimal Precision Mode
            </button>
          </div>
        </div>

        {categoryConfig.mode === 'decimal' && (
          <div>
            <label className="block text-xs text-slate-400 mb-1">Decimal Precision:</label>
            <div className="flex gap-2">
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateSubConfig('decimalPrecision', p)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-medium ${
                    (categoryConfig.decimalPrecision || 2) === p
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-bg-surface border border-border-subtle text-slate-400'
                  }`}
                >
                  {p} decimal {p === 1 ? 'place' : 'places'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (categoryId === 'logarithms') {
    const baseOptions = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
    const selectedBases: number[] = categoryConfig.baseRange || [2, 3, 4, 5, 6, 7, 8, 10];

    return (
      <div className="space-y-4 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <div>
          <label className="block text-xs text-slate-400 mb-1.5">Question Types to Include:</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {[
              { key: 'basic', label: 'Basic Evaluation (log₂ 64)' },
              { key: 'product', label: 'Product Property (log b·c)' },
              { key: 'quotient', label: 'Quotient Property (log b/c)' },
              { key: 'power', label: 'Power Property (log b^k)' },
              { key: 'changeOfBase', label: 'Change of Base' },
              { key: 'reciprocalInverse', label: 'Reciprocal & Inverse' },
            ].map((item) => (
              <label key={item.key} className="flex items-center space-x-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={categoryConfig.categories?.[item.key] ?? true}
                  onChange={(e) => {
                    const cats = { ...(categoryConfig.categories || {}) };
                    cats[item.key] = e.target.checked;
                    updateSubConfig('categories', cats);
                  }}
                  className="rounded border-slate-700 text-cyan-500"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1.5">Base Range (Basic Logs):</label>
          <div className="flex flex-wrap gap-1.5">
            {baseOptions.map((b) => {
              const active = selectedBases.includes(b);
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    const next = active ? selectedBases.filter((x) => x !== b) : [...selectedBases, b];
                    updateSubConfig('baseRange', next.length > 0 ? next : [b]);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-mono text-xs ${
                    active ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-bg-surface border border-border-subtle text-slate-400'
                  }`}
                >
                  {b}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (categoryId === 'exponentials') {
    return (
      <div className="space-y-3 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <label className="block text-xs text-slate-400 mb-1">Categories to Include:</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[
            { key: 'naturalLogPowers', label: 'Natural Log Powers ln(eⁿ)' },
            { key: 'inverseExp', label: 'Inverse Exponential e^(ln x)' },
            { key: 'fundamental', label: 'Fundamental (ln 1, ln e, e⁰)' },
            { key: 'compound', label: 'Compound ln(eᵃ · eᵇ)' },
            { key: 'smallBasePowers', label: 'Small Base Powers (2ⁿ, 3ⁿ)' },
          ].map((item) => (
            <label key={item.key} className="flex items-center space-x-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={categoryConfig.categories?.[item.key] ?? true}
                onChange={(e) => {
                  const cats = { ...(categoryConfig.categories || {}) };
                  cats[item.key] = e.target.checked;
                  updateSubConfig('categories', cats);
                }}
                className="rounded border-slate-700 text-cyan-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (categoryId === 'formulas') {
    return (
      <div className="space-y-3 bg-bg-base/60 p-4 rounded-xl border border-border-subtle">
        <label className="block text-xs text-slate-400 mb-1">Identities & Shortcuts:</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[
            { key: 'diffSquares', label: 'Difference of Squares (a+b)(a-b)' },
            { key: 'nearHundred', label: 'Near Hundred (100-a)(100-b)' },
            { key: 'squaringEndsIn5', label: 'Squaring Ending in 5 (65²)' },
            { key: 'percentageFraction', label: 'Percentage Equivalences (12.5% of 64)' },
            { key: 'cubicIdentity', label: 'Cubic Algebra (a³+b³+c³−3abc)' },
            { key: 'pythagoreanTriplets', label: 'Pythagorean Triplets (√(a²+b²))' },
          ].map((item) => (
            <label key={item.key} className="flex items-center space-x-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={categoryConfig.categories?.[item.key] ?? true}
                onChange={(e) => {
                  const cats = { ...(categoryConfig.categories || {}) };
                  cats[item.key] = e.target.checked;
                  updateSubConfig('categories', cats);
                }}
                className="rounded border-slate-700 text-cyan-500"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  return null;
};
