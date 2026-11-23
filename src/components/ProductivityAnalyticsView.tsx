import React, { useMemo, useState } from 'react';
import { useStore } from '../store';
import { PILLARS, QUADRANTS } from '../theme/tokens';
import type { QuadrantId } from '../theme/tokens';
import { 
  Trophy,
  Brain,
  Dumbbell,
  Briefcase,
  TrendingUp, 
  Clock, 
  Flame, 
  Target, 
  Layers, 
  AlertTriangle, 
  ArrowUpRight,
  ShieldCheck,
  Sunrise,
  Sun,
  Moon,
  CheckCircle2,
  Calendar,
  X,
  Archive,
  ArrowRight,
  Check,
  Zap,
  Info
} from 'lucide-react';
import type { Item } from '../types';

interface ProductivityAnalyticsViewProps {
  onNavigate?: (section: string) => void;
}

export const ProductivityAnalyticsView: React.FC<ProductivityAnalyticsViewProps> = ({ onNavigate }) => {
  const items = useStore(state => state.items);
  const updateItem = useStore(state => state.updateItem);
  const archiveItem = useStore(state => state.archiveItem);
  const toggleTaskStatus = useStore(state => state.toggleTaskStatus);

  const [timeWindow, setTimeWindow] = useState<'7d' | '30d' | 'all'>('7d');
  const [selectedDayTasks, setSelectedDayTasks] = useState<{ label: string; dateStr: string; tasks: Item[] } | null>(null);
  const [activeBottleneckModal, setActiveBottleneckModal] = useState<'overdue' | 'stalled' | 'q1' | null>(null);
  const [selectedQuadrant, setSelectedQuadrant] = useState<QuadrantId | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const now = useMemo(() => Date.now(), []);
  const ONE_DAY = 24 * 60 * 60 * 1000;

  // Active non-deleted items
  const activeItems = useMemo(() => {
    return items.filter(i => !i.deletedAt && !i.isArchived);
  }, [items]);

  // Tasks
  const allTasks = useMemo(() => {
    return activeItems.filter(i => i.type === 'task' || !i.type);
  }, [activeItems]);

  const completedTasks = useMemo(() => {
    return allTasks.filter(t => t.status === 'done');
  }, [allTasks]);

  const pendingTasks = useMemo(() => {
    return allTasks.filter(t => t.status !== 'done' && t.status !== 'dropped');
  }, [allTasks]);

  // 3 Life Domains Telemetry (Whiteboard: 2nd Brain, Fitness, Business)
  const secondBrainNotes = useMemo(() => {
    return activeItems.filter(i => i.type === 'note' || i.type === 'knowledge' || i.type === 'idea');
  }, [activeItems]);

  const fitnessHabits = useMemo(() => {
    return activeItems.filter(i => i.pillar === 'physical');
  }, [activeItems]);

  const businessItems = useMemo(() => {
    return activeItems.filter(i => i.pillar === 'financial');
  }, [activeItems]);

  // Player RPG Level & XP Engine
  const totalCompleted = completedTasks.length;
  const playerLevel = Math.max(1, Math.floor(totalCompleted / 4) + 1);
  const playerXP = totalCompleted * 100 + secondBrainNotes.length * 50;
  const xpCurrentLevel = (totalCompleted % 4) * 100;
  const xpRequiredForNext = 400;
  const xpProgressPercent = Math.min(100, Math.round((xpCurrentLevel / xpRequiredForNext) * 100));

  const LEVEL_TITLES = [
    'Initiate of Intention',
    'Momentum Apprentice',
    'Focus Practitioner',
    'Execution Specialist',
    'Deep Work Sovereign',
    'Autonomous Life Master'
  ];
  const playerTitle = LEVEL_TITLES[Math.min(playerLevel - 1, LEVEL_TITLES.length - 1)];

  // Velocity in selected window
  const windowDays = timeWindow === '7d' ? 7 : timeWindow === '30d' ? 30 : 90;
  const windowStart = now - windowDays * ONE_DAY;

  const windowCompletedTasks = useMemo(() => {
    return completedTasks.filter(t => {
      const time = t.completedAt || t.updatedAt;
      return time >= windowStart;
    });
  }, [completedTasks, windowStart]);

  // Prior window for comparison trend
  const priorWindowStart = windowStart - windowDays * ONE_DAY;
  const priorWindowCompletedTasks = useMemo(() => {
    return completedTasks.filter(t => {
      const time = t.completedAt || t.updatedAt;
      return time >= priorWindowStart && time < windowStart;
    });
  }, [completedTasks, priorWindowStart, windowStart]);

  const velocityDiff = windowCompletedTasks.length - priorWindowCompletedTasks.length;

  // Cadence Velocity Data tailored dynamically to timeWindow
  const cadenceData = useMemo(() => {
    if (timeWindow === '7d') {
      const days: Array<{ label: string; dateStr: string; count: number; tasks: Item[] }> = [];
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

      for (let i = 6; i >= 0; i--) {
        const d = new Date(now - i * ONE_DAY);
        d.setHours(0, 0, 0, 0);
        const dayStart = d.getTime();
        const dayEnd = dayStart + ONE_DAY - 1;
        const dateStr = d.toISOString().split('T')[0];

        const dayTasks = completedTasks.filter(t => {
          const time = t.completedAt || t.updatedAt;
          return time >= dayStart && time <= dayEnd;
        });

        days.push({
          label: i === 0 ? 'Today' : dayNames[d.getDay()],
          dateStr,
          count: dayTasks.length,
          tasks: dayTasks
        });
      }
      return days;
    } else if (timeWindow === '30d') {
      // 30 days grouped into 6 5-day intervals or 4 weeks
      const intervals: Array<{ label: string; dateStr: string; count: number; tasks: Item[] }> = [];
      for (let w = 4; w >= 0; w--) {
        const spanDays = w === 0 ? 6 : 6;
        const spanStart = now - (w * 6 + spanDays) * ONE_DAY;
        const spanEnd = now - (w * 6) * ONE_DAY;
        const d = new Date(spanEnd);
        const dateStr = d.toISOString().split('T')[0];

        const weekTasks = completedTasks.filter(t => {
          const time = t.completedAt || t.updatedAt;
          return time >= spanStart && time <= spanEnd;
        });

        intervals.push({
          label: w === 0 ? 'This Week' : `W-${w}`,
          dateStr,
          count: weekTasks.length,
          tasks: weekTasks
        });
      }
      return intervals;
    } else {
      // All time: grouped by 4 major periods
      const intervals: Array<{ label: string; dateStr: string; count: number; tasks: Item[] }> = [];
      const buckets = ['3m+ ago', '2m ago', 'Last month', 'This month'];
      for (let b = 0; b < 4; b++) {
        const end = now - (3 - b) * 30 * ONE_DAY;
        const start = end - 30 * ONE_DAY;
        const bucketTasks = completedTasks.filter(t => {
          const time = t.completedAt || t.updatedAt;
          return b === 0 ? time < end : (time >= start && time <= end);
        });
        intervals.push({
          label: buckets[b],
          dateStr: `all-${b}`,
          count: bucketTasks.length,
          tasks: bucketTasks
        });
      }
      return intervals;
    }
  }, [completedTasks, now, timeWindow, ONE_DAY]);

  const maxCadenceCount = useMemo(() => {
    return Math.max(...cadenceData.map(d => d.count), 4);
  }, [cadenceData]);

  // Focus capacity minutes & actual logged flow minutes
  const totalEstimatedMinutes = useMemo(() => {
    return pendingTasks.reduce((acc, t) => acc + (t.estMinutes || 25), 0);
  }, [pendingTasks]);

  const actualLoggedMinutes = useMemo(() => {
    return allTasks.reduce((acc, t) => acc + (t.actualMinutes || 0), 0);
  }, [allTasks]);

  const focusHours = (totalEstimatedMinutes / 60).toFixed(1);

  // Circadian Velocity Breakdown (Morning vs Afternoon vs Evening)
  const circadianBreakdown = useMemo(() => {
    let morning = 0;   // 05:00 - 12:00
    let afternoon = 0; // 12:00 - 18:00
    let evening = 0;   // 18:00 - 05:00

    windowCompletedTasks.forEach(t => {
      const time = t.completedAt || t.updatedAt;
      const hour = new Date(time).getHours();
      if (hour >= 5 && hour < 12) {
        morning++;
      } else if (hour >= 12 && hour < 18) {
        afternoon++;
      } else {
        evening++;
      }
    });

    const total = windowCompletedTasks.length || 1;
    return {
      morning: { count: morning, pct: Math.round((morning / total) * 100) },
      afternoon: { count: afternoon, pct: Math.round((afternoon / total) * 100) },
      evening: { count: evening, pct: Math.round((evening / total) * 100) }
    };
  }, [windowCompletedTasks]);

  // Eisenhower Quadrants Breakdown
  const quadrantStats = useMemo(() => {
    return QUADRANTS.map(q => {
      const qAll = allTasks.filter(t => t.quadrant === q.id);
      const qDone = qAll.filter(t => t.status === 'done');
      const qActive = qAll.filter(t => t.status !== 'done' && t.status !== 'dropped');
      const ratio = allTasks.length > 0 ? Math.round((qAll.length / allTasks.length) * 100) : 0;
      return {
        quadrant: q,
        total: qAll.length,
        done: qDone.length,
        active: qActive.length,
        ratio,
        tasks: qActive
      };
    });
  }, [allTasks]);

  // 5 Life Pillars Balance Distribution
  const pillarStats = useMemo(() => {
    return PILLARS.map(p => {
      const pTasks = allTasks.filter(t => t.pillar === p.id);
      const pDone = pTasks.filter(t => t.status === 'done');
      const pActive = pTasks.filter(t => t.status !== 'done' && t.status !== 'dropped');
      const percent = allTasks.length > 0 ? Math.round((pTasks.length / allTasks.length) * 100) : 0;
      const completionRate = pTasks.length > 0 ? Math.round((pDone.length / pTasks.length) * 100) : 0;
      return {
        pillar: p,
        total: pTasks.length,
        done: pDone.length,
        active: pActive.length,
        percent, // Share of total workload
        completionRate // Proportion of this pillar finished
      };
    });
  }, [allTasks]);

  // Neglected Pillar Identification (< 8% workload share or 0 active tasks)
  const neglectedPillar = useMemo(() => {
    if (allTasks.length < 5) return null;
    return pillarStats.find(ps => ps.percent < 8 || ps.active === 0) || null;
  }, [allTasks.length, pillarStats]);

  // Pillar Balance Score (Variance index: 100% when evenly distributed across all 5)
  const balanceScore = useMemo(() => {
    if (allTasks.length === 0) return 100;
    const target = 100 / PILLARS.length; // 20%
    const deviations = pillarStats.map(ps => Math.abs(ps.percent - target));
    const avgDeviation = deviations.reduce((a, b) => a + b, 0) / deviations.length;
    return Math.max(10, Math.round(100 - avgDeviation * 2.5));
  }, [allTasks, pillarStats]);

  // Habit metrics
  const habits = useMemo(() => {
    return activeItems.filter(i => i.type === 'habit');
  }, [activeItems]);

  const activeHabitsCount = habits.length;
  const maxHabitStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map(h => h.habitStreak || 0), 0);
  }, [habits]);

  // Bottlenecks & Attention alerts
  const overdueTasks = useMemo(() => {
    const todayStart = new Date(now).setHours(0, 0, 0, 0);
    return pendingTasks.filter(t => t.deadline && t.deadline < todayStart);
  }, [pendingTasks, now]);

  const stalledTasks = useMemo(() => {
    const fourteenDaysAgo = now - 14 * ONE_DAY;
    return pendingTasks.filter(t => t.updatedAt < fourteenDaysAgo);
  }, [pendingTasks, now]);

  const q1Tasks = useMemo(() => {
    return pendingTasks.filter(t => t.quadrant === 'do');
  }, [pendingTasks]);

  // In-line triage actions
  const handleBumpToToday = async (task: Item) => {
    const todayMidnight = new Date().setHours(23, 59, 59, 999);
    await updateItem(task.id, { deadline: todayMidnight, updatedAt: Date.now() });
    showNotification(`"${task.title.slice(0, 24)}..." scheduled for today`);
  };

  const handleMoveToQ2 = async (task: Item) => {
    await updateItem(task.id, { quadrant: 'decide', updatedAt: Date.now() });
    showNotification(`Moved to Q2 (Decide) to reduce urgency overload`);
  };

  const handleArchiveTask = async (task: Item) => {
    await archiveItem(task.id);
    showNotification(`Archived task to declutter cognitive space`);
  };

  const handleCompleteTask = async (task: Item) => {
    await toggleTaskStatus(task.id);
    showNotification(`Task marked complete! Velocity recorded.`);
  };

  return (
    <div className="flex flex-col gap-6 w-full pb-16 font-sans">
      {/* Toast Notification */}
      {feedbackMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#181F19] text-[#72C68B] border border-[#303B30] shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <Check size={14} className="text-[#72C68B]" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2E7D5B] dark:text-[#72C68B] bg-[#EAF2E8] dark:bg-[#202A21] px-2.5 py-0.5 rounded-full border border-[#DCE5D8] dark:border-[#303B30] flex items-center gap-1.5">
              <Trophy size={11} className="text-emerald-500" />
              Dashboard of Life • Execution Game
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
              Lv. {playerLevel} {playerTitle}
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1.5 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-[#2E7D5B] dark:text-[#72C68B]" />
            Dashboard of Life: Action Scoreboard
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            First Principles of Action: Minimizing latency from intention to execution across 2nd Brain, Fitness &amp; Business.
          </p>
        </div>

        {/* Time Window Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-xl border border-slate-200 dark:border-white/[0.08] self-start sm:self-auto">
          {(['7d', '30d', 'all'] as const).map(w => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setTimeWindow(w);
                setSelectedDayTasks(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                timeWindow === w
                  ? 'bg-white dark:bg-[#202A21] text-[#2E7D5B] dark:text-[#72C68B] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {w === '7d' ? 'Last 7 Days' : w === '30d' ? 'Last 30 Days' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {/* GAMIFIED LIFE OS LEVEL & XP PROGRESSION HUD */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-[#E1E8DF] dark:border-[#303B30] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2E7D5B] to-[#10B981] text-white flex flex-col items-center justify-center font-mono font-black shadow-lg shadow-[#2E7D5B]/20 shrink-0">
            <span className="text-[10px] uppercase tracking-wider opacity-80 leading-none">LEVEL</span>
            <span className="text-xl leading-none mt-1">{playerLevel}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {playerTitle}
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono font-bold border border-amber-500/20">
                {playerXP} Total XP
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Every micro-step, focus sprint, and completed high-leverage task levels up your real-world capability.
            </p>
            {/* XP Progress Bar */}
            <div className="mt-2.5 flex items-center gap-3">
              <div className="w-48 sm:w-64 h-2.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-[#2E7D5B] to-[#10B981] transition-all duration-500"
                  style={{ width: `${xpProgressPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-semibold">
                {xpCurrentLevel} / {xpRequiredForNext} XP to Level {playerLevel + 1}
              </span>
            </div>
          </div>
        </div>

        {/* 3 Life Domains Mini-Scorecard (2nd Brain, Fitness, Business) */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap sm:flex-nowrap">
          {/* Domain 1: 2nd Brain */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#131913] border border-[#E1E8DF] dark:border-[#303B30] flex items-center gap-2.5 min-w-[125px]">
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Brain size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 font-mono">2nd Brain</div>
              <div className="text-sm font-black text-slate-900 dark:text-white font-mono">{secondBrainNotes.length} Notes</div>
            </div>
          </div>

          {/* Domain 2: Fitness */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#131913] border border-[#E1E8DF] dark:border-[#303B30] flex items-center gap-2.5 min-w-[125px]">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Dumbbell size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 font-mono">Fitness</div>
              <div className="text-sm font-black text-slate-900 dark:text-white font-mono">{fitnessHabits.length} Habits</div>
            </div>
          </div>

          {/* Domain 3: Business */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#131913] border border-[#E1E8DF] dark:border-[#303B30] flex items-center gap-2.5 min-w-[125px]">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Briefcase size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 font-mono">Business</div>
              <div className="text-sm font-black text-slate-900 dark:text-white font-mono">{businessItems.length} Moves</div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Acceleration Engine — Rapid Decision & Immediate Execution */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-emerald-500 fill-emerald-500" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-mono">
              Action Acceleration Engine
            </span>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {pendingTasks.length > 0 ? (
              <>Highest Leverage Move: <span className="text-emerald-600 dark:text-emerald-400">"{pendingTasks[0].title}"</span></>
            ) : (
              'All Active Priorities Cleared! Queue is 100% Executed.'
            )}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
            Analytics purpose: eliminate contemplation delay. Jump straight into focused execution or rebalance neglected life domains with 1 click.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {pendingTasks.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => onNavigate?.('focus')}
                className="px-3.5 py-2 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#2E7D5B]/25 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                title="Launch a 25-minute Pomodoro focus sprint"
              >
                <Zap size={13} className="fill-current" />
                <span>Launch Sprint (25 min)</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate?.('tasks')}
                className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                title="Open Eisenhower Matrix Cockpit"
              >
                <Clock size={13} />
                <span>Execute Matrix</span>
              </button>
            </>
          )}

          {neglectedPillar && (
            <button
              type="button"
              onClick={() => onNavigate?.('tasks')}
              className="px-3.5 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title={`Rebalance ${neglectedPillar.pillar.name} Pillar`}
            >
              <Target size={13} />
              <span>Rebalance {neglectedPillar.pillar.name}</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Velocity */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
              {timeWindow === '7d' ? '7D Velocity' : timeWindow === '30d' ? '30D Velocity' : 'All Velocity'}
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] flex items-center justify-center">
              <TrendingUp size={15} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {windowCompletedTasks.length}
            </div>
            <div className="flex items-center gap-1 text-[11px] mt-1 text-slate-500 dark:text-slate-400">
              <span className={`font-semibold ${velocityDiff >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                {velocityDiff >= 0 ? `+${velocityDiff}` : velocityDiff}
              </span>
              <span>vs prior window</span>
            </div>
          </div>
        </div>

        {/* Card 2: Focus Capacity & Logged Flow */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
              Focus Capacity
            </span>
            <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Clock size={15} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
                {focusHours}h
              </div>
              {actualLoggedMinutes > 0 && (
                <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {Math.round(actualLoggedMinutes / 60)}h logged
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {pendingTasks.length} pending tasks • ~{totalEstimatedMinutes} mins
            </div>
          </div>
        </div>

        {/* Card 3: 5-Pillar Balance */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
              Pillar Balance Index
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck size={15} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {balanceScore}%
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Harmonized across 5 Life Pillars
            </div>
          </div>
        </div>

        {/* Card 4: Habit Consistency */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase">
              Habit Peak Streak
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Flame size={15} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
              {maxHabitStreak}d
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {activeHabitsCount} atomic daily routines tracked
            </div>
          </div>
        </div>
      </div>

      {/* Middle Grid: Dynamic Cadence Chart & Attention Bottlenecks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Execution Cadence Chart */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                  {timeWindow === '7d' ? '7-Day' : timeWindow === '30d' ? '30-Day' : 'All-Time'} Output & Execution Cadence
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tasks crossed off per interval (click any bar to inspect completed tasks)
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20">
                {cadenceData.reduce((acc, d) => acc + d.count, 0)} Total
              </span>
            </div>

            {/* Custom Interactive SVG/HTML Bar Chart */}
            <div className="mt-8 flex items-end justify-between gap-2 h-44 px-2">
              {cadenceData.map(d => {
                const heightPct = Math.max(12, Math.round((d.count / maxCadenceCount) * 100));
                const isSelected = selectedDayTasks?.dateStr === d.dateStr;
                const isToday = d.label === 'Today';

                return (
                  <button
                    key={d.dateStr}
                    type="button"
                    onClick={() => {
                      if (selectedDayTasks?.dateStr === d.dateStr) {
                        setSelectedDayTasks(null);
                      } else {
                        setSelectedDayTasks(d);
                      }
                    }}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer border-0 bg-transparent p-0 text-left"
                    title={`Click to inspect ${d.count} tasks from ${d.label}`}
                  >
                    {/* Tooltip / Counter */}
                    <span className={`text-[11px] font-mono font-bold transition-all ${
                      isSelected 
                        ? 'text-[#2E7D5B] dark:text-[#72C68B] scale-110' 
                        : 'text-slate-600 dark:text-slate-300'
                    }`}>
                      {d.count}
                    </span>

                    {/* Bar Pillar */}
                    <div className={`w-full max-w-[42px] rounded-xl flex items-end overflow-hidden h-32 p-1 transition-all ${
                      isSelected 
                        ? 'bg-[#2E7D5B]/20 dark:bg-[#202A21] ring-2 ring-[#2E7D5B]' 
                        : 'bg-slate-100 dark:bg-white/[0.04]'
                    }`}>
                      <div 
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-lg transition-all duration-500 ${
                          isSelected
                            ? 'bg-gradient-to-t from-[#2E7D5B] to-[#72C68B]'
                            : isToday 
                              ? 'bg-gradient-to-t from-[#2E7D5B] to-[#72C68B]' 
                              : 'bg-gradient-to-t from-slate-300 dark:from-white/10 to-slate-400 dark:to-white/20 group-hover:from-[#2E7D5B]/70 group-hover:to-[#72C68B]/70'
                        }`}
                      />
                    </div>

                    {/* Day Label */}
                    <span className={`text-[11px] font-mono ${
                      isSelected || isToday 
                        ? 'font-bold text-[#2E7D5B] dark:text-[#72C68B]' 
                        : 'text-slate-500 dark:text-slate-400'
                    }`}>
                      {d.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Clicked Day Tasks Inspection Drawer */}
            {selectedDayTasks && (
              <div className="mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] animate-in fade-in">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-[#303B30]">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Accomplished on {selectedDayTasks.label} ({selectedDayTasks.tasks.length} tasks)
                    </span>
                  </div>
                  <button 
                    onClick={() => setSelectedDayTasks(null)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    <X size={13} />
                  </button>
                </div>

                {selectedDayTasks.tasks.length === 0 ? (
                  <div className="text-xs text-slate-500 dark:text-slate-400 italic py-2">
                    No completed tasks recorded for this interval. Rest days are essential for cognitive recharge!
                  </div>
                ) : (
                  <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
                    {selectedDayTasks.tasks.map(t => (
                      <div key={t.id} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-[#181F19] border border-slate-200 dark:border-white/[0.05] text-xs">
                        <div className="flex items-center gap-2 truncate pr-2">
                          <CheckCircle2 size={13} className="text-[#2E7D5B] dark:text-[#72C68B] shrink-0" />
                          <span className="truncate text-slate-800 dark:text-slate-200">{t.title}</span>
                        </div>
                        {t.pillar && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded uppercase font-semibold shrink-0 bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300">
                            {t.pillar}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Circadian Rhythm & Footnote */}
          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
              <span className="font-mono text-[11px]">Circadian Energy Breakdown:</span>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="flex items-center gap-1 text-amber-500 font-semibold">
                  <Sunrise size={12} /> Morning: {circadianBreakdown.morning.pct}%
                </span>
                <span className="flex items-center gap-1 text-sky-500 font-semibold">
                  <Sun size={12} /> Afternoon: {circadianBreakdown.afternoon.pct}%
                </span>
                <span className="flex items-center gap-1 text-indigo-400 font-semibold">
                  <Moon size={12} /> Evening: {circadianBreakdown.evening.pct}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Attention & Triage Radar */}
        <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" />
                Attention & Bottlenecks
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click any category for in-line anti-friction triage
            </p>

            <div className="mt-4 flex flex-col gap-3">
              {/* Overdue */}
              <button 
                type="button"
                onClick={() => setActiveBottleneckModal(activeBottleneckModal === 'overdue' ? null : 'overdue')}
                className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeBottleneckModal === 'overdue'
                    ? 'bg-rose-500/10 border-rose-500 ring-1 ring-rose-500'
                    : 'bg-rose-500/[0.06] border-rose-500/20 hover:border-rose-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-xs">
                      {overdueTasks.length}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">Overdue Tasks</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Past target deadlines</div>
                    </div>
                  </div>
                  <ArrowUpRight size={14} className="text-rose-500" />
                </div>
              </button>

              {/* Stalled */}
              <button 
                type="button"
                onClick={() => setActiveBottleneckModal(activeBottleneckModal === 'stalled' ? null : 'stalled')}
                className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeBottleneckModal === 'stalled'
                    ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500'
                    : 'bg-amber-500/[0.06] border-amber-500/20 hover:border-amber-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
                      {stalledTasks.length}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">Stalled Tasks</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">&gt; 14 days without activity</div>
                    </div>
                  </div>
                  <ArrowUpRight size={14} className="text-amber-500" />
                </div>
              </button>

              {/* Eisenhower Q1 Cap */}
              {(() => {
                const q1Count = q1Tasks.length;
                const isOverCap = q1Count > 7;
                return (
                  <button 
                    type="button"
                    onClick={() => setActiveBottleneckModal(activeBottleneckModal === 'q1' ? null : 'q1')}
                    className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      activeBottleneckModal === 'q1'
                        ? 'bg-rose-500/10 border-rose-500 ring-1 ring-rose-500'
                        : isOverCap 
                          ? 'bg-rose-500/[0.06] border-rose-500/20 hover:border-rose-500/40' 
                          : 'bg-emerald-500/[0.06] border-emerald-500/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                          isOverCap ? 'bg-rose-500/10 text-rose-600' : 'bg-emerald-500/10 text-emerald-600'
                        }`}>
                          {q1Count}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">Q1 Urgent Queue</div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {isOverCap ? 'Over 5-7 MIT cap! Delegate or defer.' : 'Within healthy 5-7 MIT capacity.'}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight size={14} className={isOverCap ? 'text-rose-500' : 'text-emerald-500'} />
                    </div>
                  </button>
                );
              })()}
            </div>

            {/* In-Line Triage Mini Drawer */}
            {activeBottleneckModal && (
              <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] animate-in fade-in">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-[#303B30]">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {activeBottleneckModal === 'overdue' && `Overdue Triage (${overdueTasks.length})`}
                    {activeBottleneckModal === 'stalled' && `Stalled Tasks (${stalledTasks.length})`}
                    {activeBottleneckModal === 'q1' && `Q1 Load Shedding (${q1Tasks.length})`}
                  </span>
                  <button 
                    onClick={() => setActiveBottleneckModal(null)}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {(activeBottleneckModal === 'overdue' ? overdueTasks : activeBottleneckModal === 'stalled' ? stalledTasks : q1Tasks).slice(0, 5).map(task => (
                    <div key={task.id} className="p-2.5 rounded-xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-white/[0.05] space-y-2">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {task.title}
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleCompleteTask(task)}
                          className="px-2 py-1 rounded bg-[#2E7D5B]/10 hover:bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Check size={11} />
                          Done
                        </button>
                        {activeBottleneckModal === 'q1' ? (
                          <button
                            type="button"
                            onClick={() => handleMoveToQ2(task)}
                            className="px-2 py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ArrowRight size={11} />
                            Move Q2
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleBumpToToday(task)}
                            className="px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Zap size={11} />
                            Today
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleArchiveTask(task)}
                          className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 text-[10px] font-bold flex items-center gap-1 cursor-pointer ml-auto"
                        >
                          <Archive size={11} />
                          Archive
                        </button>
                      </div>
                    </div>
                  ))}
                  {(activeBottleneckModal === 'overdue' ? overdueTasks : activeBottleneckModal === 'stalled' ? stalledTasks : q1Tasks).length === 0 && (
                    <div className="text-xs text-slate-400 py-2 italic text-center">
                      Zero bottlenecks in this queue! Excellent focus discipline.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 mt-2 border-t border-slate-100 dark:border-white/[0.06]">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('review')}
                className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Launch Weekly Review Triage</span>
                <ArrowUpRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: 5 Life Pillars Balance Radar & Eisenhower Matrix Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 5 Life Pillars Allocation & Completion Progress */}
        <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Target size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                5 Life Pillars Balance Radar
              </h3>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                {allTasks.length} total tasks
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Dual telemetry: Completion rate within pillar vs Life allocation share
            </p>

            {/* Holistic Multi-Segment Life Allocation Bar */}
            <div className="mt-4 p-2.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1.5">
                <span>Holistic Life Allocation:</span>
                <span>100% Backlog</span>
              </div>
              <div className="h-2.5 w-full bg-slate-200 dark:bg-white/[0.06] rounded-full overflow-hidden flex gap-0.5">
                {pillarStats.map(ps => (
                  <div
                    key={ps.pillar.id}
                    style={{
                      width: `${ps.percent}%`,
                      backgroundColor: ps.pillar.color
                    }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                    title={`${ps.pillar.name}: ${ps.percent}% of active workload`}
                  />
                ))}
              </div>
            </div>

            {/* Individual Pillar Progress List */}
            <div className="mt-4 space-y-3.5">
              {pillarStats.map(ps => (
                <div key={ps.pillar.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ps.pillar.color }} />
                      <span>{ps.pillar.name}</span>
                      <span className="text-[10px] font-normal text-slate-400">({ps.pillar.subtitle})</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">{ps.done}/{ps.total} done</span>
                      <span className="font-bold text-[#2E7D5B] dark:text-[#72C68B]">{ps.completionRate}% complete</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400">
                        {ps.percent}% share
                      </span>
                    </div>
                  </div>

                  {/* Progress Track: Represents actual completion percentage within that pillar */}
                  <div className="h-2 w-full bg-slate-100 dark:bg-white/[0.04] rounded-full overflow-hidden flex">
                    <div 
                      style={{ 
                        width: `${ps.completionRate}%`,
                        backgroundColor: ps.pillar.color
                      }}
                      className="h-full rounded-full transition-all duration-500 opacity-90"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Proactive Neglected Pillar Warning */}
            {neglectedPillar && (
              <div className="mt-4 p-3 rounded-2xl bg-amber-500/[0.06] border border-amber-500/20 flex items-start gap-2.5 text-xs">
                <Info size={15} className="text-amber-500 shrink-0 mt-0.5" />
                <div className="text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-amber-600 dark:text-amber-400">Pillar Alert:</span> {neglectedPillar.pillar.name} represents only {neglectedPillar.percent}% of your focus. Scheduling 1 high-leverage proactive task prevents life asymmetry.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Eisenhower Matrix Distribution & Quadrant Drill-Down */}
        <div className="p-5 rounded-3xl bg-white dark:bg-[#181F19] border border-slate-200 dark:border-[#303B30] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                Eisenhower Decision Quadrants
              </h3>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                Executive Prioritization
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Click any quadrant to inspect and balance focus allocation
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {quadrantStats.map(qs => {
                const isSelected = selectedQuadrant === qs.quadrant.id;
                return (
                  <button 
                    key={qs.quadrant.id}
                    type="button"
                    onClick={() => setSelectedQuadrant(isSelected ? null : qs.quadrant.id as QuadrantId)}
                    className={`p-3.5 rounded-2xl border flex flex-col justify-between text-left transition-all cursor-pointer ${
                      isSelected ? 'ring-2 ring-[#2E7D5B] shadow-md scale-[1.02]' : 'hover:scale-[1.01]'
                    }`}
                    style={{
                      backgroundColor: qs.quadrant.bg,
                      borderColor: qs.quadrant.border
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase font-mono" style={{ color: qs.quadrant.color }}>
                          {qs.quadrant.name}
                        </span>
                        <span className="text-xs font-mono font-bold" style={{ color: qs.quadrant.color }}>
                          {qs.ratio}%
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-1">
                        {qs.quadrant.label}
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <span>{qs.active} active</span>
                      <span>{qs.done} done</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Quadrant Task Inspection Drawer */}
            {selectedQuadrant && (
              <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#121613] border border-slate-200 dark:border-[#303B30] animate-in fade-in">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-[#303B30]">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase font-mono">
                    {selectedQuadrant.toUpperCase()} Active Queue ({allTasks.filter(t => t.quadrant === selectedQuadrant && t.status !== 'done').length} tasks)
                  </span>
                  <button 
                    onClick={() => setSelectedQuadrant(null)}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    <X size={12} />
                  </button>
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {allTasks.filter(t => t.quadrant === selectedQuadrant && t.status !== 'done').slice(0, 6).map(t => (
                    <div key={t.id} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-[#181F19] border border-slate-200 dark:border-white/[0.05] text-xs">
                      <span className="truncate text-slate-800 dark:text-slate-200 pr-2">{t.title}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCompleteTask(t)}
                          className="px-2 py-0.5 rounded bg-[#2E7D5B]/10 hover:bg-[#2E7D5B]/20 text-[#2E7D5B] dark:text-[#72C68B] text-[10px] font-bold cursor-pointer"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  ))}
                  {allTasks.filter(t => t.quadrant === selectedQuadrant && t.status !== 'done').length === 0 && (
                    <div className="text-xs text-slate-400 py-2 italic text-center">
                      No active tasks in this quadrant.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 mt-2 border-t border-slate-100 dark:border-white/[0.06] text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-mono">
            <span>High performers spend &gt; 60% of focus in Q2 (Decide).</span>
          </div>
        </div>
      </div>
    </div>
  );
};
