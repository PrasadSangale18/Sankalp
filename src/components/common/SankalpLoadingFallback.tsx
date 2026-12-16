import React from 'react';

interface SankalpLoadingFallbackProps {
  message?: string;
  minHeight?: string | number;
  headingLevel?: 'h1' | 'h2';
}

/**
 * Minimal, non-repetitive loading indicator for lazy-loaded routes
 * (avoids duplicating the initial boot logo).
 */
export const SankalpLoadingFallback: React.FC<SankalpLoadingFallbackProps> = ({
  message = 'Loading...',
  minHeight = '320px',
  headingLevel = 'h2',
}) => {
  const HeadingTag = headingLevel;

  return (
    <div
      className="relative w-full flex items-center justify-center p-6 select-none"
      style={{ minHeight }}
      aria-busy="true"
      aria-live="polite"
      role="status"
      aria-label={message}
    >
      <HeadingTag className="sr-only">{message}</HeadingTag>
      <div
        className="w-6 h-6 rounded-full border-2 border-[var(--border-default)] border-t-[var(--accent-primary)] animate-spin"
        aria-hidden="true"
      />
    </div>
  );
};
