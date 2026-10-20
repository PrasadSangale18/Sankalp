import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  theme: 'dark' | 'light';
  onToggle: () => void;
  className?: string;
}

export const ThemeToggle = ({ theme, onToggle, className = '' }: ThemeToggleProps) => {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`group w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#181F19] border border-slate-200/80 dark:border-[#303B30] text-slate-500 hover:text-[#2E7D5B] dark:text-slate-400 dark:hover:text-[#4CAF50] hover:border-[#2E7D5B]/40 dark:hover:border-[#4CAF50]/40 hover:bg-[#EAF2E8] dark:hover:bg-[#243528] hover:shadow-[0_0_14px_rgba(46,125,91,0.22)] transition-all duration-200 cursor-pointer flex items-center justify-center shrink-0 ${className}`}
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      title="Toggle Theme"
    >
      {isDark ? (
        <Sun 
          className="w-4 h-4 text-slate-400 dark:text-slate-400 transition-all duration-200 group-hover:text-amber-400 group-hover:scale-110 group-hover:rotate-12 group-hover:drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]" 
          strokeWidth={2}
        />
      ) : (
        <Moon 
          className="w-4 h-4 text-slate-500 transition-all duration-200 group-hover:text-[#2E7D5B] group-hover:scale-110 group-hover:drop-shadow-[0_0_6px_rgba(46,125,91,0.5)]" 
          strokeWidth={2}
        />
      )}
    </button>
  );
};
