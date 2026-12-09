import React, { useState, useRef, useEffect } from 'react';
import { 
  Sun, 
  Moon, 
  Search, 
  Volume2, 
  VolumeX, 
  Bell,
  CheckCircle2,
  ArrowRight,
  Timer,
  Zap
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
  inboxCount = 0,
  isDarkMode,
  themeMode,
  onToggleDarkMode,
  onSetThemeMode,
  activePillar: _activePillar,
  activeSection: _activeSection,
  onNavigateSection,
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
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showNotifications) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showNotifications]);

  return (
    <header className="relative sticky top-0 z-30 h-14 sm:h-16 ui-topbar backdrop-blur-xl border-b px-2 min-[380px]:px-3 sm:px-4 md:px-6 flex items-center justify-between gap-1.5 sm:gap-2 transition-colors shadow-2xs select-none w-full max-w-full">
      {/* Specular top highlight line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[var(--border-strong)]/40 to-transparent pointer-events-none" />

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
          {pageTitle === 'Dashboard' && (
            <button
              type="button"
              onClick={onLogoClick}
              className="sm:hidden text-[13px] min-[380px]:text-sm font-black tracking-[0.14em] min-[380px]:tracking-[0.18em] text-[var(--text-primary)] uppercase font-mono select-none hover:text-emerald-500 transition-colors whitespace-nowrap cursor-pointer bg-transparent border-0 p-0"
              title="Sankalp — Return to Life Dashboard"
            >
              SANKALP
            </button>
          )}
          <h1 className={`${pageTitle === 'Dashboard' ? 'hidden sm:block' : 'block'} text-xs min-[380px]:text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight truncate max-w-[118px] min-[380px]:max-w-[145px] sm:max-w-none`}>
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Center: Big Capital SANKALP Brand Title (Centered on sm+ so mobile never overlaps right controls) */}
      <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center pointer-events-auto z-20">
        <button
          type="button"
          onClick={onLogoClick}
          className="text-xl md:text-2xl font-black tracking-[0.25em] text-[var(--text-primary)] uppercase font-mono select-none hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors drop-shadow-sm whitespace-nowrap cursor-pointer bg-transparent border-0 p-0"
          title="Sankalp — Return to Life Dashboard"
        >
          SANKALP
        </button>
      </div>

      {/* Right Controls: Search, Theme Toggle, Notifications */}
      <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0 justify-end z-20 pl-0.5 sm:pl-2">
        {onSearchClick && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSearchClick();
            }}
            className="w-8 h-8 min-[380px]:w-9 min-[380px]:h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            title="Search tasks, notes, commands (⌘K)"
            aria-label="Search or jump to (⌘K)"
          >
            <Search className="w-4 h-4 text-[var(--text-secondary)]" strokeWidth={2} />
          </button>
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
              ? "Current theme: Green Dark — click to switch to Full Dark OLED"
              : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark'
              ? "Current theme: Full Dark OLED — click to switch to Full Light"
              : "Current theme: Full Light — click to switch to Green Dark"
          }
          className="w-8 h-8 min-[380px]:w-9 min-[380px]:h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0 select-none"
          title={
            (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark'
              ? "Theme: Green Dark (Click for Full Dark OLED)"
              : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark'
              ? "Theme: Full Dark OLED (Click for Full Light)"
              : "Theme: Full Light (Click for Green Dark)"
          }
        >
          {(themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark' ? (
            <span className="relative flex items-center justify-center pointer-events-none">
              <Moon className="w-4 h-4 ui-icon-accent transition-colors" strokeWidth={2.2} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-pulse" />
            </span>
          ) : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark' ? (
            <span className="relative flex items-center justify-center pointer-events-none">
              <Moon className="w-4 h-4 text-white transition-colors" strokeWidth={2.4} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-white ring-1 ring-black shadow-xs" />
            </span>
          ) : (
            <Sun className="w-4 h-4 text-amber-500 hover:text-amber-600 transition-colors" strokeWidth={2.2} />
          )}
        </button>

        {/* Notifications Bell with Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(prev => !prev)}
            className="relative w-8 h-8 min-[380px]:w-9 min-[380px]:h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            title="Priority Alerts & Focus Queue"
            aria-label="Notifications"
            aria-expanded={showNotifications}
          >
            <Bell className="w-[17px] h-[17px]" strokeWidth={2.1} />
            {inboxCount > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-3.5 min-w-[14px] px-1 items-center justify-center rounded-full bg-red-500 text-[8.5px] font-bold leading-none text-white ring-2 ring-[var(--bg-surface)]">
                {inboxCount > 9 ? '9+' : inboxCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute -right-12 sm:right-0 mt-2 w-[min(18rem,calc(100vw-1.5rem))] sm:w-72 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xl p-3 z-50 space-y-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Focus &amp; Alerts
                </span>
                <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                  {inboxCount} active DO
                </span>
              </div>

              {inboxCount > 0 ? (
                <div className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-start gap-2.5">
                  <Zap className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-[var(--text-secondary)] leading-snug">
                    You have <strong className="text-[var(--text-primary)]">{inboxCount}</strong> high-priority {inboxCount === 1 ? 'task' : 'tasks'} in your DO quadrant.
                  </div>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-xs text-[var(--text-secondary)]">All caught up — no urgent DO tasks pending.</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigateSection?.('review');
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-text)] hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>Weekly Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigateSection?.('today');
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                >
                  Today
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Floating Focus Timer Toggle */}
        {focusTimer && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              soundEngine.playClick();
              focusTimer.toggleFloater();
            }}
            className={`relative h-8 min-[380px]:h-9 px-1.5 min-[380px]:px-2 rounded-xl border transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shrink-0 select-none ${
              focusTimer.isFloaterOpen || focusTimer.isRunning
                ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border-[var(--accent-border)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border-transparent hover:border-[var(--border-default)]'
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
          className="flex w-8 h-8 min-[380px]:w-9 min-[380px]:h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 items-center justify-center cursor-pointer shrink-0 select-none"
          title={`Tactile Click Sound Effects: ${soundEnabled ? 'ACTIVE (Click to Mute)' : 'MUTED (Click to Enable)'}`}
          aria-label={`Toggle sound effects, currently ${soundEnabled ? 'enabled' : 'muted'}`}
        >
          {soundEnabled ? (
            <span className="relative flex items-center justify-center pointer-events-none">
              <Volume2 className="w-4 h-4 text-emerald-500 transition-colors" strokeWidth={2.2} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </span>
          ) : (
            <VolumeX className="w-4 h-4 text-[var(--text-tertiary)] transition-colors" strokeWidth={2.2} />
          )}
        </button>

        {/* Optional Right Action Slot */}
        {children && (
          <div className="hidden md:flex items-center">
            {children}
          </div>
        )}
      </div>
    </header>
  );
};
