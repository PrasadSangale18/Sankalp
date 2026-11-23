import React from 'react';
import { Sun, Moon, Search, Plus } from 'lucide-react';
import { SidebarToggleButton } from './SidebarToggleButton';
import { Button } from './ui/button';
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
  currentView: _currentView,
  onViewChange: _onViewChange,
  showViewSwitcher: _showViewSwitcher = true,
  inboxCount: _inboxCount = 0,
  isDarkMode,
  onToggleDarkMode,
  activePillar: _activePillar,
  onQuickCapture,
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
  user: _user,
  children
}) => {
  return (
    <header className="relative sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0D1117]/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.08] px-3 sm:px-4 md:px-8 flex items-center justify-between transition-colors shadow-2xs select-none">
      {/* Specular top highlight line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200/60 dark:via-white/10 to-transparent pointer-events-none" />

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

        <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
          <h1 className="text-xs sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Center: Brand Identity Sankalp (Iconic Logo + Name with Pop & Color Hover Transition) */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-auto z-20">
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2.5 sm:gap-3.5 px-3 py-1 rounded-2xl select-none transition-all duration-300 ease-out whitespace-nowrap cursor-pointer bg-transparent border-none outline-none focus:outline-none hover:scale-105"
          title="Sankalp — Return to Life Dashboard"
        >
          <div className="transition-all duration-300 ease-out group-hover:scale-125 group-hover:rotate-6 drop-shadow-sm group-hover:drop-shadow-[0_0_20px_rgba(16,185,129,0.9)] shrink-0">
            <SankalpLogo variant="icon" size={36} />
          </div>
          <span className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-white transition-all duration-300 ease-out group-hover:text-emerald-500 dark:group-hover:text-emerald-400 group-hover:scale-115 group-hover:tracking-normal group-hover:drop-shadow-[0_2px_14px_rgba(16,185,129,0.5)] inline-block">
            Sankalp
          </span>
        </button>
      </div>

      {/* Right Controls: Search, Quick Capture, Theme Toggle */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-end z-20">
        {onSearchClick && (
          <button
            type="button"
            onClick={onSearchClick}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] border border-transparent hover:border-slate-200 dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            title="Search (⌘ K)"
          >
            <Search className="w-5 h-5" strokeWidth={2} />
          </button>
        )}

        {/* Cirrus Quick Capture Pill Button */}
        {onQuickCapture && (
          <Button
            type="button"
            variant="nature"
            size="pill"
            onClick={onQuickCapture}
            className="hidden sm:inline-flex items-center gap-1.5"
            title="Quick Capture Task (Q)"
          >
            <Plus size={13} strokeWidth={2.5} />
            <span>Capture</span>
          </Button>
        )}

        {/* Theme Toggle Button - Borderless Rounded Pill */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] border border-transparent hover:border-slate-200 dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-slate-400 hover:text-amber-400 transition-colors" strokeWidth={2} />
          ) : (
            <Moon className="w-5 h-5 text-slate-600 hover:text-[#2E7D5B] transition-colors" strokeWidth={2} />
          )}
        </button>

        {/* Status Chip */}
        <div className="hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>AUTONOMOUS OS</span>
        </div>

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
