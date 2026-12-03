import React from 'react';

export interface SankalpLogoProps {
  variant?: 'full' | 'compact' | 'icon' | 'wordmark' | 'hero';
  size?: 'sm' | 'md' | 'lg' | number;
  className?: string;
  showTagline?: boolean;
  showAccent?: boolean;
}

const resolvePixelSize = (size: SankalpLogoProps['size']): number => {
  if (typeof size === 'number') return size;
  if (size === 'sm') return 20;
  if (size === 'lg') return 40;
  return 28;
};

export const SankalpLogo: React.FC<SankalpLogoProps> = ({
  variant = 'full',
  size = 28,
  className = '',
  showTagline = true,
  showAccent = true,
}) => {
  const px = resolvePixelSize(size);

  return (
    <div
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      style={{ userSelect: 'none' }}
    >
      {/* 1. Flat 2D Architectural 'S' Monogram (Linear/Notion Executive Standard) */}
      {variant !== 'wordmark' && (
        <div
          className="relative flex items-center justify-center shrink-0"
          style={{ width: px, height: px }}
        >
          <svg
            width={px}
            height={px}
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Sankalp Logo"
          >
            <title>Sankalp</title>
            {/* Clean flat squircle tile bound to active theme brand accent */}
            <rect
              width="36"
              height="36"
              rx="9"
              fill="var(--accent-primary, #2E7D5B)"
            />
            <rect
              x="0.5"
              y="0.5"
              width="35"
              height="35"
              rx="8.5"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="1"
            />

            {/* Balanced Dual-Stroke Architectural 'S' Monogram */}
            <path
              d="M24.5 11H14.5C12.01 11 10 12.79 10 15C10 17.21 12.01 19 14.5 19H21.5C23.99 19 26 20.79 26 23C26 25.21 23.99 27 21.5 27H11.5"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Restrained Focal Vertex (Sankalp Alignment Point) */}
            {showAccent && (
              <circle cx="18" cy="19" r="1.5" fill="#A7F3D0" />
            )}
          </svg>
        </div>
      )}

      {/* 2. Clean Wordmark Lockup */}
      {variant !== 'icon' && (
        <div className="flex flex-col min-w-0 justify-center">
          <span
            className="font-mono font-black tracking-[0.14em] uppercase leading-none text-[var(--text-primary)] truncate"
            style={{ fontSize: Math.max(Math.round(px * 0.48), 14) }}
          >
            SANKALP
          </span>

          {showTagline && (
            <span className="font-mono text-[8.5px] tracking-[0.12em] font-bold uppercase mt-1 leading-none text-emerald-600 dark:text-emerald-400 truncate">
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
