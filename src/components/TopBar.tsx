import React from 'react';
import { 
  Sun, 
  Moon, 
  LayoutGrid, 
  List, 
  FolderKanban, 
  Inbox,
  Search,
  Sparkles,
  Plus,
  Bell
} from 'lucide-react';
import { SidebarToggleButton } from './SidebarToggleButton';
import { SankalpLogo } from './LifeOSLogo';

interface TopBarProps {
  currentView: 'matrix' | 'list' | 'projects' | 'inbox';
  onViewChange: (view: 'matrix' | 'list' | 'projects' | 'inbox') => void;
  showViewSwitcher?: boolean;
  inboxCount?: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  activePillar?: string;
  onQuickCapture?: () => void;
  onOpenPromptWise?: () => void;
  onOpenCopilot?: () => void;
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
  user?: { name: string; email: string } | null;
  children?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  onViewChange,
  showViewSwitcher = true,
  inboxCount = 0,
  isDarkMode,
  onToggleDarkMode,
  activePillar: _activePillar,
  onQuickCapture,
  onOpenPromptWise: _onOpenPromptWise,
  onOpenCopilot,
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
  children
}) => {
  return (
    <header className="relative sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.08] px-3 sm:px-4 md:px-8 flex items-center justify-between transition-colors shadow-2xs select-none">
      {/* Specular top highlight line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200/60 dark:via-white/10 to-transparent pointer-events-none" />

      {/* Left: Sidebar Toggle + Page Title & View Selector */}
      <div className="relative z-10 flex items-center gap-2 sm:gap-3">
        {/* Mobile Toggle Button (Clean 3 horizontal lines, borderless matching Prahari) */}
        {(onMenuToggle || onToggleSidebar) && (
          <div className="lg:hidden">
            <SidebarToggleButton 
              onClick={onMenuToggle || onToggleSidebar}
              variant="menu"
              ariaLabel="Toggle navigation drawer"
            />
          </div>
        )}

        {/* Desktop Toggle Button (Slide / Split-panel Icon with peek-on-hover & pin) */}
        {(onDesktopMenuToggle || onToggleSidebar) && !isPinned && (
          <div className="hidden lg:flex">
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

        {/* Page Title - Hidden on mobile to prevent collision with centered brand wordmark */}
        <h1 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight hidden md:flex items-center gap-2 whitespace-nowrap">
          {pageTitle}
        </h1>

        {/* Segmented View Switcher (when tasks view) */}
        {showViewSwitcher && (
          <div className="hidden xl:flex items-center bg-slate-100 dark:bg-[#191a19] p-1 rounded-xl border border-slate-200/80 dark:border-[#414441]">
            {[
              { id: 'matrix', label: 'Matrix', icon: LayoutGrid },
              { id: 'list', label: 'List', icon: List },
              { id: 'projects', label: 'Projects', icon: FolderKanban },
              { id: 'inbox', label: 'Inbox', icon: Inbox, badge: inboxCount }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = currentView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onViewChange(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-[#2a2b2a] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      isActive 
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Center: Official SANKALP Brand Emblem & Title */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-auto z-10">
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2 sm:gap-2.5 px-2.5 py-1 rounded-xl hover:bg-slate-100/70 dark:hover:bg-white/[0.04] transition-all duration-200 cursor-pointer select-none"
          title="SANKALP — Return to Primary Matrix"
        >
          <SankalpLogo 
            variant="icon" 
            size={24} 
            className="transform group-hover:scale-110 transition-transform duration-300 drop-shadow-sm group-hover:drop-shadow-[0_0_12px_rgba(99,102,241,0.6)]" 
          />
          <span className="text-base sm:text-xl md:text-2xl font-black tracking-[0.18em] sm:tracking-[0.22em] text-slate-900 dark:text-white uppercase font-mono group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors drop-shadow-xs whitespace-nowrap">
            SANKALP
          </span>
        </button>
      </div>

      {/* Right Controls: Search, Copilot, Quick Capture, Theme toggle */}
      <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5">
        {/* Search / Command Palette (Ctrl+K) */}
        {onSearchClick && (
          <button
            type="button"
            onClick={onSearchClick}
            className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.2] text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer"
            title="Search & Command Palette (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden md:inline font-medium">Search...</span>
            <kbd className="hidden lg:inline text-[10px] font-mono px-1 py-0.2 bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.1] rounded text-slate-400">⌘K</kbd>
          </button>
        )}

        {/* AI Copilot Launcher */}
        {onOpenCopilot && (
          <button
            type="button"
            onClick={onOpenCopilot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold transition-all shadow-xs hover:scale-105 active:scale-95 cursor-pointer"
            title="Open Autonomous AI Copilot"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
            <span className="hidden sm:inline">AI Copilot</span>
          </button>
        )}

        {/* Quick Capture + Task */}
        {onQuickCapture && (
          <button
            type="button"
            onClick={onQuickCapture}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-bold shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_20px_rgba(99,102,241,0.5)] transition-all hover:scale-105 active:scale-95 cursor-pointer"
            title="Quick Capture Task (Ctrl+N)"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span className="hidden sm:inline">Capture</span>
          </button>
        )}

        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="group w-9 h-9 rounded-xl bg-slate-50 dark:bg-[#191a19] border border-slate-200 dark:border-[#414441] text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-sky-400 hover:border-indigo-400/40 dark:hover:border-sky-400/40 hover:bg-indigo-500/10 dark:hover:bg-sky-400/10 hover:shadow-[0_0_12px_rgba(99,102,241,0.25)] transition-all duration-200 cursor-pointer flex items-center justify-center shrink-0"
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4 text-slate-400 group-hover:text-sky-400 transition-all duration-200 group-hover:scale-110" />
          ) : (
            <Moon className="w-4 h-4 text-slate-500 group-hover:text-indigo-600 transition-all duration-200 group-hover:scale-110" />
          )}
        </button>

        {/* Executive Notification Bell with 12 Alerts Badge (Matching Prahari) */}
        <button
          type="button"
          onClick={() => alert("12 Executive Alerts Active:\n• 1 Critical Eat-the-Frog MIT pending\n• 3 High-Impact Decision items scheduled\n• 8 Habit routines primed for completion")}
          className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] transition-colors cursor-pointer select-none"
          title="Executive Alerts (12 active notifications)"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 px-1.5 py-0.2 text-[9px] font-bold font-mono bg-rose-500 text-white rounded-full ring-2 ring-white dark:ring-[#0a0a0a] shadow-xs">
            12
          </span>
        </button>

        {/* Organization / Workspace Pill (Direct Prahari Parity) */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-xs font-semibold select-none shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono tracking-wider text-[11px] uppercase font-bold text-slate-700 dark:text-slate-200">
            SANKALP WORKSPACE
          </span>
        </div>

        {/* User Profile Avatar Circle (Prasad Sangale) */}
        <div className="flex items-center pl-1 sm:pl-2 border-l border-slate-200/80 dark:border-white/[0.08]">
          <div 
            className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-xs ring-2 ring-indigo-500/20 cursor-pointer select-none" 
            title={user?.name || "Prasad Sangale"}
          >
            {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'PS'}
          </div>
        </div>

        {/* Optional Right Action Slot */}
        {children && (
          <div className="hidden sm:flex items-center">
            {children}
          </div>
        )}
      </div>
    </header>
  );
};
