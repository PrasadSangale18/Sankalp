import React from 'react';
import { Layers, Activity, Brain, HeartHandshake, Sparkles, DollarSign } from 'lucide-react';
import type { PillarId } from '../theme/tokens';

export type DimensionFilterId = PillarId | 'all';

interface DimensionFilterProps {
  activeDimension: DimensionFilterId | string;
  onSelectDimension: (dim: DimensionFilterId) => void;
}

export const DimensionFilter: React.FC<DimensionFilterProps> = ({
  activeDimension,
  onSelectDimension
}) => {
  const dimensions: { id: DimensionFilterId; label: string; icon: any; color: string; title?: string }[] = [
    { id: 'all', label: 'All in One', icon: Layers, color: 'text-emerald-500', title: 'All tasks from every pillar' },
    { id: 'physical', label: 'Physical', icon: Activity, color: 'text-emerald-500' },
    { id: 'mental', label: 'Mental', icon: Brain, color: 'text-sky-500' },
    { id: 'relational', label: 'Relational', icon: HeartHandshake, color: 'text-rose-500' },
    { id: 'spiritual', label: 'Spiritual', icon: Sparkles, color: 'text-purple-500' },
    { id: 'financial', label: 'Financial', icon: DollarSign, color: 'text-cyan-400' },
  ];

  return (
    <div className="flex items-center overflow-x-auto py-1.5 px-0.5 [scrollbar-width:none]">
      {/* Cirrus Segmented Pill Capsule */}
      <div className="inline-flex items-center p-1 rounded-full bg-white dark:bg-[#181F19] backdrop-blur-md border border-[#E1E8DF] dark:border-[#303B30] shadow-[0_2px_12px_rgba(46,125,91,0.06)] gap-1 shrink-0">
        {dimensions.map(dim => {
          const Icon = dim.icon;
          const isActive = activeDimension === dim.id;
          return (
            <button
              key={dim.id}
              type="button"
              onClick={() => onSelectDimension(dim.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11.5px] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white font-bold text-xs shadow-sm shadow-[#2E7D5B]/30 scale-[1.02]'
                  : 'text-[#667166] dark:text-[#A5B0A3] hover:text-[#202820] dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-[#202A21] font-medium'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : dim.color}`} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{dim.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
