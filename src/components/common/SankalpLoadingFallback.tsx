import React from 'react';

interface SankalpLoadingFallbackProps {
  message?: string;
  minHeight?: string | number;
  headingLevel?: 'h1' | 'h2';
}

/**
 * Premium Shimmering Suspense Fallback (Linear / Apple Pro grade).
 * Provides instantaneous visual continuity and structural skeleton feedback,
 * completely eliminating layout shifts and blank flashes during lazy chunk loading.
 */
export const SankalpLoadingFallback: React.FC<SankalpLoadingFallbackProps> = ({
  message = 'Loading workspace...',
  minHeight = '320px',
  headingLevel = 'h2',
}) => {
  const HeadingTag = headingLevel;
  return (
    <div 
      className="relative w-full overflow-hidden flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200 select-none"
      style={{ minHeight }}
      aria-busy="true"
      aria-live="polite"
      role="status"
      aria-label={message}
    >
      <HeadingTag className="sr-only">{message}</HeadingTag>
      {/* Top Hairline High-Velocity Streaming Indicator */}
      <div className="fixed top-0 inset-x-0 h-[2px] z-50 overflow-hidden pointer-events-none">
        <div className="w-full h-full bg-gradient-to-r from-transparent via-[var(--accent-primary)] to-transparent animate-[shimmer_1.4s_infinite]" />
      </div>

      {/* Structural Workspace Skeleton Grid */}
      <div className="w-full space-y-4 animate-pulse">
        {/* Top Header Placeholder Bar */}
        <div className="flex items-center justify-between gap-4 pb-2 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-[var(--bg-surface-elevated)]" />
            <div className="h-4 w-32 rounded-md bg-[var(--bg-surface-elevated)]" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-20 rounded-xl bg-[var(--bg-surface-elevated)]" />
            <div className="h-7 w-24 rounded-xl bg-[var(--bg-surface-elevated)]" />
          </div>
        </div>

        {/* Shimmering Multi-Card Structural Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          {[1, 2, 3, 4].map((cardId) => (
            <div 
              key={cardId}
              className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-24 rounded-md bg-[var(--bg-surface-elevated)]" />
                <div className="h-4 w-12 rounded-full bg-[var(--bg-surface-elevated)]" />
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="h-3 w-full rounded bg-[var(--bg-surface-elevated)]" />
                <div className="h-3 w-4/5 rounded bg-[var(--bg-surface-elevated)]" />
              </div>
              <div className="pt-2 flex items-center gap-2">
                <div className="h-5 w-16 rounded-md bg-[var(--bg-surface-elevated)]" />
                <div className="h-5 w-20 rounded-md bg-[var(--bg-surface-elevated)]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Micro-Status Pill */}
      <div className="pt-4 flex items-center justify-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[10.5px] font-mono text-[var(--text-tertiary)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-ping" />
          <span>{message}</span>
        </div>
      </div>
    </div>
  );
};
