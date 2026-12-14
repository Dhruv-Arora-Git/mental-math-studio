import React, { useState } from 'react';
import {
  Triangle,
  Eye,
  EyeOff,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  List,
} from 'lucide-react';
import { TRIG_SECTIONS } from '../../core/math/trigonometryData';
import { StudyVaultSections } from '../../components/common/StudyVaultSections';

export const TrigonometryView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'modules' | 'all_formulas'>('modules');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(TRIG_SECTIONS[0].id);
  const [blindfold, setBlindfold] = useState<boolean>(false);
  const [revealedFormulaKeys, setRevealedFormulaKeys] = useState<Record<string, boolean>>({});
  const [hideSolutions, setHideSolutions] = useState<boolean>(true);
  const [revealedExampleIds, setRevealedExampleIds] = useState<Record<string, boolean>>({});

  const totalFormulaCount = TRIG_SECTIONS.reduce(
    (sum, sec) =>
      sum + sec.blocks.reduce((bSum, b) => bSum + (b.formulas ? b.formulas.length : 0), 0),
    0
  );

  const handleToggleBlindfold = () => {
    setBlindfold((prev) => !prev);
    setRevealedFormulaKeys({});
  };

  const handleToggleHideSolutions = () => {
    setHideSolutions((prev) => !prev);
    setRevealedExampleIds({});
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">
      {/* Header & Study Mode Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-1">
            <Triangle className="w-4 h-4" />
            AAI ATC TRIGONOMETRY VAULT
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Trigonometry Complete Revision
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1">
            All 10 PDF modules, standard &amp; special tables, recognition traps, and 24 solved examples.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleToggleBlindfold}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-mono border transition-colors ${
              blindfold
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
            }`}
            title="Hide right-hand sides of formulas so you can recall them from memory"
          >
            {blindfold ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {blindfold ? 'Blindfold: ON' : 'Blindfold Mode'}
          </button>

          {activeTab === 'modules' && (
            <button
              onClick={handleToggleHideSolutions}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-mono border transition-colors ${
                hideSolutions
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
              }`}
              title="Hide solved example steps until you click to reveal"
            >
              {hideSolutions ? <HelpCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {hideSolutions ? 'Practice Examples: ON' : 'Solutions Visible'}
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tabs under Trigonometry */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-4">
        <button
          onClick={() => setActiveTab('modules')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono border transition-colors ${
            activeTab === 'modules'
              ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300 font-semibold'
              : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Modules &amp; Examples
        </button>

        <button
          onClick={() => setActiveTab('all_formulas')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono border transition-colors ${
            activeTab === 'all_formulas'
              ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300 font-semibold'
              : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
          }`}
        >
          <List className="w-4 h-4" />
          All Formulae ({totalFormulaCount})
        </button>
      </div>

      <StudyVaultSections
        sections={TRIG_SECTIONS}
        mode={activeTab}
        selectedSectionId={selectedSectionId}
        onSelectSectionId={setSelectedSectionId}
        blindfold={blindfold}
        revealedFormulaKeys={revealedFormulaKeys}
        onToggleFormulaReveal={(key) =>
          setRevealedFormulaKeys((prev) => ({ ...prev, [key]: !prev[key] }))
        }
        hideSolutions={hideSolutions}
        revealedExampleIds={revealedExampleIds}
        onToggleExampleReveal={(id) =>
          setRevealedExampleIds((prev) => ({ ...prev, [id]: !prev[id] }))
        }
        masterTitle="Trigonometry Formulae & Shortcuts in One List"
      />
    </div>
  );
};
