import React from 'react';
import {
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Zap,
  Compass,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Layers,
} from 'lucide-react';
import { MathDisplay } from './MathDisplay';
import type {
  TrigBlockKind,
  TrigContentBlock,
  TrigExample,
  TrigFormulaItem,
  TrigSection,
  TrigTable,
} from '../../core/math/trigonometryData';

const BLOCK_STYLES: Record<
  TrigBlockKind,
  {
    badge: string;
    border: string;
    bg: string;
    heading: string;
    icon: React.FC<{ className?: string }>;
    tag: string;
  }
> = {
  formula: {
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    border: 'border-border-subtle',
    bg: 'bg-bg-surface',
    heading: 'text-cyan-400',
    icon: Compass,
    tag: 'FORMULA',
  },
  shortcut: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/[0.04]',
    heading: 'text-emerald-400',
    icon: Zap,
    tag: 'SHORTCUT',
  },
  strategy: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/[0.04]',
    heading: 'text-amber-400',
    icon: BookOpen,
    tag: 'STRATEGY',
  },
  trap: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    border: 'border-rose-500/30',
    bg: 'bg-rose-500/[0.05]',
    heading: 'text-rose-400',
    icon: AlertTriangle,
    tag: 'TRAP ALERT',
  },
};

export interface StudyVaultSectionsProps {
  sections: TrigSection[];
  mode: 'modules' | 'all_formulas';
  selectedSectionId: string;
  onSelectSectionId: (id: string) => void;
  blindfold: boolean;
  revealedFormulaKeys: Record<string, boolean>;
  onToggleFormulaReveal: (key: string) => void;
  hideSolutions: boolean;
  revealedExampleIds: Record<string, boolean>;
  onToggleExampleReveal: (id: string) => void;
  masterTitle?: string;
}

