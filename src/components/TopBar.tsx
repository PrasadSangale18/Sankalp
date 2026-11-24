import React, { useState, useRef, useEffect } from 'react';
import { 
  Grid3X3, 
  ListTodo, 
  FolderKanban, 
  Inbox, 
  Sun, 
  Moon, 
  Search, 
  Plus, 
  ChevronDown, 
  Settings as SettingsIcon, 
  LogOut, 
  Download, 
  Sparkles, 
  ShieldCheck 
} from 'lucide-react';
import { SidebarToggleButton } from './SidebarToggleButton';
import { Button } from './ui/button';
import { SankalpLogo } from './LifeOSLogo';
import type { ThemeMode } from '../types';

interface TopBarProps {
  currentView: 'matrix' | 'list' | 'projects' | 'inbox';
  onViewChange: (view: 'matrix' | 'list' | 'projects' | 'inbox') => void;
  showViewSwitcher?: boolean;
  inboxCount?: number;
  isDarkMode: boolean;
  themeMode?: ThemeMode;
  onToggleDarkMode: () => void;
  onSetThemeMode?: (mode: ThemeMode) => void;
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
  user?: { name: string; email: string; role?: string } | null;
  onSignOut?: () => void;
  onOpenSettings?: () => void;
  onOpenExport?: () => void;
  onOpenPrompt?: () => void;
  children?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  onViewChange,
  showViewSwitcher = true,
  inboxCount = 0,
  isDarkMode,
  themeMode,
  onToggleDarkMode,
  onSetThemeMode,
  activePillar: _activePillar,
  onQuickCapture,
  onOpenPromptWise,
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
  onSignOut,
  onOpenSettings,
  onOpenExport,
  onOpenPrompt,
  children
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const getInitials = (name?: string) => {
    if (!name) return 'PS';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase() || 'PS';
  };

  const initials = getInitials(user?.name);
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

        <div className={`flex items-center gap-1.5 sm:gap-2 whitespace-nowrap ${showViewSwitcher ? 'sm:hidden xl:inline-flex' : ''}`}>
          <h1 className="text-xs sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
            {pageTitle}
          </h1>
        </div>

