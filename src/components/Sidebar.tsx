import React, { useState, useRef, useEffect } from 'react';
import { 
  Trophy,
  CheckSquare, 
  BookOpen, 
  Sparkles, 
  Compass,
  Flame,
  Clock,
  Cpu,
  ChevronDown,
  Settings as SettingsIcon,
  LogOut,
  Download,
  Sliders,
  Wrench,
  Layers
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

  const navGroups: NavGroup[] = [
    {
      category: 'EXECUTION & FOCUS',
      items: [
        { id: 'tasks', name: 'Dashboard', icon: CheckSquare },
        { id: 'focus', name: 'Focus Timer', icon: Clock },
        { id: 'habits', name: 'Habits & Routines', icon: Flame }
      ]
    },
    {
      category: 'SECOND BRAIN & KNOWLEDGE',
      items: [
        { id: 'notes', name: 'Notes & Knowledge', icon: BookOpen },
        { id: 'mindmap', name: 'Mind Map', icon: Compass },
        { id: 'organizer', name: 'Smart Organizer', icon: Cpu }
      ]
    },
    {
      category: 'SYSTEM & TOOLBOX',
      items: [
        { id: 'utils', name: 'Productivity Hub', icon: Wrench },
        { id: 'analytics', name: 'Life Scoreboard', icon: Trophy },
        { id: 'architecture', name: 'System Architecture', icon: Layers }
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
        className={`fixed top-0 bottom-0 left-0 z-50 w-[214px] lg:w-[214px] bg-white/98 lg:bg-white/95 dark:bg-[#0D1017]/95 lg:dark:bg-[#0D1017]/90 backdrop-blur-xl border-r border-slate-200/80 dark:border-white/[0.08] flex flex-col justify-between transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDesktopOpen ? 'lg:translate-x-0 shadow-2xl' : 'lg:-translate-x-full'}`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto custom-scrollbar">
          {/* Brand Header (h-16 matches TopBar height perfectly) */}
          <div className="h-16 flex items-center justify-between px-3.5 border-b border-slate-200/80 dark:border-white/[0.08] bg-transparent shrink-0">
            <button 
              type="button"
              onClick={() => {
                onTabChange('tasks');
                if (onClose) onClose();
              }}
              className="flex items-center group text-left cursor-pointer transition-transform"
              title="Sankalp — Return to Life Dashboard"
            >
              <SankalpLogo 
                variant="full" 
                showTagline={false}
                size={30} 
                className="group-hover:scale-105 transition-transform" 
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

          {/* Navigation Groups - Clean, spacious single-line SaaS standard */}
          <nav className="px-2 py-3 space-y-2 flex-1">
            {navGroups.map((group, idx) => (
              <div key={group.category || idx} className="space-y-0.5">
                {group.category ? (
                  <div className="px-2.5 py-1">
                    <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono">
                      {group.category}
                    </span>
                  </div>
                ) : null}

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
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all group cursor-pointer ${
                          isActive
                            ? 'bg-indigo-600 dark:bg-indigo-600 text-white font-bold shadow-xs shadow-indigo-600/25'
                            : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] border border-transparent'
                        }`}
                      >
                        <Icon className={`w-4.5 h-4.5 transition-transform duration-200 shrink-0 ${
                          isActive ? 'text-white' : 'text-indigo-600 dark:text-indigo-400 group-hover:scale-110'
                        }`} />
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
        <div className="p-2 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.02] relative shrink-0" ref={userMenuRef}>
          {/* Popover Menu (Upward) */}
          {showUserMenu && (
            <div className="absolute bottom-full left-2 right-2 mb-2 rounded-2xl bg-white dark:bg-[#131822] border border-slate-200/90 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-2 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
              {/* Profile Card Header */}
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] flex items-center gap-2.5 mb-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 via-[#2E7D5B] to-teal-800 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                  {user?.name ? user.name.slice(0, 2).toUpperCase() : 'PS'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {user?.name || 'Prasad Sangale'}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {user?.email || 'prasad@sankalp.internal'}
                  </div>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.2 mt-0.5 rounded text-[8.5px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <span className="w-1 h-1 rounded-full bg-emerald-500" />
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
                    className="w-full text-left px-2.5 py-1.5 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-500 group-hover:scale-110 transition-transform" />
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
                    className="w-full text-left px-2.5 py-1.5 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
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
                    className="w-full text-left px-2.5 py-1.5 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-[#39845A] dark:text-[#72C68B] group-hover:scale-110 transition-transform" />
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
                  className="w-full text-left px-2.5 py-1.5 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                >
                  <SettingsIcon className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                  <span>System Settings</span>
                </button>

                <div className="h-px bg-slate-200/80 dark:bg-white/[0.08] my-1" />

                <button
                  type="button"
                  onClick={() => {
                    if (onSignOut) onSignOut();
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-500" />
                  <span>Lock / Sign Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Trigger Profile Card (Executive Founder Pill) */}
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-all group cursor-pointer border ${
              showUserMenu 
                ? 'bg-slate-200/80 dark:bg-white/[0.1] border-slate-300 dark:border-white/20 shadow-xs' 
                : 'bg-slate-100/70 dark:bg-white/[0.04] hover:bg-slate-200/60 dark:hover:bg-white/[0.08] border-slate-200/60 dark:border-white/[0.08]'
            }`}
          >
            <div className="relative shrink-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-600 via-[#2E7D5B] to-teal-800 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : 'PS'}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#181F19]" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[12px] font-bold text-slate-900 dark:text-white block leading-tight truncate">
                {user?.name || 'Prasad Sangale'}
              </span>
              <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 block leading-none truncate mt-1 font-semibold flex items-center gap-1">
                Founder • Life OS
              </span>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </aside>
    </>
  );
};
