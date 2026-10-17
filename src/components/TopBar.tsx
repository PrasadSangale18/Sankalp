import React from 'react';
import { 
  Sun, 
  Moon, 
  LayoutGrid, 
  List, 
  FolderKanban, 
  Inbox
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

const getPillarGlassGlow = (pillar?: string) => {
  switch (pillar) {
    case 'physical':
      return {
        glow: 'from-amber-500/25 via-orange-400/20 to-amber-500/20 dark:from-amber-500/30 dark:via-orange-500/15 dark:to-amber-500/10',
        sheen: 'bg-gradient-to-b from-amber-500/10 via-orange-400/4 to-transparent dark:from-amber-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-amber-400/50 dark:via-amber-400/35'
      };
    case 'mental':
      return {
        glow: 'from-sky-500/25 via-blue-400/20 to-sky-500/20 dark:from-sky-500/30 dark:via-blue-500/15 dark:to-sky-500/10',
        sheen: 'bg-gradient-to-b from-sky-500/10 via-blue-400/4 to-transparent dark:from-sky-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-sky-400/50 dark:via-sky-400/35'
      };
    case 'relational':
      return {
        glow: 'from-rose-500/25 via-pink-400/20 to-rose-500/20 dark:from-rose-500/30 dark:via-pink-500/15 dark:to-rose-500/10',
        sheen: 'bg-gradient-to-b from-rose-500/10 via-pink-400/4 to-transparent dark:from-rose-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-rose-400/50 dark:via-rose-400/35'
      };
    case 'spiritual':
      return {
        glow: 'from-purple-500/25 via-violet-400/20 to-purple-500/20 dark:from-purple-500/30 dark:via-violet-500/15 dark:to-purple-500/10',
        sheen: 'bg-gradient-to-b from-purple-500/10 via-violet-400/4 to-transparent dark:from-purple-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-purple-400/50 dark:via-purple-400/35'
      };
    case 'financial':
      return {
        glow: 'from-emerald-500/25 via-teal-400/20 to-emerald-500/20 dark:from-emerald-500/30 dark:via-teal-500/15 dark:to-emerald-500/10',
        sheen: 'bg-gradient-to-b from-emerald-500/10 via-teal-400/4 to-transparent dark:from-emerald-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-emerald-400/50 dark:via-emerald-400/35'
      };
    default:
      // Prahari / Sankalp signature luminous orange liquid glass spread
      return {
        glow: 'from-orange-500/25 via-amber-400/25 to-orange-500/20 dark:from-orange-500/30 dark:via-amber-500/15 dark:to-orange-500/10',
        sheen: 'bg-gradient-to-b from-orange-500/10 via-amber-400/4 to-transparent dark:from-orange-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-orange-400/50 dark:via-orange-400/35'
      };
  }
};

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  onViewChange,
  showViewSwitcher = true,
  inboxCount = 0,
  isDarkMode,
  onToggleDarkMode,
  activePillar,
  pageTitle = "Shift Radar",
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
  const getInitials = (name?: string) => {
    if (!name) return 'PR';
    const trimmed = name.trim();
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase() || 'PR';
  };
  const initials = getInitials(user?.name);
  const glassTheme = getPillarGlassGlow(activePillar);

  return (
    <header className="relative sticky top-0 z-30 h-16 bg-white/75 dark:bg-[#05080C]/75 backdrop-blur-xl backdrop-saturate-180 border-b border-slate-200/80 dark:border-[#1E293B]/80 px-3 sm:px-4 md:px-8 flex items-center justify-between transition-colors shadow-xs overflow-hidden select-none">
      {/* Liquid Glass Ambient Color Spreading Sheen (Prahari / Apple iOS Liquid Glass) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* Ambient radial color spreading orb diffusing into the top glass */}
        <div 
          className={`absolute -top-10 left-1/2 -translate-x-1/2 w-4/5 max-w-3xl h-24 bg-gradient-to-r ${glassTheme.glow} blur-2xl rounded-full transition-all duration-700 ease-out`} 
        />
        {/* Subtle vertical frosted glass tint */}
        <div 
          className={`absolute inset-0 ${glassTheme.sheen} transition-all duration-700 ease-out`} 
        />
        {/* Specular glass highlight line at the very top edge (Apple iOS specular reflection) */}
        <div className={`absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent ${glassTheme.line} to-transparent transition-all duration-700`} />
        {/* Fine bottom glass highlight */}
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/40 dark:via-white/5 to-transparent" />
      </div>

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
          <div className="hidden xl:flex items-center bg-slate-100 dark:bg-[#11161D] p-1 rounded-xl border border-slate-200/80 dark:border-[#1E293B]">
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
                      ? 'bg-white dark:bg-[#161D27] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      isActive 
                        ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold'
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

      {/* Center: Big Capital SANKALP Brand Title (Exact PRAHARI Styling & Hover) */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-auto z-10">
        <button
          type="button"
          onClick={onLogoClick}
          className="text-base sm:text-xl md:text-2xl font-black tracking-[0.18em] sm:tracking-[0.25em] text-slate-900 dark:text-white uppercase font-mono select-none hover:text-orange-500 dark:hover:text-orange-400 transition-colors drop-shadow-sm whitespace-nowrap cursor-pointer"
        >
          SANKALP
        </button>
      </div>

      {/* Right Controls: Exact PRAHARI 3-item layout (Theme toggle, Bell badge, Profile pill) */}
      <div className="relative z-10 flex items-center gap-2 sm:gap-3">
        {/* Theme Toggle Button - Calm neutral slate by default; glows on hover/clickable region */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="group w-9 h-9 rounded-xl bg-slate-50 dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] text-slate-400 dark:text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-400/50 hover:bg-amber-400/10 dark:hover:bg-amber-400/10 hover:shadow-[0_0_12px_rgba(251,191,36,0.3)] transition-all duration-200 cursor-pointer flex items-center justify-center shrink-0"
          title="Toggle Theme"
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-all duration-200 group-hover:scale-110" />
          ) : (
            <Moon className="w-4 h-4 text-slate-500 group-hover:text-indigo-500 transition-all duration-200 group-hover:scale-110" />
          )}
        </button>

        {/* Notification Bell with Badge */}
        <div className="relative">
          <button
            type="button"
            className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center justify-center shrink-0"
            title="12 Active Notifications"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-bell">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
            </svg>
          </button>
          <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-[#EF4444] text-white shadow-xs font-mono">
            12
          </span>
        </div>

        {/* Organization / Profile Badge - Hidden on mobile so right controls don't crowd center title */}
        <div className="hidden sm:flex items-center">
          {children ? (
            children
          ) : (
            <div className="flex items-center gap-2 pl-1">
              <span className="px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] text-[10px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono shadow-xs">
                SANKALP WORKSPACE
              </span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center font-bold text-xs shadow-xs font-mono">
                {initials}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
