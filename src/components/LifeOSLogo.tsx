import React from 'react';

export interface SankalpLogoProps {
  variant?: 'full' | 'compact' | 'icon' | 'wordmark' | 'hero';
  size?: number;
  className?: string;
  showTagline?: boolean;
}

export const SankalpLogo: React.FC<SankalpLogoProps> = ({
  variant = 'full',
  size = 28,
  className = '',
  showTagline = true,
}) => {
  return (
    <div 
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      style={{ userSelect: 'none' }}
    >
      {/* 1. Iconic Simple App Emblem (Like YouTube / Instagram / Snapchat) */}
      {variant !== 'wordmark' && (
        <div 
          className="relative flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105"
          style={{ width: size, height: size }}
        >
          <svg 
            width={size} 
            height={size} 
            viewBox="0 0 36 36" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="transition-transform duration-200 drop-shadow-xs"
          >
            <defs>
              <linearGradient id="sankalpBgGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>
              <linearGradient id="sankalpGlyphGrad" x1="8" y1="8" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#F0FDF4" />
              </linearGradient>
            </defs>

            {/* Iconic Squircle App Tile */}
            <rect width="36" height="36" rx="10" fill="url(#sankalpBgGrad)" />
            <rect width="35" height="35" x="0.5" y="0.5" rx="9.5" stroke="rgba(255, 255, 255, 0.3)" strokeWidth="1" />

            {/* Bold, Clean Sovereign 'S' Monogram (Instant recognition at 16px-512px) */}
            <path
              d="M24.5 11H14C11.79 11 10 12.79 10 15C10 17.21 11.79 19 14 19H22C24.21 19 26 20.79 26 23C26 25.21 24.21 27 22 27H11.5"
              stroke="url(#sankalpGlyphGrad)"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Focal Core Spark */}
            <circle cx="18" cy="19" r="1.6" fill="#F59E0B" />
          </svg>
        </div>
      )}

      {/* 2. Brand Identity & Human Operating System Descriptor */}
      {variant !== 'icon' && (
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span 
              className="font-sans font-extrabold tracking-tight leading-none text-[var(--text-primary)]"
              style={{ fontSize: size ? Math.max(Math.round(size * 0.65), 15) : 17 }}
            >
              Sankalp
            </span>
            <span className="px-1.5 py-0.5 rounded text-[8.5px] font-mono font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Human OS
            </span>
          </div>

          {/* Tagline explaining the Core Purpose: Human Operating System & Productivity Maxing */}
          {showTagline && (
            <span 
              className="font-mono text-[9px] tracking-wider font-semibold uppercase mt-1 leading-tight text-[var(--text-tertiary)] truncate"
            >
              {variant === 'hero' 
                ? 'The Operating System for Human Cognition & Productivity Maxing'
                : 'Operating System for Humans • Focus & Pillars'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const LifeOSLogo = SankalpLogo;
