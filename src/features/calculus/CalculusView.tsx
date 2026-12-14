import React, { useState } from 'react';
import {
  Sigma,
  Eye,
  EyeOff,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  List,
  Clock,
} from 'lucide-react';
import { DIFF_CALC_SECTIONS } from '../../core/math/calculusData';
import { StudyVaultSections } from '../../components/common/StudyVaultSections';

type CalculusTab = 'diff_modules' | 'diff_all_formulas' | 'integration';

export const CalculusView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CalculusTab>('diff_modules');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(DIFF_CALC_SECTIONS[0].id);
  const [blindfold, setBlindfold] = useState<boolean>(false);
  const [revealedFormulaKeys, setRevealedFormulaKeys] = useState<Record<string, boolean>>({});
  const [hideSolutions, setHideSolutions] = useState<boolean>(true);
  const [revealedExampleIds, setRevealedExampleIds] = useState<Record<string, boolean>>({});

  const totalFormulaCount = DIFF_CALC_SECTIONS.reduce(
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
            <Sigma className="w-4 h-4" />
            AAI ATC CALCULUS VAULT
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Calculus Complete Compendium
          </h1>
          <p className="text-sm sm:text-base text-text-secondary mt-1">
            Limits, Continuity, Differentiability, Differentiation Methods &amp; Integration (staged).
          </p>
        </div>

        {activeTab !== 'integration' && (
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

            {activeTab === 'diff_modules' && (
              <button
                onClick={handleToggleHideSolutions}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-mono border transition-colors ${
                  hideSolutions
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
                }`}
                title="Hide solved example steps until you click to reveal"
              >
                {hideSolutions ? (
                  <HelpCircle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                {hideSolutions ? 'Practice Examples: ON' : 'Solutions Visible'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Sub-Tabs under Calculus */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-4">
        <button
          onClick={() => setActiveTab('diff_modules')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono border transition-colors ${
            activeTab === 'diff_modules'
              ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300 font-semibold'
              : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Differential Calculus
        </button>

        <button
          onClick={() => setActiveTab('diff_all_formulas')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono border transition-colors ${
            activeTab === 'diff_all_formulas'
              ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300 font-semibold'
              : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
          }`}
        >
          <List className="w-4 h-4" />
          All Diff Formulae ({totalFormulaCount})
        </button>

        <button
          onClick={() => setActiveTab('integration')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono border transition-colors ${
            activeTab === 'integration'
              ? 'bg-amber-500/15 border-amber-500/50 text-amber-300 font-semibold'
              : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
          }`}
        >
          <Clock className="w-4 h-4" />
          Integration
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
            LATER
          </span>
        </button>
      </div>

      {activeTab === 'integration' ? (
        <div className="rounded-2xl border border-amber-500/30 bg-bg-surface p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-amber-300 text-xs font-mono uppercase tracking-widest">
            <Clock className="w-4 h-4" />
            INTEGRATION SECTOR · STANDBY
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">
              Integral Calculus Module (Scheduled Next)
            </h2>
            <p className="text-sm sm:text-base text-text-secondary mt-2 leading-relaxed">
              This dedicated tab is reserved for your Integral Calculus notes and PDF — following the
              exact same single-column format, standard tables, shortcuts, blindfold formula sheet, and
              solved examples.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[
              { code: 'INT-01', title: 'Standard Integrals & Substitution' },
              { code: 'INT-02', title: 'Integration by Parts & Special Forms' },
              { code: 'INT-03', title: 'Partial Fractions & Rational Forms' },
              { code: 'INT-04', title: 'Definite Integrals, King’s Rule & Area' },
            ].map((item) => (
              <div
                key={item.code}
                className="rounded-lg border border-border-subtle bg-bg-base/70 px-4 py-3 flex items-center gap-3"
              >
                <span className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded">
                  {item.code}
                </span>
                <span className="text-sm font-medium text-text-secondary">{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <StudyVaultSections
          sections={DIFF_CALC_SECTIONS}
          mode={activeTab === 'diff_all_formulas' ? 'all_formulas' : 'modules'}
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
          masterTitle="Differential Calculus Formulae & Rules in One List"
        />
      )}
    </div>
  );
};
