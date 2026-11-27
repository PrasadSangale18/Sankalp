import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Sun, 
  Moon, 
  Search, 
  Plus, 
  ChevronDown, 
  Settings as SettingsIcon, 
  LogOut, 
  Download, 
  Sparkles, 
  ShieldCheck,
  Grid3X3,
  ListTodo,
  FolderKanban,
  Inbox,
  Zap,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useStore } from '../store';
import { useSound } from '../hooks/useSound';
import { SidebarToggleButton } from './SidebarToggleButton';
import { Button } from './ui/button';
import { PrimaryNav } from './PrimaryNav';
import type { ThemeMode } from '../types';

interface TopBarProps {
  currentView: 'matrix' | 'list' | 'projects' | 'inbox' | 'sheet';
  onViewChange: (view: 'matrix' | 'list' | 'projects' | 'inbox' | 'sheet') => void;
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
  currentView = 'matrix',
  onViewChange,
  showViewSwitcher = false,
  inboxCount = 0,
  isDarkMode,
  themeMode,
  onToggleDarkMode,
  onSetThemeMode,
  activePillar: _activePillar,
  activeSection,
  onNavigateSection,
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
  onLogoClick: _onLogoClick,
  user,
  onSignOut,
  onOpenSettings,
  onOpenExport,
  onOpenPrompt,
  children
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const { soundEnabled, toggleSound } = useSound();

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

  const items = useStore(s => s.items);
  const totalCompleted = useMemo(() => items.filter(i => i.status === 'done' && !i.deletedAt).length, [items]);
  const notesCount = useMemo(() => items.filter(i => (i.type === 'note' || i.type === 'idea' || i.type === 'knowledge') && !i.deletedAt).length, [items]);
  const journalCount = useMemo(() => items.filter(i => i.type === 'journal' && !i.deletedAt).length, [items]);
  const habitCompletionsCount = useMemo(() => {
    let count = 0;
    items.forEach(i => {
      if (!i.deletedAt && i.habitHistory) {
        count += Object.values(i.habitHistory).filter(Boolean).length;
      }
    });
    return count;
  }, [items]);

  const lifeLevel = useMemo(() => {
    const totalPoints = totalCompleted * 4 + journalCount * 3 + notesCount * 2 + Math.floor(habitCompletionsCount * 0.8);
    return Math.max(1, Math.floor(totalPoints / 16) + 1);
  }, [totalCompleted, journalCount, notesCount, habitCompletionsCount]);

  const totalXP = useMemo(() => {
    return (totalCompleted * 60) + (notesCount * 35) + (journalCount * 75) + (habitCompletionsCount * 20);
  }, [totalCompleted, notesCount, journalCount, habitCompletionsCount]);

  const initials = getInitials(user?.name);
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
          <h1 className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight truncate max-w-[130px] xs:max-w-[170px] sm:max-w-none">
            {pageTitle}
          </h1>

