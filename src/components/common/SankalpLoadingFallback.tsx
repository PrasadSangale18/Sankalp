import React from 'react';

interface SankalpLoadingFallbackProps {
  message?: string;
  minHeight?: string | number;
}

export const SankalpLoadingFallback: React.FC<SankalpLoadingFallbackProps> = ({ 
  message = 'Loading workspace...',
  minHeight = '360px'
}) => {
  return (
    <div 
      className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#0a0a0a]/50 backdrop-blur-xs rounded-2xl border border-white/[0.04] transition-opacity duration-300"
      style={{ minHeight }}
    >
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
          <div className="w-5 h-5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        </div>
      </div>
      <p className="text-xs font-mono font-medium text-slate-400 tracking-wide uppercase">
        {message}
      </p>
      <span className="text-[10px] text-slate-600 font-mono mt-1">SANKALP • Offline-First OS</span>
    </div>
  );
};
