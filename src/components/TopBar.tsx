import React, { useState, useRef, useEffect } from 'react';
import { 
  Sun, 
  Moon, 
  Bell,
  Search,
  Plus,
  CheckCircle,
  X,
  Target,
  Zap,
  Flame,
  Sparkles,
  Clock
} from 'lucide-react';
import { SidebarToggleButton } from './SidebarToggleButton';

interface NotificationAlert {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: 'mit' | 'decision' | 'flow' | 'habit' | 'journal';
  unread: boolean;
}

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
  onDesktopMouseEnter: _onDesktopMouseEnter,
  onDesktopMouseLeave: _onDesktopMouseLeave,
  isDesktopOpen,
  isPinned,
  isMobile: _isMobile,
  onLogoClick,
  user: _user,
  children
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const notifRef = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState<NotificationAlert[]>([
    {
      id: '1',
      title: 'Eat-the-Frog MIT Pending',
      desc: 'Book eye exam (weak eyesight + red veins during pushups)',
      time: '12m ago',
      type: 'mit',
      unread: true
    },
    {
      id: '2',
      title: 'Q1 Decision Duel Scheduled',
      desc: '3 High-impact priorities awaiting Eisenhower duel comparison',
      time: '45m ago',
      type: 'decision',
      unread: true
    },
    {
      id: '3',
      title: 'Flow Cockpit Prime Window',
      desc: 'Optimal cognitive focus block active: Ready for deep execution',
      time: '2h ago',
      type: 'flow',
      unread: true
    },
    {
      id: '4',
      title: 'Habit Routine Primed',
      desc: 'Plan protein-rich meal every day (eggs, dal, paneer)',
      time: '3h ago',
      type: 'habit',
      unread: false
    },
    {
      id: '5',
      title: 'Evening Chronicle Ready',
      desc: 'Review completed wins and log lessons in Daily Journal',
      time: '5h ago',
      type: 'journal',
      unread: false
    }
  ]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showNotifications]);

  const unreadCount = notifications.filter(n => n.unread).length;
  const displayedNotifs = notifications.filter(n => notifFilter === 'all' || n.unread);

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
          <div className="hidden lg:flex">
            <SidebarToggleButton 
              onClick={onDesktopMenuToggle || onToggleSidebar} 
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

      {/* Center: Big Capital SANKALP Brand Title (Centered absolute like Prahari, hover color change, NO logo, NO pill) */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-auto z-10">
        <button
          type="button"
          onClick={onLogoClick}
          className="text-base sm:text-xl md:text-2xl font-black tracking-[0.18em] sm:tracking-[0.25em] text-slate-900 dark:text-white uppercase font-mono select-none hover:text-orange-500 dark:hover:text-orange-400 transition-colors drop-shadow-xs whitespace-nowrap cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
          title="SANKALP — Return to Primary Matrix"
        >
          SANKALP
        </button>
      </div>

      {/* Right Controls: Quick Capture, Search, Theme Toggle, Bell & Profile (Exact YouTube Style) */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0 justify-end z-20">
        {onSearchClick && (
          <div className="relative group">
            {/* Expanded Search pill on xl screens */}
            <button
              type="button"
              onClick={onSearchClick}
              className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100/70 hover:bg-slate-100 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border border-slate-200/60 dark:border-white/[0.08] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shadow-2xs hover:border-slate-300 dark:hover:border-white/[0.18] transition-all cursor-pointer mr-1"
            >
              <Search size={13} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors" />
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Search threads, tasks...</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-white dark:bg-white/[0.08] text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-white/[0.06]">
                ⌘ K
              </span>
            </button>
            {/* Circular Search icon button on md-lg screens */}
            <button
              type="button"
              onClick={onSearchClick}
              className="hidden md:flex xl:hidden w-10 h-10 rounded-full text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-all active:scale-95 items-center justify-center cursor-pointer shrink-0"
              aria-label="Search"
            >
              <Search size={18} />
            </button>
            {/* Tooltip */}
            <span className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-neutral-800/95 dark:bg-neutral-700/95 text-white text-[11px] font-medium rounded shadow-md pointer-events-none whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50">
              Search (⌘ K)
            </span>
          </div>
        )}

        {/* YouTube-style "+ Create" / Quick Capture Pill Button */}
        {onQuickCapture && (
          <div className="relative group hidden sm:block">
            <button
              type="button"
              onClick={onQuickCapture}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-slate-800 dark:text-neutral-100 border border-slate-200/60 dark:border-neutral-700/60 text-xs font-semibold shadow-2xs transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              aria-label="Capture Task"
            >
              <Plus size={14} strokeWidth={2.4} />
              <span>Capture</span>
            </button>
            <span className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-neutral-800/95 dark:bg-neutral-700/95 text-white text-[11px] font-medium rounded shadow-md pointer-events-none whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50">
              Create (Q)
            </span>
          </div>
        )}

        {/* Theme Toggle Button - Circular with YouTube Tooltip */}
        <div className="relative group">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-10 h-10 rounded-full text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-neutral-800 transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            aria-label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5 text-slate-400 hover:text-amber-400 transition-colors" strokeWidth={2} />
            ) : (
              <Moon className="w-5 h-5 text-slate-600 hover:text-indigo-600 transition-colors" strokeWidth={2} />
            )}
          </button>
          <span className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-neutral-800/95 dark:bg-neutral-700/95 text-white text-[11px] font-medium rounded shadow-md pointer-events-none whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50">
            {isDarkMode ? "Light theme" : "Dark theme"}
          </span>
        </div>

        {/* YouTube-style Notification Bell & Dropdown */}
        <div className="relative" ref={notifRef}>
          <div className="relative group">
            <button
              type="button"
              onClick={() => setShowNotifications(prev => !prev)}
              className={`relative w-10 h-10 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-neutral-800 active:bg-slate-200 dark:active:bg-neutral-700 transition-colors flex items-center justify-center cursor-pointer select-none shrink-0 ${
                showNotifications ? 'bg-slate-100 dark:bg-neutral-800' : ''
              }`}
              aria-label="Notifications"
              aria-expanded={showNotifications}
            >
              <Bell className="w-5 h-5 text-slate-700 dark:text-slate-200" strokeWidth={1.9} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#cc0000] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-[#101510] leading-none pointer-events-none">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* YouTube Floating Tooltip on Hover */}
            {!showNotifications && (
              <span className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-neutral-800/95 dark:bg-neutral-700/95 text-white text-[11px] font-medium rounded shadow-md pointer-events-none whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50">
                Notifications
              </span>
            )}
          </div>

          {/* YouTube-style Notifications Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#1E1E1E] text-slate-900 dark:text-neutral-100 border border-slate-200 dark:border-neutral-700/70 shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 backdrop-blur-xl">
              {/* Dropdown Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                    Notifications
                  </h3>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 text-[10px] font-bold">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setNotifications(prev => prev.map(n => ({ ...n, unread: false })))}
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setNotifications([])}
                      className="text-xs text-slate-400 hover:text-rose-500 transition-colors cursor-pointer ml-1"
                      title="Clear all notifications"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* YouTube Filter Tabs: All vs Unread */}
              <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-100 dark:border-neutral-800/60 bg-slate-50/50 dark:bg-neutral-900/40">
                <button
                  type="button"
                  onClick={() => setNotifFilter('all')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    notifFilter === 'all'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-neutral-900 shadow-2xs'
                      : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-200/60 dark:hover:bg-neutral-800'
                  }`}
                >
                  All ({notifications.length})
                </button>
                <button
                  type="button"
                  onClick={() => setNotifFilter('unread')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    notifFilter === 'unread'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-neutral-900 shadow-2xs'
                      : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-200/60 dark:hover:bg-neutral-800'
                  }`}
                >
                  Unread ({unreadCount})
                </button>
              </div>

              {/* Notification List Items */}
              <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100 dark:divide-neutral-800/60">
                {displayedNotifs.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                    <CheckCircle className="w-8 h-8 text-emerald-500/80 stroke-1" />
                    <p className="font-medium text-slate-600 dark:text-neutral-400">All caught up!</p>
                    <p className="text-[11px] text-slate-400">No notifications requiring attention.</p>
                  </div>
                ) : (
                  displayedNotifs.map(notif => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, unread: false } : n));
                      }}
                      className={`px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer group/item relative ${
                        notif.unread
                          ? 'bg-emerald-500/[0.04] dark:bg-emerald-500/[0.08] hover:bg-slate-100/80 dark:hover:bg-neutral-800'
                          : 'hover:bg-slate-50 dark:hover:bg-neutral-800/60'
                      }`}
                    >
                      {/* Priority Icon Badge */}
                      <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${
                        notif.type === 'mit' ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400' :
                        notif.type === 'decision' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400' :
                        notif.type === 'flow' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400' :
                        notif.type === 'habit' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400' :
                        'bg-blue-100 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400'
                      }`}>
                        {notif.type === 'mit' ? <Target className="w-4 h-4" /> :
                         notif.type === 'decision' ? <Zap className="w-4 h-4" /> :
                         notif.type === 'flow' ? <Flame className="w-4 h-4" /> :
                         notif.type === 'habit' ? <Sparkles className="w-4 h-4" /> :
                         <Clock className="w-4 h-4" />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <h4 className={`text-xs truncate ${notif.unread ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-neutral-300'}`}>
                            {notif.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                            {notif.time}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                          {notif.desc}
                        </p>
                      </div>

                      {/* Unread indicator dot & dismiss button */}
                      <div className="shrink-0 flex items-center gap-1 self-center">
                        {notif.unread && (
                          <span className="w-2 h-2 rounded-full bg-blue-500 group-hover/item:hidden" />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setNotifications(prev => prev.filter(n => n.id !== notif.id));
                          }}
                          className="opacity-0 group-hover/item:opacity-100 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-neutral-700 text-slate-400 hover:text-slate-600 dark:hover:text-neutral-200 transition-all cursor-pointer"
                          title="Dismiss"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Dropdown Footer */}
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-neutral-900 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
                <span>Executive Alert Center</span>
                <span className="text-[10px] text-slate-400 font-mono">SANKALP OS</span>
              </div>
            </div>
          )}
        </div>

        {/* YouTube-style Profile Avatar */}
        <div className="relative group ml-0.5 sm:ml-1">
          <button
            type="button"
            onClick={onLogoClick}
            className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-xs ring-2 ring-white/80 dark:ring-white/[0.1] shadow-2xs hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
            aria-label="User Account"
          >
            {_user?.name ? _user.name.charAt(0).toUpperCase() : 'P'}
          </button>
          <span className="absolute top-full mt-2.5 right-0 px-2.5 py-1 bg-neutral-800/95 dark:bg-neutral-700/95 text-white text-[11px] font-medium rounded shadow-md pointer-events-none whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50">
            {_user?.name || 'Prasad Sangale'}
          </span>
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
