import React from 'react';
import { motion } from 'framer-motion';
import { 
  Crown, 
  Play, 
  Check, 
  Plus, 
  Zap, 
  Calendar, 
  Flame, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  BookOpen, 
  Clock, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import type { Item } from '../../types';
import { useToast } from '../common/toastContext';

interface MobileDashboardOverviewProps {
  user: any;
  topThreePriorities: Item[];
  dailyProgress: {
    completedToday: number;
    activeTasks: number;
    totalTodayPool: number;
    rate: number;
    streak: number;
    xpToday: number;
  };
  todayHabits: (Item & { isCompletedToday: boolean })[];
  upcomingCommitments: Item[];
  lifeProgression: {
    lifeLevel: number;
    levelTitle: string;
    totalXP: number;
    xpProgress: number;
  };
  onOpenFlowCockpit: (task?: Item) => void;
  onAddTaskClick: (quadrant?: any) => void;
  onEditTask: (task: Item) => void;
  onToggleTaskStatus: (taskId: string) => Promise<void>;
  onToggleHabit: (habitId: string) => Promise<void>;
  onNavigateSection?: (section: string) => void;
}

export const MobileDashboardOverview: React.FC<MobileDashboardOverviewProps> = ({
  user,
  topThreePriorities,
  dailyProgress,
  todayHabits,
  upcomingCommitments,
  lifeProgression,
  onOpenFlowCockpit,
  onAddTaskClick,
  onEditTask,
  onToggleTaskStatus,
  onToggleHabit,
  onNavigateSection,
}) => {
  const { addToast } = useToast();

  const formattedDate = React.useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
  }, []);

  const greeting = React.useMemo(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  }, []);

  const handleCompletePriority = async (task: Item, e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([15, 30, 15]);
    }
    await onToggleTaskStatus(task.id);
    addToast(
      'Target Accomplished! +100 XP', 
      `Completed priority: "${task.title}". Great momentum!`, 
      'success'
    );
  };

  return (
    <div className="flex flex-col gap-3.5 w-full max-w-full pb-1 select-none">
      
      {/* 1. Mobile Hero: Date, Greeting & Real-Time XP Badge */}
      <div className="flex flex-col gap-1.5 pt-0.5">
        <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)] font-mono">
          <div className="flex items-center gap-1.5 font-medium">
            <Calendar size={12} className="text-[var(--accent-primary)]" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-1 text-[var(--accent-ink)] font-bold">
            <Flame size={12} className="text-amber-500 fill-current" />
            <span>{dailyProgress.streak}d Streak</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {greeting}, {user?.name ? user.name.split(' ')[0] : 'Prasad'}
          </h1>

          <div 
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold border transition-colors shrink-0"
            style={{
              background: 'var(--bg-surface-elevated)',
              borderColor: 'var(--border-default)',
              color: 'var(--accent-ink)'
            }}
          >
            <Zap size={11} className="fill-current text-amber-500 animate-pulse shrink-0" />
            <span>Lv.{lifeProgression.lifeLevel}</span>
            <span className="text-[var(--text-tertiary)]">·</span>
            <span className="text-[11px] text-[var(--text-secondary)] font-medium">
              {lifeProgression.totalXP.toLocaleString()} XP
            </span>
          </div>
        </div>
      </div>

      {/* 2. Daily Momentum & Progress Bar Meter */}
      <div 
        className="p-3.5 rounded-2xl border bg-[var(--bg-surface)] shadow-xs flex flex-col gap-2.5"
        style={{ borderColor: 'var(--border-default)' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[var(--accent-bg)] text-[var(--accent-ink)] flex items-center justify-center font-bold">
              <TrendingUp size={13} />
            </div>
            <span className="text-xs font-bold text-[var(--text-primary)]">
              Daily Mission Progress
            </span>
          </div>
          <span className="text-xs font-mono font-bold text-[var(--accent-primary)]">
            {dailyProgress.completedToday} / {dailyProgress.totalTodayPool} ({dailyProgress.rate}%)
          </span>
        </div>

        {/* Smooth Animated Progress Bar */}
        <div className="w-full h-2 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
          <motion.div 
            className="h-full rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-emerald-500"
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(4, dailyProgress.rate)}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pt-0.5">
          <span>{dailyProgress.activeTasks} active tasks remaining</span>
          <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
            +{dailyProgress.xpToday} XP earned today
          </span>
        </div>
      </div>

      {/* 3. The King's Top 3 Priorities (#1, #2, #3 Targets) */}
      <div className="flex flex-col gap-2 pt-0.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <Crown size={14} className="text-amber-500 fill-current" />
            <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono">
              Top 3 Priorities
            </span>
          </div>
          <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
            High Leverage
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {topThreePriorities.length === 0 ? (
            <div 
              onClick={() => onAddTaskClick('do')}
              className="p-4 rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-all active:scale-98"
            >
              <div className="w-8 h-8 rounded-full bg-[var(--accent-bg)] text-[var(--accent-ink)] flex items-center justify-center">
                <Plus size={16} strokeWidth={2.5} />
              </div>
              <span className="text-xs font-bold text-[var(--text-primary)]">
                Set Today's #1 King's Priority
              </span>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Choose the single most important task to move your life forward.
              </p>
            </div>
          ) : (
            topThreePriorities.map((task, index) => {
              const isKing = index === 0;
              const rankLabel = isKing ? '#1 King Priority' : index === 1 ? '#2 Leverage' : '#3 Target';
              const rankColor = isKing 
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' 
                : index === 1 
                  ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';

              return (
                <motion.div
                  key={task.id}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onEditTask(task)}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-3 bg-[var(--bg-surface)] transition-all cursor-pointer shadow-xs ${
                    isKing 
                      ? 'border-amber-500/40 ring-1 ring-amber-500/20' 
                      : 'border-[var(--border-default)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    {/* Instant Checkmark Button */}
                    <button
                      type="button"
                      onClick={(e) => handleCompletePriority(task, e)}
                      className="w-8 h-8 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-emerald-500/20 border border-[var(--border-default)] hover:border-emerald-500/40 text-[var(--text-secondary)] hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90"
                      title="Mark task done (+100 XP)"
                    >
                      <Check size={14} strokeWidth={2.5} />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full border ${rankColor}`}>
                          {rankLabel}
                        </span>
                        <span className="text-[10px] text-[var(--text-tertiary)] capitalize">
                          {task.pillar || 'General'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate mt-0.5 leading-snug">
                        {task.title}
                      </p>
                    </div>
                  </div>

                  {/* Quick Action Button for #1 Target */}
                  {isKing ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenFlowCockpit(task);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] text-xs font-bold flex items-center gap-1 shrink-0 shadow-2xs hover:opacity-95 active:scale-95 transition-all cursor-pointer"
                    >
                      <Play size={11} className="fill-current" />
                      <span>Focus</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenFlowCockpit(task);
                      }}
                      className="w-7 h-7 rounded-lg bg-[var(--bg-surface-elevated)] hover:bg-[var(--accent-bg)] text-[var(--text-secondary)] hover:text-[var(--accent-ink)] flex items-center justify-center shrink-0 border border-[var(--border-default)] transition-all cursor-pointer active:scale-95"
                      title="Launch timer"
                    >
                      <Play size={11} className="fill-current" />
                    </button>
                  )}
                </motion.div>
              );
            })
          )}

          {/* Add 2nd or 3rd Priority slot if less than 3 */}
          {topThreePriorities.length > 0 && topThreePriorities.length < 3 && (
            <button
              type="button"
              onClick={() => onAddTaskClick('do')}
              className="py-2 px-3 rounded-xl border border-dashed border-[var(--border-default)] hover:border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98"
            >
              <Plus size={13} />
              <span>Set Priority Target #{topThreePriorities.length + 1}</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. One-Touch Focus & Reset Action Bar */}
      <div className="grid grid-cols-4 gap-2 pt-1">
        <button
          type="button"
          onClick={() => onAddTaskClick('do')}
          className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-[var(--accent-primary)]/40 flex flex-col items-center gap-1 text-center cursor-pointer active:scale-95 transition-all min-h-[50px] justify-center"
        >
          <Plus size={15} className="text-[var(--accent-primary)]" strokeWidth={2.5} />
          <span className="text-[10px] font-bold text-[var(--text-primary)] leading-tight">Quick Task</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenFlowCockpit(topThreePriorities[0] || undefined)}
          className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-amber-500/40 flex flex-col items-center gap-1 text-center cursor-pointer active:scale-95 transition-all min-h-[50px] justify-center"
        >
          <Flame size={15} className="text-amber-500" />
          <span className="text-[10px] font-bold text-[var(--text-primary)] leading-tight">25m Focus</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (onNavigateSection) onNavigateSection('notes');
          }}
          className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-sky-500/40 flex flex-col items-center gap-1 text-center cursor-pointer active:scale-95 transition-all min-h-[50px] justify-center"
        >
          <BookOpen size={15} className="text-sky-500" />
          <span className="text-[10px] font-bold text-[var(--text-primary)] leading-tight">Quick Note</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (onNavigateSection) onNavigateSection('habits');
          }}
          className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-purple-500/40 flex flex-col items-center gap-1 text-center cursor-pointer active:scale-95 transition-all min-h-[50px] justify-center"
        >
          <Sparkles size={15} className="text-purple-500" />
          <span className="text-[10px] font-bold text-[var(--text-primary)] leading-tight">Habits</span>
        </button>
      </div>

      {/* 5. Today's Habits Quick Check-in (Atomic Routines) */}
      {todayHabits.length > 0 && (
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono">
              Today's Habit Loop
            </span>
            <button
              type="button"
              onClick={() => {
                if (onNavigateSection) onNavigateSection('habits');
              }}
              className="text-[10px] text-[var(--accent-primary)] font-semibold flex items-center gap-0.5 hover:underline cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight size={10} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {todayHabits.map((habit) => (
              <button
                key={habit.id}
                type="button"
                onClick={() => onToggleHabit(habit.id)}
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-left transition-all cursor-pointer active:scale-96 ${
                  habit.isCompletedToday
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-hover)]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className={`text-[11px] font-bold truncate leading-tight ${
                    habit.isCompletedToday ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--text-primary)]'
                  }`}>
                    {habit.title}
                  </p>
                  <span className="text-[9px] font-mono text-[var(--text-tertiary)] block mt-0.5">
                    {habit.habitStreak ? `${habit.habitStreak}d streak` : 'Daily'}
                  </span>
                </div>

                <div className="shrink-0">
                  {habit.isCompletedToday ? (
                    <CheckCircle2 size={16} className="text-emerald-500 fill-current" />
                  ) : (
                    <Circle size={16} className="text-[var(--text-tertiary)]" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 6. Upcoming Commitments & Deadlines */}
      {upcomingCommitments.length > 0 && (
        <div className="flex flex-col gap-1.5 pt-1">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider font-mono">
              Upcoming Commitments
            </span>
            <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
              Scheduled
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            {upcomingCommitments.map((item) => (
              <div
                key={item.id}
                onClick={() => onEditTask(item)}
                className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between gap-2 cursor-pointer hover:border-[var(--border-hover)] active:scale-98 transition-all"
              >
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-medium text-[var(--text-primary)] truncate block">
                    {item.title}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-mono text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full shrink-0">
                  <Clock size={10} />
                  <span>{item.deadline ? new Date(item.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : item.scheduledStart || 'Upcoming'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
