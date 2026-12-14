import React, { useState } from 'react';
import { 
  Calculator, 
  Hash, 
  Plus, 
  Minus, 
  X as MulIcon, 
  Divide, 
  Binary, 
  Sigma, 
  Shuffle, 
  Bookmark, 
  ChevronRight 
} from 'lucide-react';
import { CategoryId, SessionConfig } from '../../types';
import { CategoryConfigModal } from './configs/CategoryConfigModal';
import { AnalyticsService } from '../../core/analytics/stats';
import { StorageService } from '../../core/storage/db';

interface CategoryHubViewProps {
  onStartSession: (config: SessionConfig) => void;
  onOpenMixed: () => void;
}

export const CategoryHubView: React.FC<CategoryHubViewProps> = ({
  onStartSession,
  onOpenMixed,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);

  const sessions = StorageService.getSessions();
  const breakdown = AnalyticsService.calculateCategoryBreakdown(sessions);

  const categories = [
    {
      id: 'tables' as CategoryId,
      title: 'Multiplication Tables',
      subtitle: 'Single & multi-table drill with normal sequence and Dodge Mode shuffle.',
      icon: Hash,
      color: 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400',
    },
    {
      id: 'squares_cubes' as CategoryId,
      title: 'Squares and Cubes',
      subtitle: 'Direct powers and guaranteed integer root calculations (√x, ∛x).',
      icon: Calculator,
      color: 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400',
    },
    {
      id: 'addition' as CategoryId,
      title: 'Addition',
      subtitle: '2 to 5 operands, customizable digit lengths, and carry-intensity filters.',
      icon: Plus,
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400',
    },
    {
      id: 'subtraction' as CategoryId,
      title: 'Subtraction',
      subtitle: 'Minuend/subtrahend digit control, positive-only results, and borrowing.',
      icon: Minus,
      color: 'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-400',
    },
    {
      id: 'multiplication' as CategoryId,
      title: 'Multiplication',
      subtitle: 'Single × Single to Triple × Triple, fixed multipliers, and table presets.',
      icon: MulIcon,
      color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-400',
    },
    {
      id: 'division' as CategoryId,
      title: 'Division',
      subtitle: 'Exact integer division, remainder drills, and decimal precision.',
      icon: Divide,
      color: 'from-violet-500/20 to-purple-500/20 border-violet-500/30 text-violet-400',
    },
    {
      id: 'logarithms' as CategoryId,
      title: 'Logarithms',
      subtitle: 'Evaluation, product/quotient/power properties, and change of base.',
      icon: Binary,
      color: 'from-rose-500/20 to-pink-500/20 border-rose-500/30 text-rose-400',
    },
    {
      id: 'exponentials' as CategoryId,
      title: 'Exponentials & Number e',
      subtitle: 'Natural logarithms ln(eⁿ), inverse identities e^(ln x), and powers.',
      icon: Sigma,
      color: 'from-emerald-500/20 to-cyan-500/20 border-emerald-500/30 text-emerald-400',
    },
    {
      id: 'formulas' as CategoryId,
      title: 'Formula Practice',
      subtitle: 'Difference of squares, near-100 base, squaring ending in 5, percentages.',
      icon: Bookmark,
      color: 'from-fuchsia-500/20 to-pink-500/20 border-fuchsia-500/30 text-fuchsia-400',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-subtle">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Practice Category Hub
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Choose a dedicated discipline to sharpen, or combine them in Mixed Practice.
          </p>
        </div>

        <button
          onClick={onOpenMixed}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold shadow-lg shadow-cyan-500/20 transition-all hover:scale-[1.02] self-start sm:self-auto"
        >
          <Shuffle className="w-4 h-4" />
          <span>Launch Mixed Practice Studio</span>
        </button>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const stat = breakdown[cat.id];

          return (
            <div
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="group p-5 rounded-2xl bg-bg-surface border border-border-subtle hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between hover:bg-bg-elevated/40"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br border flex items-center justify-center ${cat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  {stat && stat.totalQuestions > 0 ? (
                    <div className="flex items-center space-x-2 text-xs font-mono">
                      <span className={`px-2 py-0.5 rounded border ${
                        stat.accuracy >= 90
                          ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                          : 'bg-amber-950/40 border-amber-500/30 text-amber-400'
                      }`}>
                        {stat.accuracy}% acc
                      </span>
                      <span className="text-slate-400">
                        {(stat.avgSpeedMs / 1000).toFixed(1)}s
                      </span>
                    </div>
                  ) : (
                    <span className="text-[11px] font-mono text-slate-500">Unpractised</span>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                  {cat.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {cat.subtitle}
                </p>
              </div>

              <div className="pt-5 mt-4 border-t border-border-subtle/60 flex items-center justify-between text-xs font-medium text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                <span>Configure & Start</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Configuration Modal */}
      {selectedCategory && (
        <CategoryConfigModal
          categoryId={selectedCategory}
          isOpen={true}
          onClose={() => setSelectedCategory(null)}
          onStartSession={(cfg) => {
            setSelectedCategory(null);
            onStartSession(cfg);
          }}
        />
      )}
    </div>
  );
};
