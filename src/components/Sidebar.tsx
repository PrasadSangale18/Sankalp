import React, { useState, useRef, useEffect } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  Flame,
  Clock,
  ChevronDown,
  Settings as SettingsIcon,
  LogOut,
  Download,
  Sliders,
  Layers,
  Target,
  LayoutDashboard,
  GitBranch,
  Users,
  Grid3X3
} from 'lucide-react';
import { SidebarToggleButton } from './SidebarToggleButton';
import { getUserInitials } from '../utils/domainHelpers';
import { SankalpLogo } from './LifeOSLogo';
import { getSectionHref } from '../utils/navigationState';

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

  const getInitials = (name?: string) => getUserInitials(name, 'PS');

  const navGroups: NavGroup[] = [
    {
      category: 'CORE',
      items: [
        { id: 'tasks', name: 'Dashboard', icon: LayoutDashboard },
        { id: 'matrix', name: 'Tasks & Matrix', icon: Grid3X3 },
        { id: 'notes', name: 'Notes', icon: BookOpen },
        { id: 'mindmap', name: 'Mind Map', icon: GitBranch },
        { id: 'habits', name: 'Skills & Habits', icon: Flame },
        { id: 'focus', name: 'Calendar & Deep Work', icon: Clock }
      ]
    },
    {
      category: 'GROWTH & BRAIN',
      items: [
        { id: 'projects', name: 'Goals & Principles', icon: Target },
        { id: 'connect', name: 'Connect & Fit', icon: Users }
      ]
    },
    {
      category: 'SYSTEM',
      items: [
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

      {/* Sliding Navigation Container (Instagram / YouTube 72px Icon Rail -> 252px Hover/Pinned) */}
      <aside
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className={`fixed top-0 bottom-0 left-0 z-50 w-[252px] flex flex-col justify-between transition-[transform,width] duration-250 ease-out ${
          isOpen ? 'translate-x-0 pointer-events-auto' : '-translate-x-full pointer-events-none'
        } lg:translate-x-0 lg:pointer-events-auto ${
          isDesktopOpen
            ? 'lg:w-[252px] ui-sidebar backdrop-blur-xl border-r border-[var(--border-default)] shadow-2xl'
            : 'lg:w-[72px] bg-[var(--bg-canvas)]/90 backdrop-blur-md border-r border-transparent lg:border-[var(--border-subtle)]/35 shadow-none'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
          {/* Brand Header (h-16 matches TopBar height perfectly) */}
          <div className={`h-16 flex items-center gap-2 shrink-0 ${
            isDesktopOpen ? 'justify-between px-4 border-b border-[var(--border-default)]' : 'justify-between px-4 lg:justify-center lg:px-0 border-b border-transparent'
          }`}>
            <a
              href={getSectionHref('tasks')}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onTabChange('tasks');
                if (onClose) onClose();
              }}
              className={`flex items-center min-w-0 group text-left cursor-pointer rounded-xl ${
                isDesktopOpen ? 'flex-1' : 'flex-1 lg:flex-initial lg:justify-center'
              }`}
              aria-label="Sankalp — Return to Life Dashboard"
            >
              <span className={isDesktopOpen ? 'block' : 'block lg:hidden'}>
                <SankalpLogo 
                  variant="full" 
                  showTagline={true}
                  size={30} 
                />
              </span>
              {!isDesktopOpen && (
                <span className="hidden lg:inline-flex items-center justify-center w-11 h-11 rounded-xl hover:bg-[var(--bg-surface-hover)] transition-colors">
                  <SankalpLogo 
                    variant="icon" 
                    showTagline={false}
                    size={32} 
                  />
                </span>
              )}
            </a>

            <div className={`flex items-center gap-1 ${isDesktopOpen ? '' : 'hidden'}`}>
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

          {/* Navigation Items - Cleanly grouped when expanded, pure icon rail when collapsed */}
          <nav className={`py-3.5 flex-1 ${isDesktopOpen ? 'px-3 space-y-4' : 'px-3 lg:px-2 space-y-4 lg:space-y-1.5'}`} aria-label="Main navigation">
            {navGroups.map((group, idx) => (
              <div
                key={group.category || idx}
                className="space-y-1"
              >
                <div className={`px-3 pb-1 text-[10px] font-bold tracking-[0.09em] uppercase text-[var(--text-muted)] ${
                  isDesktopOpen ? '' : 'lg:hidden'
                }`}>
                  {group.category}
                </div>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentTab === item.id;
                    return (
                      <a
                        key={item.id}
                        href={getSectionHref(item.id)}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                          e.preventDefault();
                          onTabChange(item.id);
                          if (typeof window !== 'undefined' && window.innerWidth < 1024 && onClose) {
                            onClose();
                          }
                        }}
                        title={item.name}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center rounded-xl text-[12.5px] transition-all group cursor-pointer ${
                          isDesktopOpen ? 'gap-3 px-3 py-2.5' : 'gap-3 px-3 py-2.5 lg:justify-center lg:px-0 lg:py-2.5'
                        } ${
                          isActive
                            ? isDesktopOpen
                              ? 'sankalp-nav-item-active font-semibold'
                              : 'sankalp-nav-item-active lg:!bg-transparent lg:!border-transparent lg:text-[var(--text-primary)] font-semibold'
                            : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-transparent'
                        }`}
                      >
                        <Icon
                          fill={isActive && !isDesktopOpen ? 'currentColor' : 'none'}
                          strokeWidth={isActive && !isDesktopOpen ? 2.2 : 1.9}
                          className={`transition-transform duration-200 shrink-0 ${
                            isDesktopOpen ? 'w-4 h-4' : 'w-4 h-4 lg:w-[21px] lg:h-[21px]'
                          } ${
                            isActive ? 'text-current scale-105' : 'sankalp-nav-icon group-hover:scale-105'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={`truncate leading-tight ${isDesktopOpen ? '' : 'lg:hidden'}`}>{item.name}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* User Profile Footer (Executive Founder Standard) */}
        <div className={`p-2 relative shrink-0 ${
          isDesktopOpen ? 'border-t border-[var(--border-default)] bg-[var(--bg-surface-elevated)]/40' : 'border-t border-[var(--border-default)] lg:border-transparent bg-[var(--bg-surface-elevated)]/40 lg:bg-transparent'
        }`} ref={userMenuRef}>
          {/* Popover Menu (Upward) */}
          {showUserMenu && (
            <div className="absolute bottom-full left-2 mb-2 w-[236px] rounded-2xl bg-[var(--popover)] border border-[var(--border-default)] shadow-[var(--shadow-modal)] p-2 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
              {/* Profile Card Header */}
              <div className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] flex items-center gap-2.5 mb-2">
                <div className="ui-avatar w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                  {getInitials(user?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {user?.name || 'Local Workspace'}
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)] truncate">
                    {user?.email || 'local@sankalp.internal'}
                  </div>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mt-0.5 rounded text-[10px] font-sans font-bold uppercase ui-badge-accent">
                    <span className="w-1 h-1 rounded-full bg-current" />
                    Local Workspace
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

                <a
                  href={getSectionHref('settings')}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onTabChange('settings');
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                >
                  <SettingsIcon className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--accent-ink)] transition-colors" />
                  <span>System Settings</span>
                </a>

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
            className={`w-full flex items-center rounded-xl text-left transition-colors group cursor-pointer border-0 ${
              isDesktopOpen ? 'gap-2.5 px-2 py-2' : 'gap-2.5 px-2 py-2 lg:justify-center lg:px-0'
            } ${
              showUserMenu 
                ? 'bg-[var(--bg-surface-hover)]' 
                : 'bg-transparent hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            <div className="ui-avatar w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
            <div className={`flex-1 min-w-0 ${isDesktopOpen ? '' : 'lg:hidden'}`}>
              <span className="text-[12px] font-bold text-[var(--text-primary)] block leading-tight truncate">
                {user?.name || 'Local Workspace'}
              </span>
              {user?.email && (
                <span className="text-[10px] text-[var(--text-secondary)] block leading-none truncate mt-1 font-medium">
                  {user.email}
                </span>
              )}
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] shrink-0 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''} ${isDesktopOpen ? '' : 'lg:hidden'}`} />
          </button>
        </div>
      </aside>
    </>
  );
};
