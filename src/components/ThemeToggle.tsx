import { Sun, Moon } from 'lucide-react';
import type { ThemeMode } from '../types/theme';

interface ThemeToggleProps {
  theme: ThemeMode | 'dark' | 'light';
  onToggle: () => void;
  className?: string;
}

export const ThemeToggle = ({ theme, onToggle, className = '' }: ThemeToggleProps) => {
  const isGreenDark = theme === 'green-dark';
  const isFullDark = theme === 'full-dark';
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`group w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#181F19] border border-slate-200/80 dark:border-[#303B30] text-slate-500 hover:text-[#2E7D5B] dark:text-slate-400 dark:hover:text-[#4CAF50] hover:border-[#2E7D5B]/40 dark:hover:border-[#4CAF50]/40 hover:bg-[#EAF2E8] dark:hover:bg-[#243528] hover:shadow-[0_0_14px_rgba(46,125,91,0.22)] transition-all duration-200 cursor-pointer flex items-center justify-center shrink-0 ${className}`}
      aria-label={isLight ? "Switch to Green Dark Mode" : isGreenDark ? "Switch to Full Dark OLED Mode" : "Switch to Light Mode"}
      title={isLight ? "Theme: Light (Click for Green Dark)" : isGreenDark ? "Theme: Green Dark (Click for Full Dark OLED)" : "Theme: Full Dark OLED (Click for Light)"}
    >
      {isGreenDark ? (
        <span className="relative flex items-center justify-center">
          <Moon className="w-4 h-4 text-emerald-500 transition-all duration-200 group-hover:scale-110" strokeWidth={2.2} />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </span>
      ) : isFullDark ? (
        <span className="relative flex items-center justify-center">
          <Moon className="w-4 h-4 text-white transition-all duration-200 group-hover:scale-110" strokeWidth={2.4} />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 ring-1 ring-black" />
        </span>
      ) : (
        <Sun 
          className="w-4 h-4 text-amber-500 transition-all duration-200 group-hover:text-amber-400 group-hover:scale-110 group-hover:rotate-12 group-hover:drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" 
          strokeWidth={2}
        />
      )}
    </button>
  );
};
