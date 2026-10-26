import React from 'react';
import { 
  Sun, 
  Moon, 
  Bell,
  Search,
  Plus
} from 'lucide-react';
import { SidebarToggleButton } from './SidebarToggleButton';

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
  currentView: _currentView,
  onViewChange: _onViewChange,
  showViewSwitcher: _showViewSwitcher = true,
  inboxCount: _inboxCount = 0,
  isDarkMode,
  onToggleDarkMode,
  activePillar: _activePillar,
  onQuickCapture,
  onOpenPromptWise: _onOpenPromptWise,
  onOpenCopilot: _onOpenCopilot,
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
    <header className="relative sticky top-0 z-30 h-16 bg-[#F7F9F6]/95 dark:bg-[#101510]/90 backdrop-blur-xl border-b border-[#E1E8DF] dark:border-[#303B30] px-3 sm:px-4 md:px-8 flex items-center justify-between transition-colors shadow-2xs select-none">
      {/* Specular top highlight line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200/60 dark:via-white/10 to-transparent pointer-events-none" />

      {/* Left: Sidebar Toggle + Dashboard Page Title */}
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

        <h1 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight hidden sm:flex items-center gap-2 whitespace-nowrap">
          {pageTitle}
        </h1>
      </div>

      {/* Center: SANKALP Brand Title Centered (Clean uppercase font-mono with wide tracking) */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-auto z-10">
        <button
          type="button"
          onClick={onLogoClick}
          className="px-2.5 py-1 rounded-full hover:bg-[#EAF2E8] dark:hover:bg-white/[0.06] transition-all duration-200 cursor-pointer select-none"
          title="SANKALP — Return to Primary Matrix"
        >
          <span className="text-base sm:text-lg md:text-xl font-black tracking-[0.25em] text-[#2E7D5B] dark:text-white uppercase font-mono transition-colors whitespace-nowrap hover:text-[#205C43] dark:hover:text-[#72C68B]">
            SANKALP
          </span>
        </button>
      </div>

      {/* Right Controls: Search, Quick Capture, Theme Toggle, Bell (with subtle red dot) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-end z-20">
        {onSearchClick && (
          <button
            type="button"
            onClick={onSearchClick}
            className="p-2 rounded-xl text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#E1E8DF] dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            title="Search (⌘ K)"
          >
            <Search className="w-5 h-5" strokeWidth={2} />
          </button>
        )}

        {/* Cirrus Quick Capture Pill Button (Nature-Inspired Forest Green) */}
        {onQuickCapture && (
          <button
            type="button"
            onClick={onQuickCapture}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold shadow-xs transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            title="Quick Capture Task (Q)"
          >
            <Plus size={13} strokeWidth={2.5} />
            <span>Capture</span>
          </button>
        )}

        {/* Theme Toggle Button - Borderless (Same style as Sidebar Toggle Button) */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="p-2 rounded-xl text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#E1E8DF] dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-slate-400 hover:text-amber-400 transition-colors" strokeWidth={2} />
          ) : (
            <Moon className="w-5 h-5 text-[#202820] hover:text-[#2E7D5B] transition-colors" strokeWidth={2} />
          )}
        </button>

        {/* Executive Notification Bell - Borderless (Same style as Sidebar Toggle Button) */}
        <button
          type="button"
          onClick={() => alert("12 Executive Alerts Active:\n• 1 Critical Eat-the-Frog MIT pending\n• 3 High-Impact Decision items scheduled\n• 8 Habit routines primed for completion")}
          className="relative p-2 rounded-xl text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#E1E8DF] dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer select-none shrink-0"
          title="Executive Alerts (12 active notifications)"
        >
          <Bell className="w-5 h-5" strokeWidth={2} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#101510]" />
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
