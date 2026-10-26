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
    iconBadge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25 shadow-[0_0_15px_rgba(244,63,94,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(244,63,94,0.14),transparent_70%)]'
  },
  amber: {
    iconBadge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25 shadow-[0_0_15px_rgba(245,158,11,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.14),transparent_70%)]'
  },
  green: {
    iconBadge: 'bg-[#EAF2E8] dark:bg-[#243528] text-[#2E7D5B] dark:text-[#72C68B] border-[#A3B89B]/30 dark:border-[#39845A]/30 shadow-[0_0_15px_rgba(46,125,91,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(46,125,91,0.14),transparent_70%)]'
  },
  blue: {
    iconBadge: 'bg-[#EAF2E8] dark:bg-[#243528] text-[#2E7D5B] dark:text-[#72C68B] border-[#A3B89B]/30 dark:border-[#39845A]/30 shadow-[0_0_15px_rgba(46,125,91,0.15)]',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(46,125,91,0.14),transparent_70%)]'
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
      className={`group relative flex flex-col justify-between p-5 sm:p-6 arch-alcove cove-lighting rounded-[26px] sm:rounded-[30px] text-left transition-all duration-300 outline-none overflow-hidden bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-[0_4px_20px_rgba(46,125,91,0.05)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.25)] hover:shadow-[0_12px_36px_rgba(46,125,91,0.12)] dark:hover:shadow-[0_14px_40px_rgba(0,0,0,0.4)] hover:border-[#A3B89B] dark:hover:border-[#39845A] hover:-translate-y-0.5 cursor-pointer ${className}`}
      style={style}
    >
      {/* Ambient Radial Color Glow */}
      <div className={`absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none blur-2xl opacity-75 dark:opacity-30 transition-opacity ${colors.glow}`} />

      {/* Top Specular Micro-Highlight Line */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#2E7D5B]/20 dark:via-white/10 to-transparent pointer-events-none" />

      {/* Header with Title and Icon */}
      <div className="relative z-10 flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div 
            className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-300 group-hover:scale-105 shrink-0 ${colors.iconBadge}`}
          >
            <Icon size={14} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#667166] dark:text-[#A5B0A3] tracking-tight uppercase font-mono">
            {title}
          </span>
        </div>
      </div>
      {subtitle && (
        <p className="relative z-10 text-[10px] font-medium text-[#667166] dark:text-[#A5B0A3] leading-snug line-clamp-2">
          {subtitle}
        </p>
      )}

      {/* Main Big Bold Stat */}
      <div className="relative z-10 mt-1">
        <div className="text-3xl sm:text-4xl font-black tracking-tight text-[#202820] dark:text-white leading-none tabular-nums font-sans">
          {loading ? '...' : value}
        </div>
      </div>

      {/* Trend Pill (Cirrus Signature Green / Neutral Pill) */}
      <div className="relative z-10 flex items-center justify-between gap-2 mt-3 pt-1">
        {trend ? (
          <div 
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border tabular-nums transition-all ${
              isUp ? 'bg-[#EAF2E8] text-[#2E7D5B] dark:bg-emerald-950/40 dark:text-emerald-400 border-[#A3B89B]/50 dark:border-emerald-800/60' :
              isDown ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200/80 dark:border-rose-800/60' :
              trendLabel === 'alert' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-200/80 dark:border-rose-800/60' :
              'bg-[#F7F9F6] dark:bg-white/[0.06] text-[#667166] dark:text-slate-300 border-[#E1E8DF] dark:border-white/[0.08]'
            }`}
          >
            {isUp && <TrendingUp size={11} strokeWidth={2.5} />}
            {isDown && <TrendingDown size={11} strokeWidth={2.5} />}
            <span>{trend}</span>
            {trendLabel && <span className="opacity-75 font-normal ml-0.5">{trendLabel}</span>}
          </div>
        ) : (
          <div className="h-5" />
        )}

        {/* Cirrus Micro Segmented Indicator Bar */}
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
          <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        </div>
      </div>
    </Component>
  );
};

