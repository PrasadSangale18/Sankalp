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
      {/* 1. Sovereign Human Operating System Emblem */}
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
            className="transition-transform duration-200"
          >
            <defs>
              {/* Background Plate Gradient */}
              <linearGradient id="humanOsBg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#020617" />
              </linearGradient>

              {/* Upper Apex Ribbon Gradient (Mind & Vision) */}
              <linearGradient id="apexGrad" x1="6" y1="4" x2="30" y2="16" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="50%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>

              {/* Lower Foundation Gradient (Discipline & Execution) */}
              <linearGradient id="baseGrad" x1="6" y1="20" x2="30" y2="32" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#059669" />
                <stop offset="50%" stopColor="#047857" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>

              {/* Radiant Focus Diamond Gradient */}
              <linearGradient id="coreFocusGrad" x1="15" y1="14" x2="21" y2="22" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#EF4444" />
              </linearGradient>
            </defs>

            {/* Precision OS Plate Squircle */}
            <rect 
              width="36" 
              height="36" 
              rx="10" 
              fill="url(#humanOsBg)" 
            />
            <rect 
              width="35" 
              height="35" 
              x="0.5" 
              y="0.5" 
              rx="9.5" 
              stroke="rgba(52, 211, 153, 0.35)" 
              strokeWidth="1" 
            />

            {/* 5 Life Pillars Orbital Synapse Nodes (Mind, Body, Wealth, People, Spirit) */}
            <circle cx="18" cy="4" r="1.5" fill="#34D399" />
            <circle cx="31" cy="13" r="1.3" fill="#38BDF8" />
            <circle cx="28" cy="29" r="1.3" fill="#F59E0B" />
            <circle cx="8" cy="29" r="1.3" fill="#EC4899" />
            <circle cx="5" cy="13" r="1.3" fill="#A855F7" />

            {/* Upper Apex Wing / Sovereign 'S' Top Arc */}
            <path
              d="M 18 6 L 29 13.5 L 23.5 17.5 L 18 13.5 L 12.5 17.5 L 7 13.5 Z"
              fill="url(#apexGrad)"
            />

            {/* Central Cognitive Core Traversal */}
            <path
              d="M 12.5 17.5 L 18 13.5 L 23.5 17.5 L 23.5 21 L 18 17 L 12.5 21 Z"
              fill="#10B981"
              opacity="0.95"
            />

            {/* Lower Execution Foundation / Sovereign 'S' Base Arc */}
            <path
              d="M 18 30 L 7 22.5 L 12.5 18.5 L 18 22.5 L 23.5 18.5 L 29 22.5 Z"
              fill="url(#baseGrad)"
            />

            {/* Central Deep Flow Focus Diamond (Human Core) */}
            <polygon 
              points="18,14 20.5,18 18,22 15.5,18" 
              fill="url(#coreFocusGrad)" 
            />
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