          {/* View mode switcher for Matrix, List, Projects, Inbox */}
          {showViewSwitcher && onViewChange && (
            <div className="hidden sm:inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] shrink-0 ml-1">
              {[
                { id: 'matrix', label: 'Matrix', icon: Grid3X3 },
                { id: 'list', label: 'List', icon: ListTodo },
                { id: 'projects', label: 'Projects', icon: FolderKanban },
                { id: 'inbox', label: 'Inbox', icon: Inbox, count: inboxCount }
              ].map(v => {
                const VIcon = v.icon;
                const isSel = currentView === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onViewChange(v.id as any)}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold transition-all cursor-pointer select-none ${
                      isSel
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-2xs font-bold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <VIcon size={12} />
                    <span>{v.label}</span>
                    {v.count !== undefined && v.count > 0 && (
                      <span className="text-[9px] font-mono font-bold px-1 rounded-full bg-[var(--accent-bg)] text-[var(--accent-ink)]">
                        {v.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Center: Responsive Primary Navigation (Hick's Law: 5-7 items + More) */}
      <div className="flex items-center justify-center flex-1 min-w-0 px-2 pointer-events-auto z-20">
        {onNavigateSection && (
          <PrimaryNav 
            currentSection={activeSection || 'tasks'} 
            onNavigate={onNavigateSection} 
          />
        )}
      </div>

      {/* Right Controls: Search (Mobile), Quick Capture, Theme Toggle, Executive Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-end z-20 pl-1.5 sm:pl-2">
        {onSearchClick && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSearchClick();
            }}
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            title="Search tasks, notes, commands (⌘K)"
            aria-label="Search or jump to (⌘K)"
          >
            <Search className="w-5 h-5 text-[var(--text-secondary)]" strokeWidth={2} />
          </button>
        )}

        {/* PromptWise AI Studio Quick Access Button */}
        {onOpenPromptWise && (
          <button
            type="button"
            onClick={onOpenPromptWise}
            className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold sankalp-btn-soft shadow-2xs cursor-pointer active:scale-95"
            title="PromptWise AI Studio (236+ prompts, playground & optimizer)"
          >
            <Sparkles size={12} className="text-amber-500" />
            <span>AI Studio</span>
          </button>
        )}

        {/* Real-Time Gamified Sovereign Level & XP Badge */}
        <div 
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold border transition-colors select-none"
          style={{
            background: 'var(--bg-surface-elevated)',
            borderColor: 'var(--border-default)',
            color: 'var(--accent-ink)'
          }}
          title={`Gamified Sovereign Level ${lifeLevel} (${totalXP.toLocaleString()} XP earned)`}
        >
          <Zap size={12} className="fill-current text-amber-500 animate-pulse shrink-0" />
          <span>Lv.{lifeLevel}</span>
          <span className="text-[var(--text-tertiary)]">·</span>
          <span className="text-[11px] text-[var(--text-secondary)] font-medium">{totalXP.toLocaleString()} XP</span>
        </div>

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
              <Moon className="w-5 h-5 ui-icon-accent transition-colors" strokeWidth={2.2} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-pulse" />
            </span>
          ) : (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'full-dark' ? (
            <span className="relative flex items-center justify-center pointer-events-none">
              <Moon className="w-5 h-5 text-white transition-colors" strokeWidth={2.4} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-white ring-1 ring-black shadow-xs" />
            </span>
          ) : (
            <Sun className="w-5 h-5 text-amber-500 hover:text-amber-600 transition-colors" strokeWidth={2.2} />
          )}
        </button>

        {/* Sound Effects Toggle Button (Web Audio Synthesis) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSound();
          }}
          className="hidden sm:flex w-9 h-9 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent hover:border-[var(--border-default)] transition-all active:scale-95 items-center justify-center cursor-pointer shrink-0 select-none"
          title={`Audio Sound Effects: ${soundEnabled ? 'Enabled' : 'Muted'} (Click to toggle)`}
          aria-label={`Toggle sound effects, currently ${soundEnabled ? 'enabled' : 'muted'}`}
        >
          {soundEnabled ? (
            <span className="relative flex items-center justify-center pointer-events-none">
              <Volume2 className="w-5 h-5 text-emerald-500 transition-colors" strokeWidth={2.2} />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </span>
          ) : (
            <VolumeX className="w-5 h-5 text-[var(--text-tertiary)] transition-colors" strokeWidth={2.2} />
          )}
        </button>

        {/* Executive User Profile Pill (Linear / Raycast Standard) */}
        <div className="relative" ref={profileDropdownRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu(prev => !prev)}
            aria-haspopup="true"
            aria-expanded={showProfileMenu}
            aria-label="Open user profile menu"
            className="flex items-center gap-2 p-1 pl-1.5 sm:px-2 sm:py-1 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] transition-all cursor-pointer shadow-2xs"
            title="User Account & Workspace Profile"
          >
            {/* Avatar with Status Pulse */}
            <div className="relative shrink-0">
              <div className="ui-avatar w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shadow-xs">
                {initials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--status-success)] ring-2 ring-[var(--bg-surface)]" />
            </div>
            <div className="hidden 2xl:flex flex-col text-left leading-none pr-0.5">
              <span className="text-[11.5px] font-bold text-[var(--text-primary)] truncate max-w-[110px]">
                {user?.name || 'Prasad Sangale'}
              </span>
              <span className="text-[9px] ui-icon-accent font-semibold mt-0.5 flex items-center gap-1">
                Founder • Pro
              </span>
            </div>
            <ChevronDown size={12} className={`text-[var(--text-tertiary)] transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`} />
          </button>

          {/* Floating Executive Profile Card */}
          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-[var(--popover)] border border-[var(--border-default)] shadow-[var(--shadow-modal)] p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Profile Header */}
              <div className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center gap-3 mb-2">
                <div className="ui-avatar w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center shadow-md shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {user?.name || 'Prasad Sangale'}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] truncate">
                    {user?.email || 'prasad@sankalp.internal'}
                  </div>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mt-1 rounded text-[9px] font-mono font-bold uppercase ui-badge-accent">
                    <span className="w-1 h-1 rounded-full bg-current animate-pulse" />
                    Sovereign Life OS
                  </span>
                </div>
              </div>

              {/* 3-Mode Theme Selector Segment (Green Dark | Full Dark | Full Light) */}
              <div className="mb-2 p-1.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
                <div className="text-[10px] font-bold text-[var(--text-tertiary)] px-1 py-0.5 mb-1 flex items-center justify-between">
                  <span>Visual Theme</span>
                  <span className="font-mono text-[9px] uppercase tracking-wider ui-icon-accent font-bold">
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
                        ? 'bg-[#2E7D5B] text-white shadow-xs font-bold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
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
                        ? 'bg-[#F5F5F5] text-[#09090B] shadow-xs font-bold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                    title="Full Dark: True 0-IRE OLED pure pitch black with neutral monochrome contrast"
                  >
                    <span className="text-xs">🖤</span>
                    <span className="leading-tight">Full Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetThemeMode ? onSetThemeMode('light') : onToggleDarkMode()}
                    className={`px-1 py-1.5 rounded-lg text-[10px] font-semibold flex flex-col items-center gap-0.5 transition-all cursor-pointer ${
                      (themeMode || (isDarkMode ? 'green-dark' : 'light')) === 'light'
                        ? 'bg-[#0F172A] text-white shadow-xs font-bold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                    title="Full Light: Crisp daylight canvas with neutral monochrome hierarchy"
                  >
                    <span className="text-xs">☀️</span>
                    <span className="leading-tight">Full Light</span>
                  </button>
                </div>
              </div>

              {/* Local-First Telemetry Bar */}
              <div className="px-2.5 py-1.5 mb-2 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <ShieldCheck size={12} className="ui-icon-accent" />
                  <span>Storage Engine</span>
                </div>
                <span className="font-mono font-bold ui-icon-accent">Local Dexie DB</span>
              </div>

              {/* Action Menu */}
              <div className="space-y-0.5 text-xs font-medium">
                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={() => { setShowProfileMenu(false); onOpenSettings(); }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                  >
                    <SettingsIcon size={14} className="text-[var(--text-tertiary)]" />
                    <span>Account & Preferences</span>
                  </button>
                )}
                {onOpenExport && (
                  <button
                    type="button"
                    onClick={() => { setShowProfileMenu(false); onOpenExport(); }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                  >
                    <Download size={14} className="ui-icon-accent" />
                    <span>Export Workspace Backup</span>
                  </button>
                )}
                {onOpenPrompt && (
                  <button
                    type="button"
                    onClick={() => { setShowProfileMenu(false); onOpenPrompt(); }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                  >
                    <Sparkles size={14} className="text-amber-500" />
                    <span>Prompt-Wise Decomposition</span>
                  </button>
                )}
                
                <div className="h-px bg-[var(--border-default)] my-1" />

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
