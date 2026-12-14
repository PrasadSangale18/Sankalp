import React, { useState, useMemo } from 'react';
import { 
  Target, 
  Flame, 
  Circle, 
  Play, 
  Plus, 
  Sparkles, 
  Clock, 
  Calendar, 
  ChevronRight, 
  Zap, 
  Award, 
  Grid3X3, 
  Activity, 
  BookOpen,
  Check
} from 'lucide-react';
import type { Item, PillarId } from '../../types';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';
import { soundEngine } from '../../utils/soundEngine';
import { hapticSuccess, hapticTap } from '../../utils/haptics';

export interface MobileExecutiveDashboardProps {
  user: any;
  items: Item[];
  activePillar: PillarId | 'all';
  onSelectPillar?: (pillar: PillarId | 'all') => void;
  onAddTaskClick: (quadrantId?: string) => void;
  onEditTask: (task: Item) => void;
  onOpenFlowCockpit: (task: Item) => void;
  onNavigateSection?: (section: string) => void;
  onViewChange?: (view: any) => void;
  onNavigateToUtils?: (utilId?: any) => void;
  theMainThing: Item | null;
  lifeProgression: {
    lifeLevel: number;
    levelTitle: string;
    totalXP: number;
    xpProgress: number;
    maxHabitStreak: number;
    totalCompleted: number;
  };
  stats: {
    totalActive: number;
    q1DoTasks: number;
    doneThisWeek: number;
    completionRate: number;
    completionRateStr: string;
    velocityRate: number;
  };
  renderMatrixContent: () => React.ReactNode;
  renderTelemetryContent?: () => React.ReactNode;
  initialTab?: 'focus' | 'matrix' | 'telemetry';
}

