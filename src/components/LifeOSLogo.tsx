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
          >
            <title>Sankalp</title>
            {/* Fixed Brand Badge so logo colors stay identical across Light & Dark themes */}
            <rect width="32" height="32" rx="8" fill="#191919" />
            <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            {/* Outer Top Green Chevron (Resolve) */}
            <path
              d="M16 5L25.5 14.5H21L16 9.5L11 14.5H6.5L16 5Z"
              fill={showAccent ? '#4EAA78' : '#ECECEC'}
            />
            {/* Inner Top Green Chevron */}
            <path
              d="M16 10.8L20.6 15.4L18.7 17.3L16 14.6L13.3 17.3L11.4 15.4L16 10.8Z"
              fill={showAccent ? '#4EAA78' : '#ECECEC'}
            />
            {/* Bottom Interlocking Chevron (Foundation / Execution) */}
            <path
              d="M6.5 17.5H11L16 22.5L21 17.5H25.5L16 27L6.5 17.5Z"
              fill="#ECECEC"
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
