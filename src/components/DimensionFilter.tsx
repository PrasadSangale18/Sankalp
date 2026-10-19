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
    <div className="flex items-center overflow-x-auto py-1.5 px-0.5 [scrollbar-width:none]">
      {/* Cirrus Segmented Pill Capsule */}
      <div className="inline-flex items-center p-1 rounded-full bg-white/95 dark:bg-[#151921]/95 backdrop-blur-md border border-slate-200/90 dark:border-white/[0.08] shadow-[0_2px_12px_rgba(0,0,0,0.04)] gap-1 shrink-0">
        {dimensions.map(dim => {
          const Icon = dim.icon;
          const isActive = activeDimension === dim.id;
          return (
            <button
              key={dim.id}
              type="button"
              onClick={() => onSelectDimension(dim.id)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold shadow-xs scale-[1.02]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.06] font-medium'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white dark:text-slate-950' : dim.color}`} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{dim.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
