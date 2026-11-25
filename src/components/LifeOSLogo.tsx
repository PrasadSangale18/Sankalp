import React from 'react';

export interface SankalpLogoProps {
  variant?: 'full' | 'compact' | 'icon' | 'wordmark';
  size?: number;
  className?: string;
  showTagline?: boolean;
}

export const SankalpLogo: React.FC<SankalpLogoProps> = ({
  variant = 'full',
  size = 24,
  className = '',
  showTagline = false,
}) => {
  return (
    <div 
      className={`inline-flex items-center gap-2 select-none ${className}`}
      style={{ userSelect: 'none' }}
    >
      {variant !== 'wordmark' && (
        <div 
          className="relative flex items-center justify-center shrink-0"
          style={{ width: size, height: size }}
        >
          <svg 
            width={size} 
            height={size} 
            viewBox="0 0 32 32" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="transition-transform duration-200"
          >
            <defs>
              <linearGradient id="sankalpApexGrad" x1="4" y1="3" x2="28" y2="15" gradientUnits="userSpaceOnUse">
                <stop offset="0%" style={{ stopColor: 'var(--logo-stop-top, #72C68B)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--logo-stop-mid, #2E7D5B)' }} />
              </linearGradient>
              <linearGradient id="sankalpBaseGrad" x1="4" y1="16" x2="28" y2="29" gradientUnits="userSpaceOnUse">
                <stop offset="0%" style={{ stopColor: 'var(--logo-stop-mid, #2E7D5B)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--logo-stop-bottom, #205C43)' }} />
              </linearGradient>
            </defs>

            {/* Sovereign Geometric Monogram 'S' of Resolve & Focus (Precision Architectural Vector) */}
            {/* Upper Apex Blade */}
            <path
              d="M 16 3 L 27 11.5 L 21.5 15.5 L 16 11.2 L 10.5 15.5 L 5 11.5 Z"
              fill="url(#sankalpApexGrad)"
            />
            {/* Interlocking Central Traversal Blade */}
            <path
              d="M 10.5 15.5 L 16 11.2 L 21.5 15.5 L 21.5 19.5 L 16 15.2 L 10.5 19.5 Z"
              style={{ fill: 'var(--logo-stop-mid, #2E7D5B)' }}
              opacity="0.95"
            />
            {/* Lower Foundation Blade */}
            <path
              d="M 16 29 L 5 20.5 L 10.5 16.5 L 16 20.8 L 21.5 16.5 L 27 20.5 Z"
              fill="url(#sankalpBaseGrad)"
            />
          </svg>
        </div>
      )}

      {variant !== 'icon' && (
        <div className="flex flex-col min-w-0">
          <span 
            className="font-sans font-bold tracking-tight leading-tight transition-colors"
            style={{ color: 'var(--text-primary)', fontSize: size ? Math.max(Math.round(size * 0.68), 13) : 15 }}
          >
            Sankalp
          </span>
          {variant === 'full' && showTagline && (
            <span 
              className="font-mono text-[8.5px] tracking-[0.1em] font-semibold uppercase mt-0.5 leading-none"
              style={{ color: 'var(--accent-ink)' }}
            >
              Life OS
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const LifeOSLogo = SankalpLogo;