        {showViewSwitcher && onViewChange && (
          <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] ml-1 sm:ml-2">
            {[
              { id: 'matrix', label: 'Matrix', icon: Grid3X3 },
              { id: 'list', label: 'List', icon: ListTodo },
              { id: 'projects', label: 'Projects', icon: FolderKanban },
              { id: 'inbox', label: 'Inbox', icon: Inbox, count: inboxCount }
            ].map(v => {
              const VIcon = v.icon;
              const isActive = currentView === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onViewChange(v.id as any)}
                  className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-white/[0.1] text-emerald-600 dark:text-emerald-400 shadow-2xs font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                  title={`Switch to ${v.label} view`}
                >
                  <VIcon size={12} className={isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'} />
                  <span>{v.label}</span>
                  {v.count !== undefined && v.count > 0 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                      {v.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Center: Brand Name "Sankalp" */}
      <div className="flex items-center justify-center flex-1 min-w-0 pointer-events-auto z-20">
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-xl select-none transition-all duration-200 cursor-pointer hover:bg-slate-100 dark:hover:bg-white/[0.06] shrink-0"
          title="Sankalp — Return to Dashboard"
        >
          <SankalpLogo variant="icon" size={22} className="group-hover:scale-105 transition-transform shrink-0" />
          <span className="hidden xs:inline text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors font-sans">
            Sankalp
          </span>
        </button>
      </div>

      {/* Right Controls: Search (Mobile), Quick Capture, Theme Toggle, Executive Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-end z-20">
        {onSearchClick && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSearchClick();
            }}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] border border-transparent hover:border-slate-200 dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            title="Search tasks, notes, commands (⌘K)"
            aria-label="Search or jump to (⌘K)"
          >
            <Search className="w-5 h-5 text-slate-600 dark:text-slate-300" strokeWidth={2} />
          </button>
        )}

        {/* PromptWise AI Studio Quick Access Button */}
        {onOpenPromptWise && (
          <button
            type="button"
            onClick={onOpenPromptWise}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-[#2E7D5B] dark:text-[#72C68B] border border-emerald-500/20 hover:border-emerald-500/35 transition-all shadow-2xs cursor-pointer active:scale-95"
            title="PromptWise AI Studio (236+ prompts, playground & optimizer)"
          >
            <Sparkles size={12} className="text-amber-500" />
            <span>AI Studio</span>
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

        {/* Theme Toggle Button - 3-State Cycle (Green Dark ➔ Full Dark ➔ Full Light) */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] border border-transparent hover:border-slate-200 dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
          title={
            (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark'
              ? "Theme: Green Dark (Click for Full Dark OLED)"
              : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark'
              ? "Theme: Full Dark OLED (Click for Full Light)"
              : "Theme: Full Light (Click for Green Dark)"
          }
        >
          {(themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark' ? (
            <span className="relative flex items-center justify-center" title="Green Dark: Forest Nature Mode">
              <Moon className="w-5 h-5 text-emerald-600 dark:text-emerald-400 transition-colors" strokeWidth={2.2} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </span>
          ) : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark' ? (
            <span className="relative flex items-center justify-center" title="Full Dark: 0-IRE OLED Mode">
              <Moon className="w-5 h-5 text-white transition-colors" strokeWidth={2.4} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 ring-1 ring-black" />
            </span>
          ) : (
            <Sun className="w-5 h-5 text-amber-500 hover:text-amber-600 transition-colors" strokeWidth={2.2} />
          )}
        </button>

        {/* Executive User Profile Pill (Linear / Raycast Standard) */}
        <div className="relative" ref={profileDropdownRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu(prev => !prev)}
            className="flex items-center gap-2 p-1 pl-1.5 sm:px-2 sm:py-1 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] hover:bg-slate-200/60 dark:hover:bg-white/[0.08] border border-slate-200/70 dark:border-white/[0.08] transition-all cursor-pointer shadow-2xs"
            title="User Account & Workspace Profile"
          >
            {/* Avatar with Status Pulse */}
            <div className="relative shrink-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-600 via-[#2E7D5B] to-teal-800 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#101510]" />
            </div>
            <div className="hidden lg:flex flex-col text-left leading-none pr-0.5">
              <span className="text-[11.5px] font-bold text-slate-900 dark:text-white truncate max-w-[110px]">
                {user?.name || 'Prasad Sangale'}
              </span>
              <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 flex items-center gap-1">
                Founder • Pro
              </span>
            </div>
            <ChevronDown size={12} className={`text-slate-400 transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`} />
          </button>

          {/* Floating Executive Profile Card */}
          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200/90 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Profile Header */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 via-[#2E7D5B] to-teal-800 text-white font-bold text-sm flex items-center justify-center shadow-md shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {user?.name || 'Prasad Sangale'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {user?.email || 'prasad@sankalp.internal'}
                  </div>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mt-1 rounded text-[9px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                    Sovereign Life OS
                  </span>
                </div>
              </div>

              {/* 3-Mode Theme Selector Segment (Green Dark | Full Dark | Full Light) */}
              <div className="mb-2 p-1.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/60 dark:border-white/[0.08]">
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 px-1 py-0.5 mb-1 flex items-center justify-between">
                  <span>Visual Theme</span>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                    {(themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark' 
                      ? '🌲 Green Dark' 
                      : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark' 
                      ? '🖤 Full Dark' 
                      : '☀️ Full Light'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => onSetThemeMode ? onSetThemeMode('green-dark') : onToggleDarkMode()}
                    className={`px-1 py-1.5 rounded-lg text-[10px] font-semibold flex flex-col items-center gap-0.5 transition-all cursor-pointer ${
                      (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'green-dark'
                        ? 'bg-emerald-600 text-white shadow-xs font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/[0.08]'
                    }`}
                    title="Green Dark: Signature nature forest slate with calming emerald radiance"
                  >
                    <span className="text-xs">🌲</span>
                    <span className="leading-tight">Green Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetThemeMode ? onSetThemeMode('full-dark') : onToggleDarkMode()}
                    className={`px-1 py-1.5 rounded-lg text-[10px] font-semibold flex flex-col items-center gap-0.5 transition-all cursor-pointer ${
                      (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark'
                        ? 'bg-black text-white ring-1 ring-white/20 shadow-xs font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/[0.08]'
                    }`}
                    title="Full Dark: True 0-IRE OLED pure pitch black with specular contrast"
                  >
                    <span className="text-xs">🖤</span>
                    <span className="leading-tight">Full Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetThemeMode ? onSetThemeMode('light') : onToggleDarkMode()}
                    className={`px-1 py-1.5 rounded-lg text-[10px] font-semibold flex flex-col items-center gap-0.5 transition-all cursor-pointer ${
                      (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'light'
                        ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/[0.08]'
                    }`}
                    title="Full Light: Crisp daylight canvas with high-contrast executive typography"
                  >
                    <span className="text-xs">☀️</span>
                    <span className="leading-tight">Full Light</span>
                  </button>
                </div>
              </div>

              {/* Local-First Telemetry Bar */}
              <div className="px-2.5 py-1.5 mb-2 rounded-lg bg-emerald-500/5 border border-emerald-500/15 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                  <ShieldCheck size={12} className="text-emerald-500" />
                  <span>Storage Engine</span>
                </div>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">Encrypted Dexie DB</span>
              </div>

              {/* Action Menu */}
              <div className="space-y-0.5 text-xs font-medium">
                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={() => { setShowProfileMenu(false); onOpenSettings(); }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    <SettingsIcon size={14} className="text-slate-400" />
                    <span>Account & Preferences</span>
                  </button>
                )}
                {onOpenExport && (
                  <button
                    type="button"
                    onClick={() => { setShowProfileMenu(false); onOpenExport(); }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    <Download size={14} className="text-emerald-500" />
                    <span>Export Workspace Backup</span>
                  </button>
                )}
                {onOpenPrompt && (
                  <button
                    type="button"
                    onClick={() => { setShowProfileMenu(false); onOpenPrompt(); }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    <Sparkles size={14} className="text-amber-500" />
                    <span>Prompt-Wise Decomposition</span>
                  </button>
                )}
                
                <div className="h-px bg-slate-200/80 dark:bg-white/[0.08] my-1" />

                {onSignOut && (
                  <button
                    type="button"
                    onClick={() => { setShowProfileMenu(false); onSignOut(); }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <LogOut size={14} />
                    <span>Lock / Sign Out</span>
                  </button>
                )}
              </div>
            </div>
          )}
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
