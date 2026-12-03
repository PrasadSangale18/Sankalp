import React from 'react';

export type SankalpLogoSize = 'sm' | 'md' | 'lg' | number;

export interface SankalpLogoProps {
  variant?: 'full' | 'compact' | 'icon' | 'wordmark' | 'hero';
  size?: SankalpLogoSize;
  className?: string;
  showTagline?: boolean;
  showAccent?: boolean;
}

const SIZE_MAP: Record<'sm' | 'md' | 'lg', number> = {
  sm: 20,
  md: 28,
  lg: 40,
};

export const SankalpLogo: React.FC<SankalpLogoProps> = ({
  variant = 'full',
  size = 'md',
  className = '',
  showTagline = true,
  showAccent = true,
}) => {
  const pxSize = typeof size === 'number' ? size : SIZE_MAP[size];

  return (
    <div
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      style={{ userSelect: 'none' }}
    >
      {/* 1. Interlocking Resolve Chevron-Diamond Mark */}
      {variant !== 'wordmark' && (
        <div
          className="relative flex items-center justify-center shrink-0 transition-transform duration-150 hover:scale-[1.04]"
          style={{ width: pxSize, height: pxSize }}
        >
          <svg
            width={pxSize}
            height={pxSize}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Sankalp Logo"
            className="text-[var(--text-primary)]"
          >
            <title>Sankalp</title>
            {/* Outer Top Green Chevron (Resolve) */}
            <path
              d="M16 3.5L27 14.5H21.8L16 8.7L10.2 14.5H5L16 3.5Z"
              fill={showAccent ? 'var(--accent-primary, #4EAA78)' : 'currentColor'}
            />
            {/* Inner Top Green Chevron */}
            <path
              d="M16 10.2L21.3 15.5L19.1 17.7L16 14.6L12.9 17.7L10.7 15.5L16 10.2Z"
              fill={showAccent ? 'var(--accent-primary, #4EAA78)' : 'currentColor'}
            />
            {/* Bottom Interlocking Chevron (Foundation / Execution) */}
            <path
              d="M5 17.5H10.2L16 23.3L21.8 17.5H27L16 28.5L5 17.5Z"
              fill="currentColor"
            />
          </svg>
        </div>
      )}

      {/* 2. Wordmark Lockup */}
      {variant !== 'icon' && (
        <div className="flex flex-col min-w-0 justify-center">
          <span
            className="font-mono font-black tracking-[0.16em] uppercase leading-none text-[var(--text-primary)] truncate"
            style={{ fontSize: Math.max(Math.round(pxSize * 0.46), 14) }}
          >
            SANKALP
          </span>

          {showTagline && (
            <span className="font-mono text-[8.5px] tracking-[0.12em] font-bold uppercase mt-1 leading-none text-[var(--accent-ink)] truncate">
              {variant === 'hero'
                ? 'OPERATING SYSTEM FOR HUMAN COGNITION'
                : 'LIFE OS'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const LifeOSLogo = SankalpLogo;