export const StudyVaultSections: React.FC<StudyVaultSectionsProps> = ({
  sections,
  mode,
  selectedSectionId,
  onSelectSectionId,
  blindfold,
  revealedFormulaKeys,
  onToggleFormulaReveal,
  hideSolutions,
  revealedExampleIds,
  onToggleExampleReveal,
  masterTitle = 'Formulae & Shortcuts in One List',
}) => {
  const isAll = selectedSectionId === 'all';
  const activeIndex = sections.findIndex((s) => s.id === selectedSectionId);
  const visibleSections: TrigSection[] = isAll
    ? sections
    : activeIndex >= 0
      ? [sections[activeIndex]]
      : [sections[0]];

  const totalFormulaCount = sections.reduce(
    (sum, sec) =>
      sum + sec.blocks.reduce((bSum, b) => bSum + (b.formulas ? b.formulas.length : 0), 0),
    0
  );

  const renderFormulaRow = (f: TrigFormulaItem, key: string, kind: TrigBlockKind) => {
    const hasRhs = Boolean(f.rhs);
    const isMasked = blindfold && hasRhs && !revealedFormulaKeys[key];
    const sep = f.separator ?? '=';

    return (
      <div
        key={key}
        onClick={() => blindfold && hasRhs && onToggleFormulaReveal(key)}
        className={`rounded-lg border border-border-subtle/80 bg-bg-base/70 px-4 py-3.5 transition-colors ${
          blindfold && hasRhs ? 'cursor-pointer hover:border-cyan-500/40' : ''
        }`}
      >
        {f.label && (
          <div className="text-xs font-mono uppercase tracking-wider text-text-muted mb-1.5">
            {f.label}
          </div>
        )}
        <div className="overflow-x-auto pb-0.5">
          <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-2 text-lg sm:text-xl text-text-primary leading-relaxed">
            <MathDisplay math={f.lhs} />
            {hasRhs && (
              <>
                <span className="text-text-muted font-mono text-base">{sep}</span>
                {isMasked ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-bg-elevated border border-cyan-500/30 text-xs font-mono text-cyan-300 select-none">
                    <Eye className="w-3.5 h-3.5" />
                    Tap to reveal
                  </span>
                ) : (
                  <span className={kind === 'trap' ? 'text-rose-300' : 'text-emerald-300'}>
                    <MathDisplay math={f.rhs!} />
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderBlock = (block: TrigContentBlock) => {
    const style = BLOCK_STYLES[block.kind];
    const Icon = style.icon;

    return (
      <div
        key={block.id}
        className={`rounded-xl border ${style.border} ${style.bg} p-5 sm:p-6 space-y-4`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-mono uppercase tracking-wider ${style.badge}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {style.tag}
              </span>
              <h3 className={`text-lg font-semibold ${style.heading}`}>{block.title}</h3>
            </div>
            {block.subtitle && (
              <p className="text-sm text-text-secondary mt-1">{block.subtitle}</p>
            )}
          </div>
        </div>

        {block.formulas && block.formulas.length > 0 && (
          <div className="space-y-3">
            {block.formulas.map((f, idx) =>
              renderFormulaRow(f, `${block.id}-f-${idx}`, block.kind)
            )}
          </div>
        )}

        {block.bullets && block.bullets.length > 0 && (
          <div className="space-y-2.5">
            {block.bullets.map((b, idx) => (
              <div
                key={`${block.id}-b-${idx}`}
                className="rounded-lg border border-border-subtle/70 bg-bg-base/60 px-4 py-3 text-sm sm:text-base text-text-secondary leading-relaxed"
              >
                <div className="flex flex-col gap-1.5">
                  <div>
                    <span className="font-semibold text-text-primary">{b.lead}: </span>
                    <span>{b.text}</span>
                  </div>
                  {b.math && (
                    <div className="overflow-x-auto pt-1 text-base sm:text-lg text-cyan-300">
                      <MathDisplay math={b.math} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {block.note && (
          <div className="text-xs sm:text-sm text-text-muted border-t border-border-subtle/70 pt-3 font-mono">
            NOTE: {block.note}
          </div>
        )}
      </div>
    );
  };

  const renderTable = (table: TrigTable) => (
    <div
      key={table.id}
      className="rounded-xl border border-border-subtle bg-bg-surface p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-cyan-400">{table.title}</h3>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border-subtle">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-bg-elevated border-b border-border-subtle">
              {table.headers.map((h, idx) => (
                <th
                  key={idx}
                  className="px-4 py-3 text-sm sm:text-base font-mono font-semibold text-cyan-300 whitespace-nowrap"
                >
                  <MathDisplay math={h} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle/70">
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-bg-elevated/40 transition-colors">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-4 py-3 text-base sm:text-lg whitespace-nowrap ${
                      cIdx === 0
                        ? 'font-semibold text-text-primary bg-bg-base/40'
                        : 'text-emerald-300'
                    }`}
                  >
                    <MathDisplay math={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {table.tip && (
        <p className="text-xs sm:text-sm text-amber-300/90 font-mono">TIP: {table.tip}</p>
      )}
    </div>
  );

  const renderExample = (ex: TrigExample) => {
    const isRevealed = !hideSolutions || Boolean(revealedExampleIds[ex.id]);

    return (
      <div
        key={ex.id}
        className="rounded-xl border border-border-subtle bg-bg-surface p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-xs font-mono font-semibold text-cyan-300">
              {ex.code}
            </span>
            <h4 className="text-base sm:text-lg font-semibold text-text-primary">{ex.title}</h4>
          </div>

          {hideSolutions && (
            <button
              onClick={() => onToggleExampleReveal(ex.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                isRevealed
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-bg-elevated border-border-subtle text-cyan-300 hover:border-cyan-500/40'
              }`}
            >
              {isRevealed ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" /> Hide Solution
                </>
              ) : (
                <>
                  <HelpCircle className="w-3.5 h-3.5" /> Solve & Reveal
                </>
              )}
            </button>
          )}
        </div>

        <div className="rounded-lg border border-border-subtle bg-bg-base/80 p-4 space-y-2">
          {ex.questionText && (
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
              {ex.questionText}
            </p>
          )}
          {ex.questionMath && (
            <div className="overflow-x-auto text-lg sm:text-xl text-text-primary pt-0.5">
              <MathDisplay math={ex.questionMath} />
            </div>
          )}
        </div>

        {isRevealed ? (
          <div className="space-y-3 pt-1">
            <div className="text-xs font-mono uppercase tracking-wider text-text-muted">
              Step-by-Step Solution
            </div>
            <div className="space-y-2.5">
              {ex.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-border-subtle/60 bg-bg-base/50 px-4 py-3 space-y-1.5"
                >
                  {step.text && (
                    <p className="text-sm sm:text-base text-text-secondary">{step.text}</p>
                  )}
                  {step.math && (
                    <div className="overflow-x-auto text-base sm:text-lg text-cyan-300">
                      <MathDisplay math={step.math} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-emerald-500/35 bg-emerald-500/[0.07] px-4 py-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Answer
              </span>
              <div className="overflow-x-auto text-lg sm:text-xl text-emerald-300 font-semibold">
                <MathDisplay math={ex.answerMath} />
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => onToggleExampleReveal(ex.id)}
            className="w-full py-3 rounded-lg border border-dashed border-cyan-500/30 bg-bg-base/40 text-sm font-mono text-cyan-300 hover:bg-cyan-500/[0.06] transition-colors"
          >
            Calculate mentally first — click here to reveal solution & answer
          </button>
        )}
      </div>
    );
  };

  if (mode === 'all_formulas') {
    return (
      <div className="space-y-8">
        <div className="rounded-xl border border-cyan-500/30 bg-bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              MASTER FORMULA SHEET
            </div>
            <h2 className="text-xl font-bold text-text-primary mt-0.5">
              All {totalFormulaCount} {masterTitle}
            </h2>
          </div>
          <span className="text-xs font-mono text-text-muted">
            {blindfold
              ? 'Tap any formula to reveal RHS'
              : `Full sweep · Sections 01–${sections[sections.length - 1]?.number ?? ''}`}
          </span>
        </div>

        {sections.map((sec) => {
          const formulaBlocks = sec.blocks.filter((b) => b.formulas && b.formulas.length > 0);
          if (formulaBlocks.length === 0) return null;

          return (
            <section key={`all-${sec.id}`} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-border-subtle pb-2">
                <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-xs font-mono font-semibold text-cyan-300">
                  SEC {sec.number}
                </span>
                <h3 className="text-lg font-semibold text-text-primary">{sec.title}</h3>
              </div>

              {formulaBlocks.map((block) => (
                <div
                  key={`all-${block.id}`}
                  className="rounded-xl border border-border-subtle bg-bg-surface p-5 space-y-3"
                >
                  <div className="text-sm font-mono uppercase tracking-wider text-cyan-400">
                    {block.title}
                  </div>
                  <div className="space-y-2.5">
                    {block.formulas!.map((f, idx) =>
                      renderFormulaRow(f, `all-${block.id}-f-${idx}`, block.kind)
                    )}
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {/* Section Navigation Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-text-muted">
          <span>Select Section ({sections.length} Modules)</span>
          <button
            onClick={() => onSelectSectionId(isAll ? sections[0].id : 'all')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors ${
              isAll
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-bg-surface border-border-subtle text-text-secondary hover:text-text-primary'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {isAll ? 'Viewing All Sections' : 'Show All Together'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {sections.map((sec) => {
            const active = selectedSectionId === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => onSelectSectionId(sec.id)}
                className={`text-left px-3 py-2.5 rounded-lg border transition-colors ${
                  active
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300'
                    : 'bg-bg-surface border-border-subtle text-text-secondary hover:border-border-focus hover:text-text-primary'
                }`}
              >
                <div className="text-[11px] font-mono opacity-80">SEC {sec.number}</div>
                <div className="text-xs sm:text-sm font-medium truncate">{sec.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sections Content */}
      <div className="space-y-10">
        {visibleSections.map((section) => (
          <section key={section.id} className="space-y-5">
            <div className="rounded-xl border border-cyan-500/30 bg-bg-surface p-5 sm:p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-cyan-400">
                SECTION {section.number}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-text-primary mt-1">
                {section.title}
              </h2>
              <p className="text-sm sm:text-base text-text-secondary mt-1.5">
                {section.summary}
              </p>
            </div>

            <div className="space-y-4">{section.blocks.map(renderBlock)}</div>

            {section.tables && section.tables.length > 0 && (
              <div className="space-y-4">{section.tables.map(renderTable)}</div>
            )}

            {section.examples.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                  <h3 className="text-base sm:text-lg font-mono uppercase tracking-wider text-cyan-400">
                    Solved Examples ({section.examples.length})
                  </h3>
                  <span className="text-xs font-mono text-text-muted">
                    {hideSolutions ? 'Click any card to check your working' : 'All solutions expanded'}
                  </span>
                </div>
                <div className="space-y-4">{section.examples.map(renderExample)}</div>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Prev / Next Section Footer */}
      {!isAll && activeIndex >= 0 && (
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-border-subtle">
          <button
            onClick={() => activeIndex > 0 && onSelectSectionId(sections[activeIndex - 1].id)}
            disabled={activeIndex === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border-subtle bg-bg-surface text-sm font-mono text-text-secondary hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            {activeIndex > 0 ? `SEC ${sections[activeIndex - 1].number}` : 'Start'}
          </button>

          <span className="text-xs font-mono text-text-muted">
            {activeIndex + 1} / {sections.length}
          </span>

          <button
            onClick={() =>
              activeIndex < sections.length - 1 &&
              onSelectSectionId(sections[activeIndex + 1].id)
            }
            disabled={activeIndex === sections.length - 1}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border-subtle bg-bg-surface text-sm font-mono text-text-secondary hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {activeIndex < sections.length - 1 ? `SEC ${sections[activeIndex + 1].number}` : 'End'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
};
