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
              <linearGradient id="sankalpShieldGrad" x1="4" y1="3" x2="36" y2="38" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6366F1" />
                <stop offset="55%" stopColor="#4F46E5" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>
              <linearGradient id="sankalpCoreGrad" x1="13.5" y1="13.5" x2="26.5" y2="29.5" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#3B82F6" />
              </linearGradient>
              <linearGradient id="sankalpSpecular" x1="20" y1="3" x2="36" y2="18" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <filter id="sankalpShieldGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" floodColor="#6366F1" floodOpacity="0.4" />
              </filter>
            </defs>

            {/* Precision Outer Shield Ring (EvenOdd rule guarantees 100% transparent negative space on ANY background) */}
            <path 
              fillRule="evenodd" 
              clipRule="evenodd" 
              d="M 20 3.5 L 35.5 10.2 V 22 C 35.5 29.8 28.8 35.2 20 37.2 C 11.2 35.2 4.5 29.8 4.5 22 V 10.2 L 20 3.5 Z M 20 8.2 L 31.5 13.2 V 21.6 C 31.5 27.2 26.2 31.6 20 33.2 C 13.8 31.6 8.5 27.2 8.5 21.6 V 13.2 L 20 8.2 Z" 
              fill="url(#sankalpShieldGrad)" 
              filter="url(#sankalpShieldGlow)"
            />

            {/* Specular Edge Highlight for titanium/glass executive sheen */}
            <path 
              d="M 20 3.5 L 35.5 10.2 V 16.5" 
              stroke="url(#sankalpSpecular)" 
              strokeWidth="1.2" 
              strokeLinecap="round" 
            />

            {/* Inner Faceted Shield Core */}
            <path 
              d="M 20 13.5 L 26.5 17 V 22.5 C 26.5 26 23.5 28.5 20 29.5 C 16.5 28.5 13.5 26 13.5 22.5 V 17 L 20 13.5 Z" 
              fill="url(#sankalpCoreGrad)" 
            />

            {/* Precision Focal Center Beacon (Laser-focus node) */}
            <circle cx="20" cy="21" r="2.2" fill="#38BDF8" />

            {/* Top Alignment Apex Marker */}
            <path d="M 20 8.5 V 11.5" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {variant !== 'icon' && (
        <div className="flex flex-col min-w-0">
          <span 
            className="font-mono font-black tracking-[0.18em] text-slate-900 dark:text-white leading-tight uppercase transition-colors"
            style={{ fontSize: size ? Math.max(Math.round(size * 0.48), 13) : 15 }}
          >
            SANKALP
          </span>
          {variant === 'full' && showTagline && (
            <span 
              className="font-mono text-[9px] tracking-[0.16em] text-indigo-600 dark:text-indigo-400 font-bold uppercase mt-0.5 leading-none"
            >
              AUTONOMOUS LIFE OS
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const LifeOSLogo = SankalpLogo;
