import React, { useState, useRef, useEffect } from 'react';
import { 
  CheckSquare, 
  BookOpen, 
  Sparkles, 
  Compass,
  Flame,
  Calendar,
  Clock,
  FolderKanban,
  BarChart3,
  Zap,
  Cpu,
  X,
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
import { HUB_TOOL_COUNT } from './productivity/productivityMethodsData';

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
  notesCount = 0,
  completedCount = 0,
  totalCount = 0,
  isMobile = false,
  user,
  onSignOut,
  onOpenExport,
  onOpenPrompt,
  onOpenUtilities
}) => {
  const pendingCount = Math.max(totalCount - completedCount, 0);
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
      category: 'CONTROL ROOM',
      items: [
        { id: 'tasks', name: 'Dashboard', icon: CheckSquare, count: pendingCount > 0 ? pendingCount : undefined },
        { id: 'calendar', name: 'Calendar & Schedule', icon: Calendar },
        { id: 'focus', name: 'Focus Timer', icon: Clock },
        { id: 'utils', name: 'Productivity Hub', icon: Wrench, badge: String(HUB_TOOL_COUNT) }
      ]
    },
    {
      category: 'KNOWLEDGE & WORKSPACE',
      items: [
        { id: 'notes', name: 'Notes & Knowledge', icon: BookOpen, count: notesCount > 0 ? notesCount : undefined },
        { id: 'projects', name: 'Projects & Goals', icon: FolderKanban },
        { id: 'mindmap', name: 'Mind Map', icon: Compass }
      ]
    },
    {
      category: 'MOMENTUM & REFLECTION',
      items: [
        { id: 'habits', name: 'Habits & Routines', icon: Flame },
        { id: 'journal', name: 'Daily Journal', icon: Sparkles },
        { id: 'analytics', name: 'Productivity Analytics', icon: BarChart3 }
      ]
    },
    {
      category: 'INTELLIGENCE',
      items: [
        { id: 'assistant', name: 'Copilot', icon: Zap, badge: 'PRO' },
        { id: 'organizer', name: 'Smart Organizer', icon: Cpu },
        { id: 'architecture', name: 'System Architecture', icon: Layers, badge: 'SPEC' }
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
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 lg:w-[272px] bg-[#F2F6F0]/98 lg:bg-[#F2F6F0]/95 dark:bg-[#181F19]/95 lg:dark:bg-[#181F19]/90 backdrop-blur-xl border-r border-[#E1E8DF] dark:border-[#303B30] flex flex-col justify-between transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDesktopOpen ? 'lg:translate-x-0 shadow-2xl' : 'lg:-translate-x-full'}`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto custom-scrollbar">
          {/* Brand Header */}
          <div className="h-16 flex items-center justify-between px-5 border-b border-[#E1E8DF] dark:border-[#303B30] bg-transparent shrink-0">
            <button 
              type="button"
              onClick={() => {
                onTabChange('tasks');
                if (onClose) onClose();
              }}
              className="flex items-center group text-left cursor-pointer transition-transform"
              title="SANKALP — Return to Primary Matrix"
            >
              <SankalpLogo 
                variant="full" 
                size={34} 
                className="group-hover:scale-[1.02] transition-transform" 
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
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="lg:hidden p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Close Mobile Navigation"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Categorized Navigation Groups - Clean, spacious single-line SaaS standard */}
          <nav className="px-3 py-3 space-y-4 flex-1">
            {navGroups.map((group) => (
              <div key={group.category} className="space-y-1">
                <div className="px-3 py-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#667166] dark:text-slate-500 font-mono">
                    {group.category}
                  </span>
                </div>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onTabChange(item.id);
                          if (isMobile && onClose) onClose();
                        }}
                        className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-full text-xs font-semibold transition-all group cursor-pointer ${
                          isActive
                            ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white font-bold shadow-sm shadow-[#2E7D5B]/25'
                            : 'text-[#3B483B] dark:text-slate-400 hover:text-[#202820] dark:hover:text-slate-200 hover:bg-[#EAF2E8] dark:hover:bg-white/[0.05] border border-transparent'
                        }`}
                      >
                        <Icon className={`w-4 h-4 transition-colors shrink-0 ${
                          isActive ? 'text-white' : 'text-[#2E7D5B]/70 dark:text-slate-400 group-hover:text-[#2E7D5B] dark:group-hover:text-slate-300'
                        }`} />
                        <span className="flex-1 text-left truncate">{item.name}</span>
                        {item.count !== undefined && (
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.2 rounded-full tabular-nums shrink-0 ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[#EAF2E8] dark:bg-white/[0.06] text-[#2E7D5B] dark:text-slate-400 border border-[#DCE5D8] dark:border-transparent'
                          }`}>
                            {item.count}
                          </span>
                        )}
                        {item.badge && (
                          <span className={`text-[9px] font-mono font-bold tracking-tight px-1.5 py-0.2 rounded-full shrink-0 shadow-2xs ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[#2E7D5B]/12 dark:bg-white/[0.06] text-[#2E7D5B] dark:text-slate-400 border border-[#2E7D5B]/25 dark:border-white/[0.08]'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* User Profile Footer (Exact Prahari / Linear Standard) */}
        <div className="p-3 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.02] relative shrink-0" ref={userMenuRef}>
          {/* Popover Menu (Upward) */}
          {showUserMenu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-white/[0.1] shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-2 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
              {/* User Bio Header */}
              <div className="p-2.5 flex items-center gap-2.5 border-b border-slate-200/80 dark:border-white/[0.08]">
                <div className="w-9 h-9 rounded-xl bg-[#2E7D5B] text-white flex items-center justify-center font-bold text-xs shadow-inner shrink-0">
                  {user?.name ? user.name.slice(0, 2).toUpperCase() : 'PS'}
                </div>
                <div className="text-left overflow-hidden min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight mb-0.5 truncate">
                    {user?.name || 'Prasad Sangale'}
                  </p>
                  <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                    {user?.email || 'prasad@lifeos.internal'}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20 uppercase tracking-wider">
                    ID: LIFEOS-EXECUTIVE
                  </span>
                </div>
              </div>

              {/* Menu Actions */}
              <div className="p-1 space-y-0.5">
                {onOpenExport && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenExport();
                      setShowUserMenu(false);
                      if (isMobile && onClose) onClose();
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2.5 group cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#2E7D5B] dark:text-[#72C68B] group-hover:scale-110 transition-transform" />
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
                    className="w-full text-left px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2.5 group cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#2E7D5B] dark:text-[#72C68B] group-hover:scale-110 transition-transform" />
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
                    className="w-full text-left px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2.5 group cursor-pointer"
                  >
                    <Sliders className="w-4 h-4 text-[#39845A] dark:text-[#72C68B] group-hover:scale-110 transition-transform" />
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
                  className="w-full text-left px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2.5 group cursor-pointer"
                >
                  <SettingsIcon className="w-4 h-4 text-slate-400 group-hover:text-[#2E7D5B] dark:group-hover:text-[#72C68B] transition-colors" />
                  <span>System Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onTabChange('analytics');
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2.5 group cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4 text-slate-400 group-hover:text-[#2E7D5B] dark:group-hover:text-[#72C68B] transition-colors" />
                  <span>Productivity Analytics</span>
                </button>

                <div className="h-px bg-slate-200/80 dark:bg-white/[0.08] my-1 mx-1" />

                <button
                  type="button"
                  onClick={() => {
                    if (onSignOut) onSignOut();
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors flex items-center gap-2.5 group cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-red-500/70 group-hover:text-red-500 transition-colors" />
                  <span>Secure Sign Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Trigger Profile Pill */}
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-all group cursor-pointer ${
              showUserMenu 
                ? 'bg-slate-200/70 dark:bg-white/[0.1] shadow-xs' 
                : 'hover:bg-slate-200/50 dark:hover:bg-white/[0.06]'
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-[#EAF2E8] dark:bg-[#202A21] text-[#2E7D5B] dark:text-[#72C68B] border border-[#DCE5D8] dark:border-[#303B30] flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'PS'}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block leading-tight truncate group-hover:text-slate-900 dark:group-hover:text-white">
                {user?.name || 'Prasad Sangale'}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-none truncate mt-0.5 font-medium">
                {user?.role || 'Executive & Knowledge Lead'}
              </span>
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </aside>
    </>
  );
};
