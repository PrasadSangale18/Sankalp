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
      {/* 1. Architectural Chamfered 'S' Prism Monogram */}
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
            {/* Warm Charcoal Architectural Tile */}
            <rect width="36" height="36" rx="8.5" fill="#191919" />
            <rect
              x="0.5"
              y="0.5"
              width="35"
              height="35"
              rx="8"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="1"
            />

            {/* Upper Geometric Hook */}
            <path
              d="M26 9H13L9.5 12.5V15.2H14.5V13.2H26V9Z"
              fill="#ECECEC"
            />

            {/* Central Sankalp Sage Green Directional Bridge */}
            <path
              d="M9.5 16.2H22.5L26.5 19.8H13.5L9.5 16.2Z"
              fill={showAccent ? '#4EAA78' : '#ECECEC'}
            />

            {/* Lower Geometric Hook */}
            <path
              d="M10 27H23L26.5 23.5V20.8H21.5V22.8H10V27Z"
              fill="#ECECEC"
            />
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
