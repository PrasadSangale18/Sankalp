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
  onClick?: () => void;
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const COLOR_CLASSES: Record<MetricCardProps['colorScheme'], { iconBadge: string; glow: string }> = {
  red: {
    iconBadge: 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-500/25 shadow-[0_0_15px_rgba(244,63,94,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(244,63,94,0.14),transparent_70%)]'
  },
  amber: {
    iconBadge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25 shadow-[0_0_15px_rgba(99,102,241,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.14),transparent_70%)]'
  },
  green: {
    iconBadge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 shadow-[0_0_15px_rgba(16,185,129,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.14),transparent_70%)]'
  },
  blue: {
    iconBadge: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/25 shadow-[0_0_15px_rgba(14,165,233,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(14,165,233,0.14),transparent_70%)]'
  },
  purple: {
    iconBadge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25 shadow-[0_0_15px_rgba(168,85,247,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(168,85,247,0.14),transparent_70%)]'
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
  onClick,
  loading = false,
  className = '',
  style
}) => {
  const isUp = trend?.startsWith('+');
  const isDown = trend?.startsWith('-');

  const colors = COLOR_CLASSES[colorScheme] || COLOR_CLASSES.blue;
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      onClick={onClick}
      className={`group relative flex flex-col justify-between p-5 rounded-2xl text-left transition-all duration-300 outline-none overflow-hidden bg-white/90 dark:bg-[#111720]/90 backdrop-blur-md border border-slate-200/50 dark:border-white/[0.05] hover:bg-slate-50/90 dark:hover:bg-[#161e2a] hover:border-slate-300/60 dark:hover:border-white/[0.15] shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.5)] hover:-translate-y-0.5 ${className}`}
      style={style}
    >
      {/* Ambient Radial Accent Glow */}
      <div className={`absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-60 group-hover:opacity-100 ${colors.glow}`} />

      {/* Top Specular Micro-Highlight Line */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-slate-300/60 dark:via-white/20 to-transparent pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
          {title}
        </span>
        <div 
          className={`p-2.5 rounded-xl border flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${colors.iconBadge}`}
        >
          <Icon size={16} strokeWidth={2.2} />
        </div>
      </div>

      {/* Main Stat & Trend */}
      <div className="relative z-10 flex items-baseline justify-between gap-2 flex-wrap mt-1">
        <div className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-white leading-none tabular-nums drop-shadow-xs">
          {loading ? '...' : value}
        </div>

        {trend && (
          <div 
            className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border tabular-nums transition-all ${
              isUp ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]' :
              isDown ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.2)]' :
              trendLabel === 'alert' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.25)]' :
              'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-200 border-slate-200 dark:border-white/[0.1]'
            }`}
          >
            {isUp && <TrendingUp size={12} strokeWidth={2.4} />}
            {isDown && <TrendingDown size={12} strokeWidth={2.4} />}
            <span>{trend}</span>
            {trendLabel && <span className="text-[10px] opacity-80 font-normal ml-0.5">{trendLabel}</span>}
          </div>
        )}
      </div>

      {/* Subtitle */}
      {subtitle && (
        <div className="relative z-10 text-xs text-slate-500 dark:text-slate-400 tracking-tight mt-2.5 flex items-center gap-1.5 truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0" />
          <span className="truncate">{subtitle}</span>
        </div>
      )}
    </Component>
  );
};

