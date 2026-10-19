import React from 'react';
import { Activity, Brain, HeartHandshake, Sparkles, DollarSign } from 'lucide-react';
import type { PillarId } from '../theme/tokens';

interface DimensionFilterProps {
  activeDimension: PillarId | string;
  onSelectDimension: (dim: PillarId) => void;
}

export const DimensionFilter: React.FC<DimensionFilterProps> = ({
  activeDimension,
  onSelectDimension
}) => {
  const dimensions: { id: PillarId; label: string; icon: any; color: string }[] = [
    { id: 'physical', label: 'Physical', icon: Activity, color: 'text-emerald-500' },
    { id: 'mental', label: 'Mental', icon: Brain, color: 'text-sky-500' },
    { id: 'relational', label: 'Relational', icon: HeartHandshake, color: 'text-rose-500' },
    { id: 'spiritual', label: 'Spiritual', icon: Sparkles, color: 'text-purple-500' },
    { id: 'financial', label: 'Financial', icon: DollarSign, color: 'text-cyan-400' },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto py-1 px-1 [scrollbar-width:none]">
      {dimensions.map(dim => {
        const Icon = dim.icon;
        const isActive = activeDimension === dim.id;
        return (
          <button
            key={dim.id}
            type="button"
            onClick={() => onSelectDimension(dim.id)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs transition-all duration-200 cursor-pointer whitespace-nowrap border shrink-0 ${
              isActive
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-600 dark:text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.25)] font-bold scale-[1.02]'
                : 'bg-white/80 dark:bg-[#141A22]/90 backdrop-blur-md text-slate-600 dark:text-slate-400 border-slate-200/90 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.18] hover:bg-slate-50 dark:hover:bg-[#19222c] hover:text-slate-900 dark:hover:text-slate-200 shadow-2xs'
            }`}
          >
            {isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.8)] shrink-0" />
            )}
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : dim.color}`} strokeWidth={1.8} />
            <span>{dim.label}</span>
          </button>
        );
      })}
    </div>
  );
};
