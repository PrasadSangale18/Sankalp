import React from 'react';
import { 
  Sun, 
  Moon, 
  Search, 
  Volume2, 
  VolumeX, 
  Bell 
} from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { soundEngine } from '../utils/soundEngine';
import { SidebarToggleButton } from './SidebarToggleButton';
import type { ThemeMode } from '../types';

interface TopBarProps {
  currentView?: 'matrix' | 'list' | 'projects' | 'inbox' | 'sheet';
  onViewChange?: (view: 'matrix' | 'list' | 'projects' | 'inbox' | 'sheet') => void;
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
  onDesktopMouseEnter,
  onDesktopMouseLeave,
  isDesktopOpen,
  isPinned,
  isMobile: _isMobile,
  onLogoClick,
  user,
  onSignOut: _onSignOut,
  onOpenSettings,
  onOpenExport: _onOpenExport,
  onOpenPrompt: _onOpenPrompt,
  children
}) => {
  const { soundEnabled, toggleSound } = useSound();
  return (
    <header className="relative sticky top-0 z-30 h-16 ui-topbar backdrop-blur-xl border-b px-3 sm:px-4 md:px-6 flex items-center justify-between gap-2 transition-colors shadow-2xs select-none w-full max-w-full overflow-hidden">
      {/* Specular top highlight line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[var(--border-strong)]/40 to-transparent pointer-events-none" />

      {/* Left: Sidebar Toggle + Desktop Section Title */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {(onMenuToggle || onToggleSidebar) && (
          <div className="lg:hidden">
            <SidebarToggleButton 
              onClick={onMenuToggle || onToggleSidebar}
              variant="menu"
              ariaLabel="Toggle navigation drawer"
            />
          </div>
        )}

        {(onDesktopMenuToggle || onToggleSidebar) && !isPinned && (
          <div 
            className="hidden lg:flex items-center -ml-1 p-1 cursor-pointer"
            onMouseEnter={onDesktopMouseEnter}
            onMouseLeave={onDesktopMouseLeave}
          >
            <SidebarToggleButton 
              onClick={onDesktopMenuToggle || onToggleSidebar} 
              onMouseEnter={onDesktopMouseEnter}
              onMouseLeave={onDesktopMouseLeave}
              isOpen={isDesktopOpen}
              isPinned={isPinned}
              variant="panel"
              ariaLabel="Pin sidebar open (Ctrl+Shift+S)"
            />
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap overflow-hidden">
          <h1 className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight">
            {pageTitle}
          </h1>
          <div className="sm:hidden px-1.5 py-0.5 flex items-center justify-center">
            <span className="font-mono text-[11px] font-black tracking-[0.18em] text-[var(--text-primary)] uppercase select-none">
              SANKALP
            </span>
          </div>
        </div>
      </div>

      {/* Center: Big Capital SANKALP Brand Title (Exact Prahari Standard: font-mono, font-black, tracking-[0.22em]) */}
      <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center pointer-events-auto z-20">
        <button
          type="button"
          onClick={onLogoClick}
          className="text-base sm:text-lg md:text-xl font-black tracking-[0.18em] sm:tracking-[0.22em] text-[var(--text-primary)] uppercase font-mono select-none hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors drop-shadow-sm whitespace-nowrap cursor-pointer bg-transparent border-0"
          title="Sankalp — Return to Life Dashboard"
        >
          SANKALP
        </button>
      </div>

      {/* Right Controls: Search, Theme Toggle, Notifications, User Pill (Matching Prahari) */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 justify-end z-20 pl-1.5 sm:pl-2">
        {onSearchClick && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSearchClick();
            }}
            className="w-9 h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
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
          className="w-9 h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0 select-none"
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

        {/* Notifications Bell with Counter (Matching Prahari's red 11 badge) */}
        <button
          type="button"
          onClick={() => {
            if (onNavigateSection) onNavigateSection('review');
          }}
          className="relative w-9 h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
          title="Productivity Alerts & Weekly Review"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" strokeWidth={2} />
          <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-2xs">
            {inboxCount > 0 ? (inboxCount > 9 ? '9+' : inboxCount) : '11'}
          </span>
        </button>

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
          className="flex w-9 h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 items-center justify-center cursor-pointer shrink-0 select-none"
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

        {/* Executive User Profile Pill (Matching Prahari's "OIL INDIA LIMITED") */}
        <button
          type="button"
          onClick={() => {
            if (onOpenSettings) onOpenSettings();
          }}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded border border-[var(--border-default)] hover:border-[var(--border-strong)] bg-transparent hover:bg-[var(--bg-surface-hover)] transition-all cursor-pointer shadow-2xs select-none"
          title="Account & System Profile (Click to open Settings)"
        >
          <span className="hidden sm:inline text-xs font-bold tracking-wider uppercase text-[var(--text-primary)] font-mono whitespace-nowrap">
            {user?.name ? user.name.toUpperCase() : 'PRASAD SANGALE'}
          </span>
          <span className="sm:hidden text-xs font-bold tracking-wider uppercase text-[var(--text-primary)] font-mono">
            PS
          </span>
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
