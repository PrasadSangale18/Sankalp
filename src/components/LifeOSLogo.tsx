import React from 'react';

export interface SankalpLogoProps {
  variant?: 'full' | 'compact' | 'icon' | 'wordmark';
  size?: number;
  className?: string;
  showTagline?: boolean;
}

export const SankalpLogo: React.FC<SankalpLogoProps> = ({
  variant = 'full',
  size = 32,
  className = '',
  showTagline = true,
}) => {
  return (
    <div 
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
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
            viewBox="0 0 40 40" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="transition-transform duration-300 drop-shadow-sm"
          >
            <defs>
              <linearGradient id="sankalpBrandGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="50%" stopColor="#059669" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>
              <linearGradient id="sankalpInnerGrad" x1="12" y1="12" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
              <filter id="sankalpIconGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#10B981" floodOpacity="0.35" />
              </filter>
            </defs>

            {/* Iconic Sankalp Glyph: Mathematical Tri-Vortex Knot of Resolve (Minimal, Recognizable at 16px to 512px) */}
            <g filter="url(#sankalpIconGlow)">
              {/* Outer Mobius Triad Arc 1 */}
              <path
                d="M 20 4 C 27 4 34 9 36 17 C 37 21 35 26 31 29 C 27 32 23 31 20 27 C 18 24 18 20 20 16 C 21 14 23 12 25 12"
                stroke="url(#sankalpBrandGrad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Outer Mobius Triad Arc 2 */}
              <path
                d="M 36 24 C 33 31 26 36 18 36 C 13 36 8 33 6 28 C 4 23 6 18 10 16 C 14 14 18 15 21 18 C 23 20 24 23 23 26"
                stroke="url(#sankalpBrandGrad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Outer Mobius Triad Arc 3 */}
              <path
                d="M 8 16 C 7 9 13 4 20 4 C 25 4 30 7 31 12 C 32 17 29 21 25 22 C 21 23 17 21 15 17 C 14 15 14 12 16 9"
                stroke="url(#sankalpInnerGrad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Central Core Keystone (Laser Focus Jewel) */}
              <circle cx="20" cy="20" r="3" fill="#10B981" />
              <circle cx="20" cy="20" r="1.2" fill="#FFFFFF" />
            </g>
          </svg>
        </div>
      )}

      {variant !== 'icon' && (
        <div className="flex flex-col min-w-0">
          <span 
            className="font-sans font-black tracking-tight text-slate-900 dark:text-white leading-tight transition-colors"
            style={{ fontSize: size ? Math.max(Math.round(size * 0.52), 14) : 16 }}
          >
            Sankalp
          </span>
          {variant === 'full' && showTagline && (
            <span 
              className="font-mono text-[9px] tracking-[0.08em] text-[#2E7D5B] dark:text-[#72C68B] font-bold uppercase mt-0.5 leading-none"
            >
              Life Operating System
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const LifeOSLogo = SankalpLogo;
