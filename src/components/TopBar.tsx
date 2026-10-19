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
  Plus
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

const getPillarGlassGlow = (pillar?: string) => {
  switch (pillar) {
    case 'physical':
      return {
        glow: 'from-emerald-500/25 via-teal-400/20 to-emerald-500/20 dark:from-emerald-500/30 dark:via-teal-500/15 dark:to-emerald-500/10',
        sheen: 'bg-gradient-to-b from-emerald-500/10 via-teal-400/4 to-transparent dark:from-emerald-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-emerald-400/50 dark:via-emerald-400/35'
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
        glow: 'from-cyan-500/25 via-teal-400/20 to-cyan-500/20 dark:from-cyan-500/30 dark:via-teal-500/15 dark:to-cyan-500/10',
        sheen: 'bg-gradient-to-b from-cyan-500/10 via-teal-400/4 to-transparent dark:from-cyan-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-cyan-400/50 dark:via-cyan-400/35'
      };
    default:
      // Sankalp signature luminous electric indigo & azure liquid glass spread
      return {
        glow: 'from-indigo-500/20 via-blue-400/20 to-indigo-500/15 dark:from-indigo-500/25 dark:via-blue-500/15 dark:to-indigo-500/10',
        sheen: 'bg-gradient-to-b from-indigo-500/10 via-blue-400/4 to-transparent dark:from-indigo-500/14 dark:via-transparent dark:to-transparent',
        line: 'via-indigo-400/50 dark:via-indigo-400/35'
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
  onQuickCapture,
  onOpenPromptWise: _onOpenPromptWise,
  onOpenCopilot,
  onSearchClick,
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
  user: _user,
  children
}) => {
  const glassTheme = getPillarGlassGlow(activePillar);

  return (
    <header className="relative sticky top-0 z-30 h-16 bg-white/75 dark:bg-[#0a0a0a]/75 backdrop-blur-xl backdrop-saturate-180 border-b border-slate-200/80 dark:border-[#414441]/80 px-3 sm:px-4 md:px-8 flex items-center justify-between transition-colors shadow-xs overflow-hidden select-none">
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
