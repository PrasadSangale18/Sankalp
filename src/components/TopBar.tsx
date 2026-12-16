import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { 
  Sun, 
  Moon, 
  Search, 
  Volume2, 
  VolumeX, 
  Timer
} from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { soundEngine } from '../utils/soundEngine';
import { SidebarToggleButton } from './SidebarToggleButton';
import { useFocusTimerOptional } from '../contexts/FocusTimerContext';
import type { ThemeMode } from '../types';

interface TopBarProps {
  currentView?: 'matrix' | 'list' | 'projects' | 'sheet';
  onViewChange?: (view: 'matrix' | 'list' | 'projects' | 'sheet') => void;
  showViewSwitcher?: boolean;
  inboxCount?: number;
  isDarkMode: boolean;
  themeMode?: ThemeMode;
  onToggleDarkMode: () => void;
  onSetThemeMode?: (mode: ThemeMode) => void;
  activePillar?: string;
  activeSection?: string;
  onNavigateSection?: (section: string) => void;
  onQuickCapture?: () => void;
  onOpenPromptWise?: () => void;
  pageTitle?: string;
  onSearchClick?: () => void;
  onToggleSidebar?: () => void;
  onMenuToggle?: () => void;
  onDesktopMenuToggle?: () => void;
  onDesktopMouseEnter?: () => void;
  onDesktopMouseLeave?: () => void;
  isDesktopOpen?: boolean;
  isPinned?: boolean;
  isMobile?: boolean;
  onLogoClick?: () => void;
  user?: { name: string; email: string; role?: string } | null;
  onSignOut?: () => void;
  onOpenSettings?: () => void;
  onOpenExport?: () => void;
  onOpenPrompt?: () => void;
  children?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView: _currentView = 'matrix',
  onViewChange: _onViewChange,
  showViewSwitcher: _showViewSwitcher = false,
  inboxCount: _inboxCount = 0,
  isDarkMode,
  themeMode,
  onToggleDarkMode,
  onSetThemeMode,
  activePillar: _activePillar,
  activeSection: _activeSection,
  onNavigateSection: _onNavigateSection,
  onQuickCapture: _onQuickCapture,
  onOpenPromptWise: _onOpenPromptWise,
  onSearchClick,
  pageTitle = "Dashboard",
  onToggleSidebar,
  onMenuToggle,
  onDesktopMenuToggle,
  onDesktopMouseEnter: _onDesktopMouseEnter,
  onDesktopMouseLeave: _onDesktopMouseLeave,
  isDesktopOpen,
  isPinned,
  isMobile: _isMobile,
  onLogoClick,
  user: _user,
  onSignOut: _onSignOut,
  onOpenSettings: _onOpenSettings,
  onOpenExport: _onOpenExport,
  onOpenPrompt: _onOpenPrompt,
  children
}) => {
  const { soundEnabled, toggleSound } = useSound();
  const focusTimer = useFocusTimerOptional();
  const shouldReduceMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      const next = window.scrollY > 12;
      setIsScrolled((prev) => (prev !== next ? next : prev));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const springTransition = shouldReduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 460, damping: 30 };

  return (
    <motion.header
      initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`relative sticky top-0 z-30 h-14 sm:h-16 ui-topbar ${isScrolled ? 'is-scrolled' : ''} border-b px-2 min-[380px]:px-3 sm:px-4 md:px-6 flex items-center justify-between gap-1.5 sm:gap-2 select-none w-full max-w-full`}
    >
      {/* Specular top highlight line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/25 dark:via-white/20 to-transparent pointer-events-none" />

      {/* Left: Sidebar Toggle + Desktop Section Title */}
      <div className="flex items-center gap-1 min-[380px]:gap-2 sm:gap-3 shrink-0 min-w-0">
        {(onMenuToggle || onToggleSidebar) && (
          <div className="lg:hidden shrink-0">
            <SidebarToggleButton 
              onClick={onMenuToggle || onToggleSidebar}
              variant="menu"
              className="!p-1.5 min-[380px]:!p-2"
              ariaLabel="Toggle navigation drawer"
            />
          </div>
        )}

        {(onDesktopMenuToggle || onToggleSidebar) && !isDesktopOpen && (
          <div className="hidden lg:flex items-center -ml-1 p-1 cursor-pointer">
            <SidebarToggleButton 
              onClick={onDesktopMenuToggle || onToggleSidebar} 
              isOpen={isDesktopOpen}
              isPinned={isPinned}
              variant="panel"
              ariaLabel="Pin sidebar open (Ctrl+Shift+S)"
            />
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap overflow-hidden min-w-0">
          <span className={`${pageTitle === 'Dashboard' ? 'hidden sm:block' : 'block'} text-xs min-[380px]:text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight truncate max-w-[118px] min-[380px]:max-w-[145px] sm:max-w-none`}>
            {pageTitle}
          </span>
        </div>
      </div>

      {/* Center: Big Capital SANKALP Brand Title (Centered on all viewports) */}
      <div className={`${pageTitle === 'Dashboard' ? 'flex' : 'hidden sm:flex'} absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center pointer-events-auto z-20`}>
        <motion.button
          type="button"
          onClick={onLogoClick}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          transition={springTransition}
          className="text-sm min-[420px]:text-base sm:text-xl md:text-2xl font-black tracking-[0.14em] min-[420px]:tracking-[0.22em] sm:tracking-[0.25em] text-[var(--text-primary)] uppercase font-mono select-none hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors drop-shadow-sm whitespace-nowrap cursor-pointer bg-transparent border-0 p-0"
          title="Sankalp — Return to Life Dashboard"
        >
          SANKALP
        </motion.button>
      </div>

      {/* Right Controls: Liquid Glass Utility Capsule (Search, Theme Toggle, Focus Timer, Sound) */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 justify-end z-20 p-1 rounded-2xl ui-glass-pill">
        {onSearchClick && (
          <motion.button
            type="button"
            whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
            transition={springTransition}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSearchClick();
            }}
            className="group relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]/80 transition-colors flex items-center justify-center cursor-pointer shrink-0"
            title="Search tasks, notes, commands (⌘K)"
            aria-label="Search or jump to (⌘K)"
          >
            <Search className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={2} />
            <span
              role="tooltip"
              className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-md z-50"
            >
              Search (⌘K)
            </span>
          </motion.button>
        )}

        {/* Theme Toggle Button - 3-State Cycle (Green Dark ➔ Full Dark ➔ Full Light) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const current = themeMode || (isDarkMode ? 'green-dark' : 'light');
            const next = current === 'green-dark' ? 'full-dark' : current === 'full-dark' ? 'light' : 'green-dark';
            if (onSetThemeMode) {
              onSetThemeMode(next);
            } else {
              onToggleDarkMode();
            }
          }}
          data-testid="theme-toggle-button"
          aria-label={
            (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark'
              ? "Current theme: Green Dark — click to switch to Full Dark Charcoal"
              : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark'
              ? "Current theme: Full Dark Charcoal — click to switch to Full Light"
              : "Current theme: Full Light — click to switch to Green Dark"
          }
          className="group relative w-10 h-10 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0 select-none"
          title={
            (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark'
              ? "Theme: Green Dark (Click for Full Dark Charcoal)"
              : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark'
              ? "Theme: Full Dark Charcoal (Click for Full Light)"
              : "Theme: Full Light (Click to Green Dark)"
          }
        >
          {(themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark' ? (
            <Moon className="w-4 h-4 ui-icon-accent transition-colors pointer-events-none" strokeWidth={2.2} />
          ) : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark' ? (
            <Moon className="w-4 h-4 text-white transition-colors pointer-events-none" strokeWidth={2.4} />
          ) : (
            <Sun className="w-4 h-4 text-amber-500 hover:text-amber-600 transition-colors" strokeWidth={2.2} />
          )}
          <span
            role="tooltip"
            className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-md z-50"
          >
            Theme: {(themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark' ? 'Green Dark' : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark' ? 'Charcoal' : 'Light'}
          </span>
        </button>

        {/* Floating Focus Timer Toggle (Desktop/PC only) */}
        {focusTimer && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              soundEngine.playClick();
              focusTimer.toggleFloater();
            }}
            className={`group hidden sm:flex relative min-w-[40px] h-10 px-2.5 rounded-xl transition-all active:scale-95 items-center justify-center gap-1.5 cursor-pointer shrink-0 select-none ${
              focusTimer.isFloaterOpen || focusTimer.isRunning
                ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
            }`}
            title={focusTimer.isFloaterOpen ? 'Hide floating focus timer' : 'Open floating focus timer'}
            aria-label="Floating focus timer"
          >
            <Timer className="w-4 h-4 shrink-0" strokeWidth={2.1} />
            {focusTimer.isRunning && (
              <span className="hidden sm:inline text-[11px] font-mono font-bold tabular-nums">
                {String(Math.floor(focusTimer.remainingSeconds / 60)).padStart(2, '0')}:
                {String(focusTimer.remainingSeconds % 60).padStart(2, '0')}
              </span>
            )}
            {focusTimer.isRunning && (
              <span className="sm:hidden absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            )}
            <span
              role="tooltip"
              className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-md z-50"
            >
              Focus Timer
            </span>
          </button>
        )}

        {/* Tactile Audio Feedback Toggle Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const next = toggleSound();
            if (next) {
              soundEngine.playTestSound();
            }
          }}
          className="group relative flex w-10 h-10 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-all active:scale-95 items-center justify-center cursor-pointer shrink-0 select-none"
          title={`Tactile Click Sound Effects: ${soundEnabled ? 'ACTIVE (Click to Mute)' : 'MUTED (Click to Enable)'}`}
          aria-label={`Toggle sound effects, currently ${soundEnabled ? 'enabled' : 'muted'}`}
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-emerald-500 transition-colors pointer-events-none" strokeWidth={2.2} />
          ) : (
            <VolumeX className="w-4 h-4 text-[var(--text-tertiary)] transition-colors" strokeWidth={2.2} />
          )}
          <span
            role="tooltip"
            className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute top-full right-0 mt-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-md z-50"
          >
            Sound: {soundEnabled ? 'On' : 'Muted'}
          </span>
        </button>

        {/* Optional Right Action Slot */}
        {children && (
          <div className="hidden md:flex items-center">
            {children}
          </div>
        )}
      </div>
    </motion.header>
  );
};
