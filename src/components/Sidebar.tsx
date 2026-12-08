import React, { useState, useRef, useEffect } from 'react';
import { 
  Trophy,
  BookOpen, 
  Sparkles, 
  Flame,
  Clock,
  ChevronDown,
  Settings as SettingsIcon,
  LogOut,
  Download,
  Sliders,
  Wrench,
  Layers,
  Target,
  Brain,
  Dumbbell,
  Sunrise,
  Calendar,
  LayoutDashboard,
  GitBranch,
  Users,
  Grid3X3
} from 'lucide-react';
import { SidebarToggleButton } from './SidebarToggleButton';
import { SankalpLogo } from './LifeOSLogo';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  isOpen: boolean;            // Mobile open state
  isDesktopOpen: boolean;     // Desktop (pinned || hovered) state
  isPinned?: boolean;
  onDesktopToggle?: () => void;
  onClose: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  notesCount?: number;
  completedCount?: number;
  totalCount?: number;
  isMobile?: boolean;
  user?: { name: string; email: string; role?: string } | null;
  onSignOut?: () => void;
  onOpenExport?: () => void;
  onOpenPrompt?: () => void;
  onOpenUtilities?: () => void;
}

interface NavItem {
  id: string;
  name: string;
  icon: any;
  desc?: string;
  count?: number;
  badge?: string;
}

interface NavGroup {
  category: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  isOpen,
  isDesktopOpen,
  isPinned = false,
  onDesktopToggle,
  onClose,
  onMouseEnter,
  onMouseLeave,
  notesCount: _notesCount = 0,
  completedCount: _completedCount = 0,
  totalCount: _totalCount = 0,
  isMobile = false,
  user,
  onSignOut,
  onOpenExport,
  onOpenPrompt,
  onOpenUtilities
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowUserMenu(false);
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