export const MobileExecutiveDashboard: React.FC<MobileExecutiveDashboardProps> = ({
  user,
  items,
  activePillar: _activePillar,
  onSelectPillar: _onSelectPillar,
  onAddTaskClick,
  onEditTask,
  onOpenFlowCockpit,
  onNavigateSection,
  onViewChange,
  onNavigateToUtils: _onNavigateToUtils,
  theMainThing,
  lifeProgression,
  stats,
  renderMatrixContent,
  renderTelemetryContent,
  initialTab = 'focus',
}) => {
  const [mobileTab, setMobileTab] = useState<'focus' | 'matrix' | 'telemetry'>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState<'focus' | 'matrix' | 'telemetry'>(initialTab);
  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    setMobileTab(initialTab);
  }
  const toggleTaskStatus = useStore(s => s.toggleTaskStatus);
  const updateItem = useStore(s => s.updateItem);
  const addItem = useStore(s => s.addItem);
  const { addToast } = useToast();
  const [mobileParkingText, setMobileParkingText] = useState('');
  const [mobileParkSuccess, setMobileParkSuccess] = useState<string | null>(null);

  const handleMobileParkDistraction = (e: React.FormEvent) => {
    e.preventDefault();
    const text = mobileParkingText.trim();
    if (!text) return;
    addItem({
      title: text,
      type: 'task',
      quadrant: 'delete',
      status: 'todo',
      pillar: 'mental',
      tags: ['distraction-parking'],
    });
    setMobileParkingText('');
    soundEngine.playClick('subtle');
    hapticTap();
    setMobileParkSuccess(`Parked: "${text.length > 25 ? text.slice(0, 25) + '...' : text}"`);
    setTimeout(() => setMobileParkSuccess(null), 3000);
  };

  // 1. Dynamic Greeting & Formatted Date
  const { greeting, formattedDate } = useMemo(() => {
    const now = new Date();
    const hour = now.getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const dateStr = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
    return { greeting: greet, formattedDate: dateStr };
  }, []);

  const userName = user?.name ? user.name.split(' ')[0] : 'Sovereign';

  // 2. Daily Progress Calculation (Progress Ring)
  const dailyProgress = useMemo(() => {
    const todayStart = new Date().setHours(0, 0, 0, 0);

    const completedToday = items.filter(i => 
      (i.type === 'task' || !i.type) && 
      !i.deletedAt && 
      i.status === 'done' && 
      (i.completedAt ? i.completedAt >= todayStart : (i.updatedAt || 0) >= todayStart)
    ).length;

    const activeToday = items.filter(i => 
      (i.type === 'task' || !i.type) && 
      !i.deletedAt && 
      !i.isArchived && 
      i.status !== 'done' && 
      i.status !== 'dropped'
    ).length;

    const total = completedToday + activeToday;
    const percentage = total > 0 ? Math.min(100, Math.round((completedToday / total) * 100)) : 0;

    return {
      completedToday,
      activeToday,
      total,
      percentage
    };
  }, [items]);

  // 3. Top 3 Priorities (Warren Buffett / Ivy Lee rule of 3)
  const topPriorities = useMemo(() => {
    const activeTasks = items.filter(
      t => (t.type === 'task' || !t.type) && 
           !t.deletedAt && 
           !t.isArchived && 
           t.status !== 'done' && 
           t.status !== 'dropped'
    );

    const sorted = [...activeTasks].sort((a, b) => {
      const qRank = (q?: string) => (q === 'do' ? 0 : q === 'decide' ? 1 : q === 'delegate' ? 2 : 3);
      const pRank = (p?: string) => (p === 'critical' ? 0 : p === 'high' ? 1 : p === 'normal' ? 2 : 3);
      const qDiff = qRank(a.quadrant) - qRank(b.quadrant);
      if (qDiff !== 0) return qDiff;
      const pDiff = pRank(a.priority) - pRank(b.priority);
      if (pDiff !== 0) return pDiff;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    return sorted.slice(0, 3);
  }, [items]);

  // 4. What to focus on next (Heuristic guidance)
  const nextRecommendation = useMemo(() => {
    if (topPriorities.length > 0) {
      const first = topPriorities[0];
      return {
        badge: first.quadrant === 'do' ? 'Immediate Priority' : 'Strategic Focus',
        title: first.title,
        task: first,
        advice: first.quadrant === 'do' 
          ? 'Tackle this urgent mission now to eliminate cognitive drag.' 
          : 'High strategic leverage. Work for 25 uninterrupted minutes.'
      };
    }
    if (stats.doneThisWeek > 0) {
      return {
        badge: 'All Caught Up',
        title: 'Daily Objectives Conquered',
        task: null,
        advice: 'Take a restorative mindful break or plan tomorrow’s high-leverage missions.'
      };
    }
    return {
      badge: 'Fresh Canvas',
      title: 'Plan Your Top Missions',
      task: null,
      advice: 'Capture your top 3 daily priorities using the Eisenhower framework.'
    };
  }, [topPriorities, stats.doneThisWeek]);

  // 5. Approaching Commitments (Due Soon / Overdue within 48h)
  const approachingCommitments = useMemo(() => {
    const dayMs = 24 * 60 * 60 * 1000;
    const endOfTomorrow = new Date().setHours(23, 59, 59, 999) + dayMs;

    return items.filter(t => {
      if (t.deletedAt || t.isArchived || t.status === 'done' || t.status === 'dropped') return false;
      if (!t.deadline) return false;
      return t.deadline <= endOfTomorrow;
    }).sort((a, b) => {
      return (a.deadline || 0) - (b.deadline || 0);
    }).slice(0, 4);
  }, [items]);

  // Today's Active Habits
  const todayHabits = useMemo(() => {
    const todayKey = new Date().toISOString().split('T')[0];
    return items
      .filter(i => i.type === 'habit' && !i.deletedAt && !i.isArchived)
      .slice(0, 4)
      .map(h => ({
        ...h,
        isCompletedToday: !!h.habitHistory?.[todayKey]
      }));
  }, [items]);

  const handleToggleHabit = async (habit: Item) => {
    const todayKey = new Date().toISOString().split('T')[0];
    const prevHistory = habit.habitHistory || {};
    const isDone = !!prevHistory[todayKey];
    const newHistory = { ...prevHistory, [todayKey]: !isDone };
    const prevStreak = habit.habitStreak || 0;
    const newStreak = !isDone ? prevStreak + 1 : Math.max(0, prevStreak - 1);

    await updateItem(habit.id, {
      habitHistory: newHistory,
      habitStreak: newStreak,
      updatedAt: Date.now()
    });

    if (!isDone) {
      soundEngine.playTaskDone();
      hapticSuccess();
      addToast('Habit Checked! +20 XP', `Completed: "${habit.title}". Streak: ${newStreak}d!`, 'success');
    }
  };

  // Task checkoff handler with audio and haptic feedback
  const handleToggleTask = async (task: Item) => {
    soundEngine.playTaskDone();
    hapticSuccess();
    await toggleTaskStatus(task.id);
    addToast('Mission Accomplished! +100 XP', `Completed: "${task.title}". Velocity climbing!`, 'success');
  };

  // SVGs for the circular progress ring
  const circleSize = 78;
  const strokeWidth = 6.5;
  const radius = (circleSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (dailyProgress.percentage / 100) * circumference;

  return (
    <div className="w-full max-w-full min-w-0 flex flex-col gap-4 pb-6 overflow-x-hidden">
      {/* 📱 1. Mobile Top Context Header */}
      <div className="flex flex-col gap-1.5 pt-1">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[var(--text-tertiary)] flex items-center gap-1.5">
            <Calendar size={13} className="text-[var(--accent-ink)]" />
            <span>{formattedDate}</span>
          </span>
          <div
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold tabular-nums"
            style={{
              background: 'var(--bg-surface-elevated)',
              color: 'var(--accent-ink)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <Award size={12} className="shrink-0" />
            <span>Lvl {lifeProgression.lifeLevel} · {lifeProgression.totalXP.toLocaleString()} XP</span>
          </div>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)] truncate">
          {greeting}, {userName}
        </h1>
      </div>

      {/* 📱 Mobile Segmented Nav Bar (Focus | Matrix | Telemetry) */}
      <div
        className="flex items-center p-1 rounded-2xl border"
        style={{
          background: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <button
          type="button"
          onClick={() => {
            hapticTap();
            setMobileTab('focus');
            onViewChange?.('dashboard');
          }}
          className="flex-1 py-1.5 px-1 rounded-xl text-[11px] min-[360px]:text-xs font-bold flex items-center justify-center gap-1 min-[360px]:gap-1.5 transition-all cursor-pointer select-none whitespace-nowrap"
          style={{
            background: mobileTab === 'focus' ? 'var(--accent-primary)' : 'transparent',
            color: mobileTab === 'focus' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <Target size={13} />
          <span>Today Focus</span>
        </button>
        <button
          type="button"
          onClick={() => {
            hapticTap();
            setMobileTab('matrix');
            onViewChange?.('matrix');
          }}
          className="flex-1 py-1.5 px-1 rounded-xl text-[11px] min-[360px]:text-xs font-bold flex items-center justify-center gap-1 min-[360px]:gap-1.5 transition-all cursor-pointer select-none whitespace-nowrap"
          style={{
            background: mobileTab === 'matrix' ? 'var(--accent-primary)' : 'transparent',
            color: mobileTab === 'matrix' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <Grid3X3 size={13} />
          <span>Matrix (4Q)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            hapticTap();
            setMobileTab('telemetry');
          }}
          className="flex-1 py-1.5 px-1 rounded-xl text-[11px] min-[360px]:text-xs font-bold flex items-center justify-center gap-1 min-[360px]:gap-1.5 transition-all cursor-pointer select-none whitespace-nowrap"
          style={{
            background: mobileTab === 'telemetry' ? 'var(--accent-primary)' : 'transparent',
            color: mobileTab === 'telemetry' ? 'var(--accent-text)' : 'var(--text-secondary)',
          }}
        >
          <Activity size={13} />
          <span>Telemetry</span>
        </button>
      </div>

      {/* 📱 TAB: FOCUS (The 5-Question Executive Experience) */}
      {mobileTab === 'focus' && (
        <div className="flex flex-col gap-3">
          {/* 🎯 QUESTION 3: How Much Progress Have I Made Today? (Circular Progress Ring) */}
          <div
            className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 shadow-[var(--shadow-sm)]"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
            }}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              {/* Animated Progress Ring */}
              <div className="relative shrink-0 flex items-center justify-center" style={{ width: circleSize, height: circleSize }}>
                <svg width={circleSize} height={circleSize} className="transform -rotate-90">
                  <circle
                    cx={circleSize / 2}
                    cy={circleSize / 2}
                    r={radius}
                    stroke="var(--bg-surface-elevated)"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                  />
                  <circle
                    cx={circleSize / 2}
                    cy={circleSize / 2}
                    r={radius}
                    stroke="var(--accent-primary)"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                    style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[17px] font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
                    {dailyProgress.percentage}%
                  </span>
                  <span className="text-[9.5px] font-mono text-[var(--text-tertiary)] uppercase mt-0.5">
                    done
                  </span>
                </div>
              </div>

              {/* Progress Detail Metrics */}
              <div className="min-w-0 space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)] font-bold flex items-center gap-1">
                  <Sparkles size={11} />
                  <span>Daily Velocity</span>
                </span>
                <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">
                  {dailyProgress.completedToday} of {dailyProgress.total} tasks crushed
                </p>
                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 pt-0.5 text-[11px] min-[360px]:text-xs text-[var(--text-secondary)]">
                  <span className="flex items-center gap-1 font-semibold text-emerald-500 whitespace-nowrap">
                    <Flame size={12} className="fill-current shrink-0" />
                    <span>{lifeProgression.maxHabitStreak}d streak</span>
                  </span>
                  <span>·</span>
                  <span className="tabular-nums whitespace-nowrap">+{stats.doneThisWeek} this wk</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                hapticTap();
                setMobileTab('telemetry');
              }}
              className="p-2 rounded-xl border hover:bg-[var(--bg-surface-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
              style={{
                borderColor: 'var(--border-subtle)',
                background: 'var(--bg-surface-elevated)'
              }}
              title="View full telemetry"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* 🎯 QUESTION 2: What Are My Three Most Important Priorities? */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11.5px] font-mono uppercase tracking-wider text-[var(--accent-ink)] font-bold flex items-center gap-1.5">
                <Target size={13} />
                <span>Top 3 Priorities (MIT)</span>
              </span>
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
                {topPriorities.length}/3 locked
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {topPriorities.map((task, idx) => (
                <div
                  key={task.id}
                  className="p-3 rounded-2xl border flex items-center justify-between gap-2.5 transition-all shadow-[var(--shadow-xs)]"
                  style={{
                    background: 'var(--bg-surface)',
                    borderColor: idx === 0 ? 'var(--accent-border)' : 'var(--border-default)',
                    borderLeftWidth: idx === 0 ? 4 : 1,
                    borderLeftColor: idx === 0 ? 'var(--accent-primary)' : undefined,
                  }}
                >
                  {/* Left: Priority Rank + Tactile Checkbox */}
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span 
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-mono font-bold shrink-0"
                      style={{
                        background: idx === 0 ? 'var(--accent-primary)' : 'var(--bg-surface-elevated)',
                        color: idx === 0 ? 'var(--accent-text)' : 'var(--text-tertiary)',
                      }}
                    >
                      #{idx + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleTask(task)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-[var(--border-default)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-bg)] text-[var(--text-tertiary)] hover:text-[var(--accent-ink)] transition-colors cursor-pointer"
                      title="Mark task done (+100 XP)"
                      aria-label={`Mark task ${task.title} complete`}
                    >
                      <Circle size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      className="min-w-0 flex-1 text-left cursor-pointer rounded-lg bg-transparent border-0 p-0"
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span 
                          className={`text-[11px] font-sans px-2 py-0.5 rounded-full uppercase font-bold border ${
                            task.quadrant === 'do'
                              ? 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30'
                              : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30'
                          }`}
                        >
                          {task.quadrant === 'do' ? 'Q1 Urgent' : 'Q2 Strategic'}
                        </span>
                        {task.pillar && (
                          <span className="text-[10.5px] font-medium text-[var(--text-secondary)] capitalize">
                            · {task.pillar}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate mt-0.5">
                        {task.title}
                      </h3>
                    </button>
                  </div>

                  {/* Right: Flow Cockpit Button */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      hapticTap();
                      onOpenFlowCockpit(task);
                    }}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 active:scale-95 transition-all cursor-pointer"
                    style={{
                      background: 'var(--accent-primary)',
                      color: 'var(--accent-text)',
                    }}
                    title="Launch Deep Flow Cockpit"
                  >
                    <Play size={11} className="fill-current" />
                    <span>Flow</span>
                  </button>
                </div>
              ))}

              {/* Empty Slots if less than 3 priorities */}
              {Array.from({ length: Math.max(0, 3 - topPriorities.length) }).map((_, i) => {
                const slotNum = topPriorities.length + i + 1;
                return (
                  <button
                    key={`slot-${slotNum}`}
                    type="button"
                    onClick={() => {
                      hapticTap();
                      onAddTaskClick('do');
                    }}
                    className="p-3 rounded-2xl border border-dashed flex items-center justify-center gap-2 text-xs font-semibold hover:border-[var(--accent-border)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
                    style={{
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-tertiary)'
                    }}
                  >
                    <Plus size={14} />
                    <span>Lock In Priority #{slotNum}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 🎯 QUESTION 4: What Should I Focus on Next? & Quick Action Dock */}
          <div
            className="p-3.5 rounded-2xl border flex flex-col gap-2.5 shadow-[var(--shadow-sm)]"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-ink)] font-bold flex items-center gap-1.5">
                <Zap size={12} className="fill-current" />
                <span>Next Best Action</span>
              </span>
              <span
                className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                style={{
                  background: 'var(--bg-surface-elevated)',
                  color: 'var(--text-secondary)'
                }}
              >
                {nextRecommendation.badge}
              </span>
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[var(--text-primary)] line-clamp-1">
                {nextRecommendation.title}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
                {nextRecommendation.advice}
              </p>
            </div>

            {/* Quick Action Dock (Thumb-friendly 44px touch targets) */}
            <div className="grid grid-cols-4 gap-2 pt-1 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  onAddTaskClick('do');
                }}
                className="py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border hover:bg-[var(--bg-surface-hover)] active:scale-95 transition-all cursor-pointer"
                style={{
                  background: 'var(--bg-surface-elevated)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              >
                <Plus size={16} className="text-emerald-500" />
                <span className="whitespace-nowrap">Task</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  if (theMainThing) {
                    onOpenFlowCockpit(theMainThing);
                  } else {
                    onAddTaskClick('do');
                  }
                }}
                className="py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border hover:bg-[var(--bg-surface-hover)] active:scale-95 transition-all cursor-pointer"
                style={{
                  background: 'var(--bg-surface-elevated)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              >
                <Play size={16} className="text-rose-500 fill-current" />
                <span className="whitespace-nowrap">Sprint</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  soundEngine.playZenChime();
                  addToast('Zen Mindful Reset', '528Hz Harmonic Solfeggio sound activated. Take 3 deep diaphragmatic breaths.', 'info');
                }}
                className="py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border hover:bg-[var(--bg-surface-hover)] active:scale-95 transition-all cursor-pointer"
                style={{
                  background: 'var(--bg-surface-elevated)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              >
                <Sparkles size={16} className="text-purple-400" />
                <span className="whitespace-nowrap">Mindful</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  hapticTap();
                  if (onNavigateSection) {
                    onNavigateSection('notes');
                  } else if (onViewChange) {
                    onViewChange('notes');
                  }
                }}
                className="py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border hover:bg-[var(--bg-surface-hover)] active:scale-95 transition-all cursor-pointer"
                style={{
                  background: 'var(--bg-surface-elevated)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              >
                <BookOpen size={16} className="text-blue-400" />
                <span className="whitespace-nowrap">Notes</span>
              </button>
            </div>
          </div>

          {/* 📥 Distraction Parking Lot for Mobile */}
          <div 
            className="p-3 rounded-2xl border shadow-xs"
            style={{
              background: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
            }}
          >
            <form onSubmit={handleMobileParkDistraction} className="flex items-center gap-2">
              <Sparkles size={15} className="text-[var(--text-tertiary)] shrink-0 pl-0.5" />
              <input
                type="text"
                value={mobileParkingText}
                onChange={(e) => setMobileParkingText(e.target.value)}
                placeholder="Distracting thought? Park here..."
                className="flex-1 bg-transparent border-0 text-xs text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none px-1"
              />
              <button
                type="submit"
                disabled={!mobileParkingText.trim()}
                className="px-2.5 py-1 rounded-lg text-xs font-bold disabled:opacity-40 transition-all cursor-pointer shrink-0"
                style={{
                  background: 'var(--accent-primary)',
                  color: 'var(--accent-text)',
                }}
              >
                Park
              </button>
            </form>
            {mobileParkSuccess && (
              <p className="text-[10.5px] font-medium text-emerald-500 mt-1 pl-1">
                ✓ {mobileParkSuccess}
              </p>
            )}
          </div>

          {/* 🎯 QUESTION 5: What Important Commitments Are Approaching? */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11.5px] font-mono uppercase tracking-wider text-[var(--accent-ink)] font-bold flex items-center gap-1.5">
                <Clock size={13} />
                <span>Approaching Commitments (48h)</span>
              </span>
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
                {approachingCommitments.length} due
              </span>
            </div>

            {approachingCommitments.length > 0 ? (
              <div className="flex flex-col gap-2">
                {approachingCommitments.map(t => {
                  const d = new Date(t.deadline || 0);
                  const isPast = d.getTime() < Date.now();
                  const formattedDue = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

                  return (
                    <div
                      key={t.id}
                      onClick={() => onEditTask(t)}
                      className="p-3 rounded-2xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer active:scale-[0.99]"
                      style={{
                        background: 'var(--bg-surface)',
                        borderColor: isPast ? 'rgba(239,68,68,0.3)' : 'var(--border-default)',
                      }}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            background: isPast ? '#ef4444' : '#3b82f6',
                          }}
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                            {t.title}
                          </h4>
                          <span className="text-[10.5px] font-mono text-[var(--text-tertiary)]">
                            {t.pillar || 'General'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-md"
                          style={{
                            background: isPast ? 'rgba(239,68,68,0.12)' : 'var(--bg-surface-elevated)',
                            color: isPast ? '#ef4444' : 'var(--text-secondary)',
                          }}
                        >
                          {isPast ? 'Overdue' : formattedDue}
                        </span>
                        <ChevronRight size={14} className="text-[var(--text-tertiary)]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className="p-3.5 rounded-2xl border text-center text-xs text-[var(--text-tertiary)]"
                style={{
                  background: 'var(--bg-surface)',
                  borderColor: 'var(--border-default)',
                }}
              >
                ✨ No urgent deadlines in the next 48 hours. Clear horizon!
              </div>
            )}
          </div>

          {/* 🎯 QUESTION 6: Today's Atomic Habit Loop */}
          {todayHabits.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11.5px] font-sans uppercase tracking-wider text-[var(--accent-ink)] font-bold flex items-center gap-1.5">
                  <Flame size={13} className="text-amber-500 fill-current" />
                  <span>Today's Habit Loop</span>
                </span>
                {onNavigateSection && (
                  <button
                    type="button"
                    onClick={() => onNavigateSection('habits')}
                    className="text-xs font-sans font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer min-h-[32px] px-1"
                  >
                    View All →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {todayHabits.map(habit => (
                  <div
                    key={habit.id}
                    onClick={() => handleToggleHabit(habit)}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition-all cursor-pointer active:scale-97 ${
                      habit.isCompletedToday
                        ? 'bg-emerald-500/10 border-emerald-500/30'
                        : 'bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-hover)]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-bold truncate leading-tight ${
                        habit.isCompletedToday ? 'text-emerald-700 dark:text-emerald-300 line-through' : 'text-[var(--text-primary)]'
                      }`}>
                        {habit.title}
                      </p>
                      <span className="text-[10px] font-mono text-[var(--text-tertiary)] block mt-0.5">
                        {habit.habitStreak ? `${habit.habitStreak}d streak` : 'Daily'}
                      </span>
                    </div>

                    <div className="shrink-0">
                      {habit.isCompletedToday ? (
                        <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check size={13} strokeWidth={3} />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full border-2 border-[var(--border-strong)] flex items-center justify-center hover:border-[var(--accent-primary)] transition-colors" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 📱 TAB: MATRIX (Eisenhower Matrix) */}
      {mobileTab === 'matrix' && (
        <div className="flex flex-col gap-3">
          {renderMatrixContent()}
        </div>
      )}

      {/* 📱 TAB: TELEMETRY (Life progression & Speed benchmarks) */}
      {mobileTab === 'telemetry' && (
        <div className="flex flex-col gap-3">
          {renderTelemetryContent ? (
            renderTelemetryContent()
          ) : (
            <div className="p-4 rounded-2xl border bg-[var(--bg-surface)] text-sm text-[var(--text-secondary)]">
              Telemetry active.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
