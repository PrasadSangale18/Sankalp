import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Sun, 
  Moon, 
  Bell,
  Search,
  Plus,
  X,
  Flame,
  Sparkles,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { useStore } from '../store';
import { SidebarToggleButton } from './SidebarToggleButton';
import { Button } from './ui/button';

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
  isCopilotOpen?: boolean;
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
  onOpenCopilot,
  isCopilotOpen = false,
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
  user: _user,
  children
}) => {
  const items = useStore(state => state.items);
  const updateItem = useStore(state => state.updateItem);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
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

  const criticalTasks = useMemo(() => {
    return items.filter(i => 
      i.type === 'task' && 
      !i.deletedAt && 
      !i.isArchived && 
      i.status !== 'done' && 
      i.status !== 'dropped' && 
      (i.isPriority || i.priority === 'critical' || i.quadrant === 'do')
    );
  }, [items]);

  const dueTasks = useMemo(() => {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    return items.filter(i => 
      i.type === 'task' && 
      !i.deletedAt && 
      !i.isArchived && 
      i.status !== 'done' && 
      i.status !== 'dropped' && 
      i.deadline && 
      i.deadline <= endOfToday.getTime()
    );
  }, [items]);

  const pendingHabits = useMemo(() => {
    return items.filter(i => 
      i.type === 'habit' && 
      !i.deletedAt && 
      !i.isArchived && 
      i.status !== 'done'
    );
  }, [items]);

  const activeAlerts = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      category: 'critical' | 'deadline' | 'habit';
      subtitle: string;
      item: typeof items[0];
    }> = [];

    criticalTasks.forEach(t => {
      list.push({
        id: `crit-${t.id}`,
        title: t.title,
        category: 'critical',
        subtitle: t.quadrant === 'do' ? 'Do First (Q1 MIT)' : 'High Priority Blocker',
        item: t
      });
    });

    dueTasks.forEach(t => {
      if (!list.some(a => a.item.id === t.id)) {
        list.push({
          id: `due-${t.id}`,
          title: t.title,
          category: 'deadline',
          subtitle: 'Deadline Due Today',
          item: t
        });
      }
    });

    pendingHabits.forEach(h => {
      list.push({
        id: `hab-${h.id}`,
        title: h.title,
        category: 'habit',
        subtitle: 'Habit Routine Waiting for Check-in',
        item: h
      });
    });

    return list;
  }, [criticalTasks, dueTasks, pendingHabits]);

  const totalAlertsCount = activeAlerts.length;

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

        <h1 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight hidden sm:flex items-center gap-2 whitespace-nowrap">
          {pageTitle}
        </h1>
      </div>

      {/* Center: Big Capital SANKALP Brand Title (Hidden when viewport is constrained or Copilot panel is open to avoid collision with controls) */}
      <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center pointer-events-auto z-10 ${
        isCopilotOpen ? 'hidden 2xl:flex' : 'hidden lg:flex'
      }`}>
        <button
          type="button"
          onClick={onLogoClick}
          className="text-base sm:text-xl md:text-2xl font-black tracking-[0.18em] sm:tracking-[0.25em] text-slate-900 dark:text-white uppercase font-mono select-none hover:text-orange-500 dark:hover:text-orange-400 transition-colors drop-shadow-sm whitespace-nowrap cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
        >
          SANKALP
        </button>
      </div>

      {/* Right Controls: Search, Quick Capture, Theme Toggle, Bell (with subtle red dot) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-end z-20">
        {onSearchClick && (
          <button
            type="button"
            onClick={onSearchClick}
            className="p-2 rounded-xl text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#E1E8DF] dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
            title="Search (⌘ K)"
          >
            <Search className="w-5 h-5" strokeWidth={2} />
          </button>
        )}

        {/* Cirrus Quick Capture Pill Button (Nature-Inspired Forest Green via Shadcn Button) */}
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

        {/* Theme Toggle Button - Borderless (Same style as Sidebar Toggle Button) */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="p-2 rounded-xl text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#E1E8DF] dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer shrink-0"
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-slate-400 hover:text-amber-400 transition-colors" strokeWidth={2} />
          ) : (
            <Moon className="w-5 h-5 text-[#202820] hover:text-[#2E7D5B] transition-colors" strokeWidth={2} />
          )}
        </button>

        {/* Executive Notification Bell Popover Container */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(prev => !prev)}
            className="relative p-2 rounded-xl text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#E1E8DF] dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer select-none shrink-0"
            title={`Executive Alerts (${totalAlertsCount} active)`}
            aria-expanded={showNotifications}
          >
            <Bell className="w-5 h-5" strokeWidth={2} />
            {totalAlertsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 ring-2 ring-white dark:ring-[#101510]" />
              </span>
            )}
          </button>

          {/* In-App Notification Dropdown Popover */}
          {showNotifications && (
            <div 
              className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-[0_16px_48px_rgba(0,0,0,0.22)] dark:shadow-[0_16px_48px_rgba(0,0,0,0.45)] z-50 overflow-hidden flex flex-col"
              style={{ animation: 'fadeIn 0.15s ease-out' }}
            >
              {/* Header */}
              <div className="px-4 py-3 border-b border-[#E1E8DF] dark:border-[#303B30] flex items-center justify-between bg-[#F8FAF7] dark:bg-[#1C251D]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-[#2E7D5B]/10 dark:bg-[#72C68B]/10 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center">
                    <Bell size={13} strokeWidth={2.5} />
                  </div>
                  <span className="text-xs font-bold text-[#202820] dark:text-white uppercase tracking-wider">
                    Executive Alerts
                  </span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EAF2E8] dark:bg-[#243528] text-[#2E7D5B] dark:text-[#72C68B]">
                    {totalAlertsCount}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Notification Items List */}
              <div className="max-h-80 overflow-y-auto divide-y divide-[#E1E8DF]/60 dark:divide-[#303B30]/60">
                {activeAlerts.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
                      <CheckCircle2 size={20} />
                    </div>
                    <p className="text-xs font-bold text-[#202820] dark:text-white">Zero Cognitive Defects</p>
                    <p className="text-[11px] text-[#667166] dark:text-slate-400">All critical MITs and daily routines are completely up to date.</p>
                  </div>
                ) : (
                  activeAlerts.map(alert => {
                    const isCrit = alert.category === 'critical';
                    const isHabit = alert.category === 'habit';

                    return (
                      <div 
                        key={alert.id} 
                        className="p-3.5 hover:bg-[#F8FAF7] dark:hover:bg-[#202A21] transition-colors flex items-start gap-3 group"
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isCrit 
                            ? 'bg-rose-500/10 text-rose-500' 
                            : isHabit 
                            ? 'bg-emerald-500/10 text-emerald-500' 
                            : 'bg-indigo-500/10 text-indigo-500'
                        }`}>
                          {isCrit ? <Flame size={14} /> : isHabit ? <Sparkles size={14} /> : <Clock size={14} />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#202820] dark:text-white truncate">
                            {alert.title}
                          </p>
                          <p className="text-[10.5px] text-[#667166] dark:text-slate-400 mt-0.5 font-medium">
                            {alert.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={async () => {
                            await updateItem(alert.item.id, { status: 'done' });
                          }}
                          className="shrink-0 px-2 py-1 rounded-md text-[10px] font-bold bg-[#EAF2E8] hover:bg-[#2E7D5B] text-[#2E7D5B] hover:text-white dark:bg-[#243528] dark:hover:bg-[#39845A] dark:text-[#72C68B] dark:hover:text-white transition-colors cursor-pointer"
                          title="Mark Complete"
                        >
                          Complete
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="p-2.5 border-t border-[#E1E8DF] dark:border-[#303B30] bg-[#F8FAF7]/80 dark:bg-[#181F19] text-center">
                <span className="text-[10px] font-mono text-[#667166] dark:text-slate-400">
                  Sankalp Autonomous Attention • 100% Local
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Open Copilot Button (shown when Copilot is closed) */}
        {onOpenCopilot && !isCopilotOpen && (
          <button
            type="button"
            onClick={onOpenCopilot}
            className="p-2 rounded-xl text-[#202820] hover:text-[#2E7D5B] dark:text-slate-300 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-white/[0.08] border border-transparent hover:border-[#E1E8DF] dark:hover:border-white/[0.1] transition-all active:scale-95 flex items-center justify-center cursor-pointer select-none shrink-0"
            title="Open SANKALP Copilot"
          >
            <Sparkles className="w-5 h-5 text-[#2E7D5B] dark:text-[#72C68B]" strokeWidth={2} />
          </button>
        )}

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