  const navGroups: NavGroup[] = [
    {
      category: 'CORE',
      items: [
        { id: 'tasks', name: 'Dashboard', icon: LayoutDashboard },
        { id: 'matrix', name: 'Eisenhower Matrix', icon: Grid3X3 },
        { id: 'projects', name: 'Goals & Principles', icon: Target },
        { id: 'calendar', name: 'Schedule', icon: Calendar },
        { id: 'focus', name: 'Deep Work', icon: Clock },
        { id: 'habits', name: 'Habits', icon: Flame }
      ]
    },
    {
      category: 'GROWTH',
      items: [
        { id: 'study', name: 'Study & Cards', icon: Brain },
        { id: 'fitness', name: 'Fitness & Looks', icon: Dumbbell },
        { id: 'challenges', name: '21-Day Plan', icon: Sunrise },
        { id: 'connect', name: 'Connect & Fit', icon: Users }
      ]
    },
    {
      category: 'SECOND BRAIN',
      items: [
        { id: 'notes', name: 'Notes & Journal', icon: BookOpen },
        { id: 'mindmap', name: 'Mind Map', icon: GitBranch },
        { id: 'organizer', name: 'Organizer', icon: Sparkles }
      ]
    },
    {
      category: 'SYSTEM',
      items: [
        { id: 'analytics', name: 'Scoreboard', icon: Trophy },
        { id: 'utils', name: 'Tools', icon: Wrench },
        { id: 'architecture', name: 'Architecture', icon: Layers }
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sliding Navigation Container */}
      <aside
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className={`fixed top-0 bottom-0 left-0 z-50 w-[228px] lg:w-[228px] ui-sidebar backdrop-blur-xl border-r flex flex-col justify-between transition-transform duration-250 ease-out ${
          isOpen ? 'translate-x-0 pointer-events-auto' : '-translate-x-full pointer-events-none'
        } ${isDesktopOpen ? 'lg:translate-x-0 shadow-2xl lg:pointer-events-auto' : 'lg:-translate-x-full lg:pointer-events-none'}`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto custom-scrollbar">
          {/* Brand Header (h-16 matches TopBar height perfectly) */}
          <div className="h-16 flex items-center justify-between gap-2 px-3 border-b border-[var(--border-default)] bg-transparent shrink-0">
            <button 
              type="button"
              onClick={() => {
                onTabChange('tasks');
                if (onClose) onClose();
              }}
              className="flex items-center min-w-0 flex-1 group text-left cursor-pointer focus:outline-none"
              aria-label="Sankalp — Return to Life Dashboard"
            >
              <SankalpLogo 
                variant="full" 
                showTagline={true}
                size={30} 
              />
            </button>

            <div className="flex items-center gap-1">
              {onDesktopToggle && (
                <div className="hidden lg:flex">
                  <SidebarToggleButton 
                    onClick={onDesktopToggle} 
                    isOpen={isDesktopOpen} 
                    isPinned={isPinned}
                    variant="panel"
                    ariaLabel={isPinned ? "Collapse sidebar (Ctrl+Shift+S)" : "Pin sidebar (Ctrl+Shift+S)"}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Navigation Items - Cleanly grouped with subtle dividers */}
          <nav className="px-2 py-2.5 space-y-2 flex-1" aria-label="Main navigation">
            {navGroups.map((group, idx) => (
              <div
                key={group.category || idx}
                className={`space-y-0.5 ${idx > 0 ? 'pt-2 border-t border-[var(--border-subtle)]' : ''}`}
              >
                <div className="px-3 pb-1 text-[9.5px] font-bold tracking-[0.08em] uppercase text-[var(--text-muted)]">
                  {group.category}
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onTabChange(item.id);
                          if (typeof window !== 'undefined' && window.innerWidth < 1024 && onClose) {
                            onClose();
                          }
                        }}
                        title={item.name}
                        aria-current={isActive ? 'page' : undefined}
                        aria-label={item.name}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] transition-all group cursor-pointer ${
                          isActive
                            ? 'sankalp-nav-item-active font-semibold'
                            : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
                        }`}
                      >
                        <Icon className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
                          isActive ? 'text-current' : 'sankalp-nav-icon group-hover:scale-105'
                        }`} aria-hidden="true" />
                        <span className="truncate leading-tight">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* User Profile Footer (Executive Founder Standard) */}
        <div className="p-2 border-t border-[var(--border-default)] bg-[var(--bg-surface-elevated)]/40 relative shrink-0" ref={userMenuRef}>
          {/* Popover Menu (Upward) */}
          {showUserMenu && (
            <div className="absolute bottom-full left-2 right-2 mb-2 rounded-2xl bg-[var(--popover)] border border-[var(--border-default)] shadow-[var(--shadow-modal)] p-2 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
              {/* Profile Card Header */}
              <div className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center gap-2.5 mb-2">
                <div className="ui-avatar w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                  {getInitials(user?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {user?.name || 'Prasad Sangale'}
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)] truncate">
                    {user?.email || 'prasad@sankalp.internal'}
                  </div>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.2 mt-0.5 rounded text-[8.5px] font-mono font-bold uppercase ui-badge-accent">
                    <span className="w-1 h-1 rounded-full bg-current" />
                    Life OS Founder
                  </span>
                </div>
              </div>

              {/* Menu Actions */}
              <div className="p-0.5 space-y-0.5 text-xs font-medium">
                {onOpenExport && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenExport();
                      setShowUserMenu(false);
                      if (isMobile && onClose) onClose();
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 ui-icon-accent group-hover:scale-110 transition-transform" />
                    <span>Export & Data Backup</span>
                  </button>
                )}

                {onOpenPrompt && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenPrompt();
                      setShowUserMenu(false);
                      if (isMobile && onClose) onClose();
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 group-hover:scale-110 transition-transform" />
                    <span>Prompt-Wise Decomposition</span>
                  </button>
                )}

                {onOpenUtilities && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenUtilities();
                      setShowUserMenu(false);
                      if (isMobile && onClose) onClose();
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 ui-icon-accent group-hover:scale-110 transition-transform" />
                    <span>Utilities & Preferences</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onTabChange('settings');
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                >
                  <SettingsIcon className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--accent-ink)] transition-colors" />
                  <span>System Settings</span>
                </button>

                <div className="h-px bg-[var(--border-default)] my-1" />

                <button
                  type="button"
                  onClick={() => {
                    if (onSignOut) onSignOut();
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-[var(--status-danger-ink)] hover:bg-[var(--status-danger-bg)] rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Lock / Sign Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Trigger Profile Card (Clean Prahari Flat Footer — No Outer Box) */}
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-xl text-left transition-colors group cursor-pointer border-0 ${
              showUserMenu 
                ? 'bg-[var(--bg-surface-hover)]' 
                : 'bg-transparent hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            <div className="ui-avatar w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[12px] font-bold text-[var(--text-primary)] block leading-tight truncate">
                {user?.name || 'Prasad Sangale'}
              </span>
              {user?.email && (
                <span className="text-[10px] text-[var(--text-secondary)] block leading-none truncate mt-1 font-medium">
                  {user.email}
                </span>
              )}
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] shrink-0 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </aside>
    </>
  );
};
