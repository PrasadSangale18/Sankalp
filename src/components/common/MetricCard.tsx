import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: string;
  icon: LucideIcon;
  colorScheme: 'blue' | 'green' | 'amber' | 'red' | 'purple';
  subtitle?: string;
  trendLabel?: string;
  unit?: string;
  progressPercent?: number;
  onClick?: () => void;
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const COLOR_CLASSES: Record<MetricCardProps['colorScheme'], { iconBadge: string; glow: string; progressBar: string }> = {
  red: {
    iconBadge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25 shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(244,63,94,0.12),transparent_70%)]',
    progressBar: 'bg-rose-500'
  },
  amber: {
    iconBadge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25 shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.12),transparent_70%)]',
    progressBar: 'bg-amber-500'
  },
  green: {
    iconBadge: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/60 shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.12),transparent_70%)]',
    progressBar: 'bg-emerald-500 dark:bg-emerald-400'
  },
  blue: {
    iconBadge: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200/80 dark:border-indigo-800/60 shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.12),transparent_70%)]',
    progressBar: 'bg-indigo-600 dark:bg-indigo-500'
  },
  purple: {
    iconBadge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25 shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(168,85,247,0.12),transparent_70%)]',
    progressBar: 'bg-purple-500'
  },
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  trend,
  icon: Icon,
  colorScheme,
  subtitle,
  trendLabel,
  unit,
  progressPercent,
  onClick,
  loading = false,
  className = '',
  style
}) => {
  const isUp = trend?.startsWith('+');
  const isDown = trend?.startsWith('-');

  const colors = COLOR_CLASSES[colorScheme] || COLOR_CLASSES.blue;
  const Component = onClick ? 'button' : 'div';

  const badgeStyle = isUp 
    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/40'
    : isDown || trendLabel === 'alert' || trend === 'Cap Alert'
    ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200/80 dark:border-rose-800/60'
    : colorScheme === 'amber'
    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200/80 dark:border-amber-800/60'
    : colorScheme === 'purple'
    ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400 border-purple-200/80 dark:border-purple-800/60'
    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]';

  return (
    <Component
      onClick={onClick}
      className={`group relative flex flex-col justify-between p-5 rounded-[22px] sm:rounded-[26px] text-left transition-all duration-300 outline-none overflow-hidden bg-white dark:bg-[#131822] backdrop-blur-md border border-slate-200/80 dark:border-white/[0.08] shadow-[0_2px_14px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:border-slate-300 dark:hover:border-white/[0.18] hover:-translate-y-0.5 cursor-pointer ${className}`}
      style={style}
    >
      {/* Ambient Radial Color Glow */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full pointer-events-none blur-2xl opacity-75 dark:opacity-30 transition-opacity ${colors.glow}`} />

      {/* Top Specular Micro-Highlight Line */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 dark:via-indigo-400/20 to-transparent pointer-events-none" />

      {/* Top Row: Icon + Title on Left, Trend/Status Badge on Right */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <div 
            className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all duration-300 group-hover:scale-105 shrink-0 ${colors.iconBadge}`}
          >
            <Icon size={14} strokeWidth={2.2} />
          </div>
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase font-mono whitespace-nowrap shrink-0">
            {title}
          </span>
        </div>

        {trend && (
          <div 
            className={`inline-flex items-center gap-1 text-[9.5px] font-bold px-1.5 py-0.5 rounded-full border tabular-nums shrink-0 transition-colors ${badgeStyle}`}
          >
            {isUp && <TrendingUp size={11} strokeWidth={2.5} />}
            {isDown && <TrendingDown size={11} strokeWidth={2.5} />}
            <span>{trend}</span>
            {trendLabel && <span className="opacity-75 font-normal ml-0.5">{trendLabel}</span>}
          </div>
        )}
      </div>

      {/* Middle Row: Big Bold Stat Value */}
      <div className="relative z-10 my-2 flex items-baseline gap-1.5">
        <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white leading-none tabular-nums font-sans">
          {loading ? '...' : value}
        </div>
        {unit && (
          <span className="text-xs font-semibold text-[#667166] dark:text-slate-400 font-mono">
            {unit}
          </span>
        )}
      </div>

      {/* Bottom Row: Contextual Subtitle & Micro Progress Track */}
      <div className="relative z-10 flex flex-col gap-1.5 mt-auto pt-0.5">
        {subtitle && (
          <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 leading-snug truncate">
            {subtitle}
          </p>
        )}
        {typeof progressPercent === 'number' && (
          <div className="w-full h-1 bg-slate-100 dark:bg-white/[0.08] rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${colors.progressBar}`}
              style={{ width: `${Math.max(4, Math.min(100, progressPercent))}%` }}
            />
          </div>
        )}
      </div>
    </Component>
  );
};
