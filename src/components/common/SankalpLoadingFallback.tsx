import React from 'react';

interface SankalpLoadingFallbackProps {
  message?: string;
  minHeight?: string | number;
}

/**
 * Premium Shimmering Suspense Fallback (Linear / Apple Pro grade).
 * Provides instantaneous visual continuity and structural skeleton feedback,
 * completely eliminating layout shifts and blank flashes during lazy chunk loading.
 */
export const SankalpLoadingFallback: React.FC<SankalpLoadingFallbackProps> = ({
  message = 'Loading workspace...',
  minHeight = '320px',
}) => {
  return (
    <div 
      className="relative w-full overflow-hidden flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200 select-none"
      style={{ minHeight }}
      aria-busy="true"
      aria-label={message}
    >
      {/* Top Hairline High-Velocity Streaming Indicator */}
      <div className="fixed top-0 inset-x-0 h-[2px] z-50 overflow-hidden pointer-events-none">
        <div className="w-full h-full bg-gradient-to-r from-transparent via-emerald-500 to-transparent animate-[shimmer_1.4s_infinite]" />
      </div>

      {/* Structural Workspace Skeleton Grid */}
      <div className="w-full space-y-4 animate-pulse">
        {/* Top Header Placeholder Bar */}
        <div className="flex items-center justify-between gap-4 pb-2 border-b border-slate-200/60 dark:border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-slate-200/80 dark:bg-white/[0.06]" />
            <div className="h-4 w-32 rounded-md bg-slate-200/80 dark:bg-white/[0.06]" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-20 rounded-xl bg-slate-200/70 dark:bg-white/[0.04]" />
            <div className="h-7 w-24 rounded-xl bg-slate-200/70 dark:bg-white/[0.04]" />
          </div>
        </div>

        {/* Shimmering Multi-Card Structural Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
          {[1, 2, 3].map((cardId) => (
            <div 
              key={cardId}
              className="p-4 rounded-2xl bg-white/60 dark:bg-[#131822]/60 border border-slate-200/80 dark:border-white/[0.06] space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-24 rounded-md bg-slate-200/80 dark:bg-white/[0.06]" />
                <div className="h-4 w-12 rounded-full bg-slate-200/60 dark:bg-white/[0.04]" />
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="h-3 w-full rounded bg-slate-200/60 dark:bg-white/[0.04]" />
                <div className="h-3 w-4/5 rounded bg-slate-200/60 dark:bg-white/[0.04]" />
              </div>
              <div className="pt-2 flex items-center gap-2">
                <div className="h-5 w-16 rounded-md bg-slate-200/70 dark:bg-white/[0.05]" />
                <div className="h-5 w-20 rounded-md bg-slate-200/70 dark:bg-white/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Micro-Status Pill */}
      <div className="pt-4 flex items-center justify-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span>{message}</span>
        </div>
      </div>
    </div>
  );
};
