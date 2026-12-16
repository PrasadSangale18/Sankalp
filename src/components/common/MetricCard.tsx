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
    iconBadge: 'status-badge-danger shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(239,68,68,0.12),transparent_70%)]',
    progressBar: 'bg-[var(--status-danger)]'
  },
  amber: {
    iconBadge: 'status-badge-warning shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.12),transparent_70%)]',
    progressBar: 'bg-[var(--status-warning)]'
  },
  green: {
    iconBadge: 'status-badge-success shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(34,197,94,0.10),transparent_70%)]',
    progressBar: 'bg-[var(--status-success)]'
  },
  blue: {
    iconBadge: 'status-badge-info shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.10),transparent_70%)]',
    progressBar: 'bg-[var(--status-info)]'
  },
  purple: {
    iconBadge: 'bg-[var(--hl-lilac)] text-[var(--hl-lilac-text)] border-[var(--border-default)] shadow-xs',
    glow: 'bg-[radial-gradient(ellipse_at_top_right,rgba(168,85,247,0.10),transparent_70%)]',
    progressBar: 'bg-[var(--hl-lilac-text)]'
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

  const colors = COLOR_CLASSES[colorScheme] || COLOR_CLASSES.green;
  const Component = onClick ? 'button' : 'div';
  const interactiveProps = onClick ? { type: 'button' as const } : {};

  const badgeStyle = isUp 
    ? 'status-badge-success'
    : isDown || trendLabel === 'alert' || trend === 'Cap Alert'
    ? 'status-badge-danger'
    : colorScheme === 'amber'
    ? 'status-badge-warning'
    : colorScheme === 'purple'
    ? 'bg-[var(--hl-lilac)] text-[var(--hl-lilac-text)] border-[var(--border-default)]'
    : 'status-badge-neutral';

  return (
    <Component
      onClick={onClick}
      {...interactiveProps}
      aria-label={onClick ? `${title}: ${value}${unit ? ' ' + unit : ''}` : undefined}
      className={`group relative flex flex-col justify-between p-5 rounded-2xl text-left transition-all duration-200 outline-none overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:border-[var(--border-strong)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 cursor-pointer ${className}`}
      style={style}
    >
      {/* Top Specular Bevel Hairline (Prahari Dimensional Catch) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 dark:via-white/15 to-transparent" />

      {/* Ambient Radial Color Glow (Prahari Subtle Lighting) */}
      <div className={`absolute -top-12 -right-12 w-36 h-36 rounded-full pointer-events-none blur-2xl opacity-45 dark:opacity-35 transition-opacity ${colors.glow}`} />

      {/* Top Row: Title in Monospace Small Caps on Left, Soft Colored Icon on Right (Prahari Layout) */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
        <span className="text-[10.5px] uppercase font-mono tracking-wider font-bold text-[var(--text-secondary)] truncate">
          {title}
        </span>

        <div 
          className={`w-7 h-7 rounded-xl flex items-center justify-center border transition-transform duration-200 group-hover:scale-105 shrink-0 ${colors.iconBadge}`}
        >
          <Icon size={14} strokeWidth={2.2} />
        </div>
      </div>

      {/* Middle Row: Giant Stat Value with Trend Pill or Bento Progress Ring */}
      <div className="relative z-10 my-1.5 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-[var(--text-primary)] font-sans">
            {loading ? '...' : value}
          </span>
          {unit && (
            <span className="text-xs font-semibold text-[var(--text-tertiary)] font-mono">
              {unit}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {trend && (
            <div 
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums shrink-0 transition-colors ${badgeStyle}`}
            >
              {isUp && <TrendingUp size={11} strokeWidth={2.5} />}
              {isDown && <TrendingDown size={11} strokeWidth={2.5} />}
              <span className="truncate">{trend}</span>
              {trendLabel && (
                <span className="opacity-75 text-[10px] font-normal font-sans ml-0.5 hidden sm:inline">
                  {trendLabel}
                </span>
              )}
            </div>
          )}

          {typeof progressPercent === 'number' && (() => {
            const clamped = Math.max(0, Math.min(100, progressPercent));
            const r = 14;
            const c = 2 * Math.PI * r;
            const offset = c - (clamped / 100) * c;
            const strokeColor =
              colorScheme === 'red' ? 'var(--status-danger)' :
              colorScheme === 'amber' ? 'var(--status-warning)' :
              colorScheme === 'blue' ? 'var(--status-info)' :
              colorScheme === 'purple' ? 'var(--hl-lilac-text)' :
              'var(--status-success)';
            return (
              <svg width="36" height="36" viewBox="0 0 36 36" className="shrink-0 -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r={r} fill="none" stroke="var(--bg-surface-elevated)" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r={r}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={c}
                  strokeDashoffset={offset}
                  className="transition-all duration-500"
                />
              </svg>
            );
          })()}
        </div>
      </div>

      {/* Bottom Row: Contextual Subtitle & Micro Progress Track */}
      <div className="relative z-10 flex flex-col gap-2 mt-auto pt-1">
        {subtitle && (
          <p className="text-xs text-[var(--text-tertiary)] leading-snug line-clamp-1">
            {subtitle}
          </p>
        )}
        {typeof progressPercent === 'number' && (
          <div className="w-full h-1.5 bg-[var(--bg-surface-elevated)] rounded-full overflow-hidden">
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
