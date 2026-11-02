import React, { useState, useRef, useEffect } from 'react';
import { 
  CheckSquare, 
  BookOpen, 
  Sparkles, 
  Compass,
  Flame,
  Clock,
  BarChart3,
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
      category: '',
      items: [
        { id: 'tasks', name: 'Dashboard', icon: CheckSquare, desc: 'Eisenhower 4-Quadrant Execution' },
        { id: 'organizer', name: 'Smart Organizer', icon: Cpu, desc: 'AI Bulk Intake & Categorization' },
        { id: 'mindmap', name: 'Mind Map', icon: Compass, desc: 'HyperOS Knowledge Graph' },
        { id: 'utils', name: 'Productivity Hub', icon: Wrench, desc: '18 Decision Frameworks' },
        { id: 'notes', name: 'Notes & Knowledge', icon: BookOpen, desc: 'Notion-grade Markdown Wiki' },
        { id: 'focus', name: 'Focus Timer', icon: Clock, desc: '40Hz Binaural Deep Work' },
        { id: 'analytics', name: 'Productivity Analytics', icon: BarChart3, desc: '7D Velocity & Pillar Telemetry' },
        { id: 'habits', name: 'Habits & Routines', icon: Flame, desc: 'Atomic Streaks & Rituals' }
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
        className={`fixed top-0 bottom-0 left-0 z-50 w-[214px] lg:w-[214px] bg-[#F2F6F0]/98 lg:bg-[#F2F6F0]/95 dark:bg-[#181F19]/95 lg:dark:bg-[#181F19]/90 backdrop-blur-xl border-r border-[#E1E8DF] dark:border-[#303B30] flex flex-col justify-between transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDesktopOpen ? 'lg:translate-x-0 shadow-2xl' : 'lg:-translate-x-full'}`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto custom-scrollbar">
          {/* Brand Header */}
          <div className="h-14 flex items-center justify-between px-3.5 border-b border-[#E1E8DF] dark:border-[#303B30] bg-transparent shrink-0">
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
                size={28} 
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
            </div>
          </div>

          {/* Navigation Groups - Clean, spacious single-line SaaS standard */}
          <nav className="px-2 py-2 space-y-2 flex-1">
            {navGroups.map((group, idx) => (
              <div key={group.category || idx} className="space-y-0.5">
                {group.category ? (
                  <div className="px-2.5 py-1">
                    <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#667166] dark:text-slate-500 font-mono">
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
                          if (isMobile && onClose) onClose();
                        }}
                        title={`${item.name} — ${item.desc || ''}`}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-[12px] transition-all group cursor-pointer ${
                          isActive
                            ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white font-bold shadow-xs shadow-[#2E7D5B]/25'
                            : 'text-slate-700 dark:text-slate-300 font-medium hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05] border border-transparent'
                        }`}
                      >
                        <Icon className={`w-4 h-4 transition-colors shrink-0 ${
                          isActive ? 'text-white' : 'text-[#2E7D5B] dark:text-[#72C68B] group-hover:scale-105'
                        }`} />
                        <div className="flex-1 text-left min-w-0">
                          <div className="truncate leading-tight font-semibold">{item.name}</div>
                          {item.desc && (
                            <div className={`text-[9px] truncate leading-none mt-0.5 font-medium ${
                              isActive ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
                            }`}>
                              {item.desc}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* User Profile Footer (Exact Prahari / Linear Standard) */}
        <div className="p-2 border-t border-slate-200/80 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.02] relative shrink-0" ref={userMenuRef}>
          {/* Popover Menu (Upward) */}
          {showUserMenu && (
            <div className="absolute bottom-full left-2 right-2 mb-2 rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200/80 dark:border-white/[0.1] shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
              {/* User Bio Header */}
              <div className="p-2 flex items-center gap-2 border-b border-slate-200/80 dark:border-white/[0.08]">
                <div className="w-8 h-8 rounded-lg bg-[#2E7D5B] text-white flex items-center justify-center font-bold text-xs shadow-inner shrink-0">
                  {user?.name ? user.name.slice(0, 2).toUpperCase() : 'PS'}
                </div>
                <div className="text-left overflow-hidden min-w-0">
                  <p className="text-[11.5px] font-bold text-slate-900 dark:text-white leading-tight mb-0.5 truncate">
                    {user?.name || 'Prasad Sangale'}
                  </p>
                  <p className="text-[9.5px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                    {user?.email || 'prasad@lifeos.internal'}
                  </p>
                  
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
                    className="w-full text-left px-2 py-1.5 text-[11.5px] font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#72C68B] group-hover:scale-110 transition-transform" />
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
                    className="w-full text-left px-2 py-1.5 text-[11.5px] font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#72C68B] group-hover:scale-110 transition-transform" />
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
                    className="w-full text-left px-2 py-1.5 text-[11.5px] font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5 text-[#39845A] dark:text-[#72C68B] group-hover:scale-110 transition-transform" />
                    <span>Utilities & Preferences</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onTabChange('architecture');
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-2 py-1.5 text-[11.5px] font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#72C68B] group-hover:scale-110 transition-transform" />
                  <span>System Architecture</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onTabChange('settings');
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-2 py-1.5 text-[11.5px] font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                >
                  <SettingsIcon className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#2E7D5B] dark:group-hover:text-[#72C68B] transition-colors" />
                  <span>System Settings</span>
                </button>

                <div className="h-px bg-slate-200/80 dark:bg-white/[0.08] my-1 mx-1" />

                <button
                  type="button"
                  onClick={() => {
                    if (onSignOut) onSignOut();
                    setShowUserMenu(false);
                    if (isMobile && onClose) onClose();
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-[11.5px] font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors flex items-center gap-2 group cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-500/70 group-hover:text-red-500 transition-colors" />
                  <span>Secure Sign Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Trigger Profile Pill */}
          <button
            type="button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`w-full flex items-center gap-2 p-1.5 rounded-xl text-left transition-all group cursor-pointer ${
              showUserMenu 
                ? 'bg-slate-200/70 dark:bg-white/[0.1] shadow-xs' 
                : 'hover:bg-slate-200/50 dark:hover:bg-white/[0.06]'
            }`}
          >
            <div className="w-7 h-7 rounded-lg bg-[#EAF2E8] dark:bg-[#202A21] text-[#2E7D5B] dark:text-[#72C68B] border border-[#DCE5D8] dark:border-[#303B30] flex items-center justify-center font-bold text-[11px] shrink-0 shadow-xs">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'PS'}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[11.5px] font-bold text-slate-800 dark:text-slate-200 block leading-tight truncate group-hover:text-slate-900 dark:group-hover:text-white">
                {user?.name || 'Prasad Sangale'}
              </span>
              {user?.role && (
                <span className="text-[9.5px] text-slate-500 dark:text-slate-400 block leading-none truncate mt-0.5 font-medium">
                  {user.role}
                </span>
              )}
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </aside>
    </>
  );
};
