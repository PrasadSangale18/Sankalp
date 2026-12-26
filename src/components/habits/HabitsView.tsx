import React, { useState, useMemo, useEffect } from 'react';
import { 
  Flame, 
  Plus, 
  Sparkles, 
  Trash2, 
  X,
  Shield,
  Zap,
  Check,
  ChevronDown,
  ChevronUp,
  Calendar,
  Anchor,
  Edit2,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Sunrise,
  Sun,
  Moon,
  Layers,
  AlertCircle
} from 'lucide-react';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';
import { soundEngine } from '../../utils/soundEngine';
import { hapticSuccess } from '../../utils/haptics';
import type { Item, PillarId } from '../../types';
import { PILLARS } from '../../theme/tokens';

export type RoutinePhase = 'morning' | 'afternoon' | 'evening' | 'anytime';

const ROUTINE_CONFIG: Record<RoutinePhase, { label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; color: string; bg: string; border: string; sub: string }> = {
  morning: {
    label: 'Morning Priming',
    icon: Sunrise,
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/25',
    sub: 'Early morning momentum rituals & nervous system setup'
  },
  afternoon: {
    label: 'Midday Focus',
    icon: Sun,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/25',
    sub: 'Workday posture resets, hydration & relational check-ins'
  },
  evening: {
    label: 'Evening Wind-Down',
    icon: Moon,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/25',
    sub: 'Financial audits, shutdown rituals & parasympathetic calm'
  },
  anytime: {
    label: 'Anytime Rituals',
    icon: Zap,
    color: 'text-[var(--accent-ink)]',
    bg: 'bg-[var(--accent-soft)]',
    border: 'border-[var(--accent-border)]',
    sub: 'Micro-habits stacked onto recurring context switches'
  }
};

const PILLAR_DEFAULTS: Record<string, string> = {
  physical: 'Drink 1 glass of water or 2-min mobility stretch',
  mental: 'Read 1 paragraph or jot 1 thought',
  relational: 'Send a 10s check-in text',
  spiritual: 'Take 3 deep conscious breaths',
  financial: 'Glance at account balance for 30s'
};

const STARTER_HABITS: Array<{
  title: string;
  pillar: PillarId;
  habitAnchor: string;
  elasticMinimum: string;
  routine: RoutinePhase;
}> = [
  {
    title: 'Morning Hydration & 5-Min Stretch',
    pillar: 'physical',
    habitAnchor: 'Immediately after getting out of bed',
    elasticMinimum: 'Drink 1 glass of water and 1 stretch',
    routine: 'morning'
  },
  {
    title: 'Read 10 Pages or Deep Reflection',
    pillar: 'mental',
    habitAnchor: 'During morning coffee or tea transition',
    elasticMinimum: 'Read 1 paragraph or capture 1 insight',
    routine: 'morning'
  },
  {
    title: '3-Minute Mindful Stillness & Breath',
    pillar: 'spiritual',
    habitAnchor: 'Before opening laptop for work',
    elasticMinimum: 'Take 3 slow conscious deep breaths',
    routine: 'morning'
  },
  {
    title: 'Thoughtful Check-in Note',
    pillar: 'relational',
    habitAnchor: 'Midday lunch transition',
    elasticMinimum: 'Send 1 appreciative 10-second message',
    routine: 'afternoon'
  },
  {
    title: 'Review Daily Expenses & Account Balance',
    pillar: 'financial',
    habitAnchor: 'Evening wind-down routine',
    elasticMinimum: 'Glance at bank balance & log 1 expense',
    routine: 'evening'
  }
];

const ANCHOR_SUGGESTIONS = [
  'Immediately after getting out of bed',
  'During morning coffee or tea transition',
  'Before opening laptop for work',
  'Midday lunch transition',
  'After completing daily work shutdown',
  'Evening wind-down routine',
  'Right before turning off bedroom light'
];

export const detectRoutinePhase = (habit: Item): RoutinePhase => {
  if (habit.tags) {
    if (habit.tags.includes('routine:morning')) return 'morning';
    if (habit.tags.includes('routine:afternoon')) return 'afternoon';
    if (habit.tags.includes('routine:evening')) return 'evening';
    if (habit.tags.includes('routine:anytime')) return 'anytime';
  }
  const anchor = (habit.habitAnchor || '').toLowerCase();
  const title = (habit.title || '').toLowerCase();
  const combined = `${anchor} ${title}`;

  if (/morning|bed\b|wake|coffee|tea|am\b|dawn|breakfast|sunrise/.test(combined)) {
    return 'morning';
  }
  if (/afternoon|midday|lunch|work\b|desk|focus|pm\b|walk/.test(combined)) {
    return 'afternoon';
  }
  if (/evening|night|dinner|sleep|shutdown|wind-down|dusk|bedtime/.test(combined)) {
    return 'evening';
  }
  return 'anytime';
};

export const HabitsView: React.FC = () => {
  const { items, addItem, updateItem, trashItem } = useStore();
  const { addToast } = useToast();

  const [filterPillar, setFilterPillar] = useState<string>('all');
  const [orgMode, setOrgMode] = useState<'routine' | 'all'>('routine');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Item | null>(null);
  const [showHeatmaps, setShowHeatmaps] = useState(false);

  // 2-Minute Emergency Timer Modal
  const [activeTimerHabit, setActiveTimerHabit] = useState<Item | null>(null);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(120);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Form states for Add/Edit Modal
  const [formTitle, setFormTitle] = useState('');
  const [formAnchor, setFormAnchor] = useState('');
  const [formElasticMin, setFormElasticMin] = useState('');
  const [formPillar, setFormPillar] = useState<PillarId>('physical');
  const [formRoutine, setFormRoutine] = useState<RoutinePhase>('morning');

  // Local YYYY-MM-DD helper (avoids UTC midnight rollover bug)
  const toLocalDateStr = (d: Date) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // Dates helpers
  const todayStr = useMemo(() => toLocalDateStr(new Date()), []);

  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return toLocalDateStr(d);
  }, []);

  const dayBeforeStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 2);
    return toLocalDateStr(d);
  }, []);

  // Last 7 days for the interactive week strip
  const last7Days = useMemo(() => {
    const days: { dateStr: string; dayName: string; dayNum: number; isToday: boolean }[] = [];
    const today = new Date();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = toLocalDateStr(d);
      days.push({
        dateStr,
        dayName: i === 0 ? 'Today' : dayNames[d.getDay()],
        dayNum: d.getDate(),
        isToday: i === 0
      });
    }
    return days;
  }, []);

  // Last 60 days for consistency heatmap
  const dateRange60 = useMemo(() => {
    const dates: string[] = [];
    const today = new Date();
    for (let i = 59; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      dates.push(toLocalDateStr(d));
    }
    return dates;
  }, []);

  // Today's Pulse for Elastic Mode detection
  const todayPulse = useMemo(() => {
    return items.find(i => 
      i.type === 'journal' && 
      !i.deletedAt && 
      i.title === `Pulse-${todayStr}`
    );
  }, [items, todayStr]);

  const isLowEnergy = (todayPulse?.energyRating || 3) <= 2;

  // Filter habit items from Dexie
  const habits = useMemo(() => {
    return items.filter(i => 
      i.type === 'habit' && 
      !i.deletedAt && 
      !i.isArchived &&
      (filterPillar === 'all' || i.pillar === filterPillar)
    );
  }, [items, filterPillar]);

  // All active habits count
  const allHabitsCount = useMemo(() => {
    return items.filter(i => i.type === 'habit' && !i.deletedAt && !i.isArchived).length;
  }, [items]);

  // Count habits per pillar (canonical 5 pillars kept distinct)
  const habitCountsByPillar = useMemo(() => {
    const counts: Record<string, number> = { all: allHabitsCount };
    PILLARS.forEach(p => {
      counts[p.id] = items.filter(
        i =>
          i.type === 'habit' &&
          !i.deletedAt &&
          !i.isArchived &&
          i.pillar === p.id
      ).length;
    });
    return counts;
  }, [items, allHabitsCount]);

  const lapsedHabits = useMemo(() => {
    return habits.filter(h => !h.habitHistory?.[yesterdayStr] && !h.habitHistory?.[dayBeforeStr] && (h.habitStreak || 0) > 0);
  }, [habits, yesterdayStr, dayBeforeStr]);

  const isTwoDayLapse = (h: Item) => {
    return !h.habitHistory?.[yesterdayStr] && !h.habitHistory?.[dayBeforeStr] && (h.habitStreak || 0) > 0;
  };

  const lapsedHabitsCount = lapsedHabits.length;

  // Recalculate streak backwards from today
  const calculateStreak = (history: Record<string, boolean>) => {
    let streak = 0;
    const checkDate = new Date();
    while (true) {
      const dStr = checkDate.toISOString().split('T')[0];
      if (history[dStr]) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // If today isn't checked yet, don't break streak if yesterday was done
        if (dStr === todayStr) {
          checkDate.setDate(checkDate.getDate() - 1);
          continue;
        }
        break;
      }
    }
    return streak;
  };

  // Handle toggling habit completion for a specific date
  const handleToggleHabit = async (habit: Item, date: string) => {
    const history = { ...(habit.habitHistory || {}) };
    const elasticMap = { ...(habit.elasticDays || {}) };
    const currentlyDone = Boolean(history[date]);

    if (currentlyDone) {
      delete history[date];
      delete elasticMap[date];
    } else {
      history[date] = true;
      delete elasticMap[date]; // Normal full completion
    }

    const streak = calculateStreak(history);

    await updateItem(habit.id, {
      habitHistory: history,
      elasticDays: elasticMap,
      habitStreak: streak
    });

    if (!currentlyDone) {
      soundEngine.playStreak();
      hapticSuccess();
      addToast('Habit Anchor Locked!', `"${habit.title}" streak: ${streak} days!`, 'success');
    }
  };

  // Handle toggling emergency minimum completion for a date
  const handleToggleElastic = async (habit: Item, date: string) => {
    const history = { ...(habit.habitHistory || {}) };
    const elasticMap = { ...(habit.elasticDays || {}) };
    const currentlyDone = Boolean(history[date]);

    if (currentlyDone && elasticMap[date]) {
      delete history[date];
      delete elasticMap[date];
    } else {
      history[date] = true;
      elasticMap[date] = true;
    }

    const streak = calculateStreak(history);

    await updateItem(habit.id, {
      habitHistory: history,
      elasticDays: elasticMap,
      habitStreak: streak
    });

    if (!currentlyDone || !elasticMap[date]) {
      soundEngine.playStreak();
      hapticSuccess();
      addToast('Elastic Minimum Preserved!', `Never zero for "${habit.title}"!`, 'success');
    }
  };

  // 1-Click Shield All Lapsed with 2-Minute Minimum
  const handleShieldAllLapsed = async () => {
    const toShield = habits.filter(h => isTwoDayLapse(h) && !h.habitHistory?.[todayStr]);
    for (const h of toShield) {
      await handleToggleElastic(h, todayStr);
    }
  };

  // Timer Effect
  const activeTimerHabitRef = React.useRef(activeTimerHabit);
  const handleToggleElasticRef = React.useRef(handleToggleElastic);

  useEffect(() => {
    activeTimerHabitRef.current = activeTimerHabit;
    handleToggleElasticRef.current = handleToggleElastic;
  });

  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setTimerSecondsLeft(prev => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          if (activeTimerHabitRef.current) {
            void handleToggleElasticRef.current(activeTimerHabitRef.current, todayStr);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning, todayStr]);

  const handleOpenTimer = (habit: Item) => {
    setActiveTimerHabit(habit);
    setTimerSecondsLeft(120);
    setIsTimerRunning(true);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Open Create Modal
  const openCreateModal = () => {
    setEditingHabit(null);
    setFormTitle('');
    setFormAnchor('');
    setFormElasticMin('');
    setFormPillar('physical');
    setFormRoutine('morning');
    setShowAddModal(true);
  };

  // Open Edit Modal
  const openEditModal = (habit: Item) => {
    setEditingHabit(habit);
    setFormTitle(habit.title);
    setFormAnchor(habit.habitAnchor || '');
    setFormElasticMin(habit.elasticMinimum || '');
    setFormPillar(habit.pillar || 'physical');
    setFormRoutine(detectRoutinePhase(habit));
    setShowAddModal(true);
  };

  const handleSaveHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (editingHabit) {
      const updatedTags = (editingHabit.tags || []).filter(t => !t.startsWith('routine:'));
      updatedTags.push(`routine:${formRoutine}`);

      await updateItem(editingHabit.id, {
        title: formTitle.trim(),
        habitAnchor: formAnchor.trim() || 'Daily Routine',
        elasticMinimum: formElasticMin.trim() || undefined,
        pillar: formPillar,
        tags: updatedTags
      });
    } else {
      await addItem({
        title: formTitle.trim(),
        type: 'habit',
        pillar: formPillar,
        habitAnchor: formAnchor.trim() || 'Daily Routine',
        elasticMinimum: formElasticMin.trim() || undefined,
        habitStreak: 0,
        habitHistory: {},
        elasticDays: {},
        tags: [`routine:${formRoutine}`]
      });
    }

    setShowAddModal(false);
    setEditingHabit(null);
  };

  // Adopt 5-Pillar Routine Stack
  const handleAdoptStarterRoutine = async () => {
    for (const habit of STARTER_HABITS) {
      const exists = items.some(
        i => i.type === 'habit' && !i.deletedAt && i.title.toLowerCase() === habit.title.toLowerCase()
      );
      if (!exists) {
        await addItem({
          title: habit.title,
          type: 'habit',
          pillar: habit.pillar,
          habitAnchor: habit.habitAnchor,
          elasticMinimum: habit.elasticMinimum,
          habitStreak: 0,
          habitHistory: {},
          elasticDays: {},
          tags: [`routine:${habit.routine}`]
        });
      }
    }
  };

  // Telemetry Stats
  const totalCompletedToday = useMemo(() => {
    return habits.filter(h => h.habitHistory?.[todayStr]).length;
  }, [habits, todayStr]);

  const maxStreak = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map(h => h.habitStreak || 0), 0);
  }, [habits]);

  const completionPercent = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.round((totalCompletedToday / habits.length) * 100);
  }, [habits.length, totalCompletedToday]);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
  }, []);

  // Group habits by Routine Window
  const habitsByRoutine = useMemo(() => {
    const groups: Record<RoutinePhase, Item[]> = {
      morning: [],
      afternoon: [],
      evening: [],
      anytime: []
    };
    habits.forEach(h => {
      const phase = detectRoutinePhase(h);
      groups[phase].push(h);
    });
    return groups;
  }, [habits]);

  return (
    <div className="flex flex-col gap-6 w-full pb-20 animate-fade-in">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="text-label px-3 py-1 rounded-full border flex items-center gap-1.5"
              style={{
                background: 'var(--accent-bg)',
                color: 'var(--accent-ink)',
                borderColor: 'var(--accent-border)',
              }}
            >
              <Shield className="w-3.5 h-3.5" />
              Identity-Based Habit Engine
            </span>
          </div>
          <h1 className="page-title mt-2.5 flex items-center gap-2.5">
            <Flame className="w-7 h-7" style={{ color: 'var(--accent-ink)' }} />
            Habits &amp; Daily Routines
          </h1>
          <p className="text-secondary mt-1 max-w-2xl">
            Stack micro-habits onto daily circadian anchors with 7-day consistency tracking and 2-minute emergency streak shields.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button
            type="button"
            onClick={handleAdoptStarterRoutine}
            className="px-3.5 py-2 rounded-xl border type-button flex items-center gap-1.5 transition-all cursor-pointer shadow-xs hover:opacity-90"
            style={{
              background: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-default)',
            }}
            title="Install recommended atomic habits across all 5 life pillars"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent-ink)' }} />
            Adopt Starter Stack
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl type-button flex items-center gap-1.5 shadow-sm transition-all cursor-pointer hover:opacity-95 active:scale-95"
            style={{
              background: 'var(--accent-primary)',
              color: 'var(--accent-text)',
            }}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            New Habit
          </button>
        </div>
      </div>

      {/* 2. Daily Momentum & Celebration Hero Card */}
      <div
        className="p-6 rounded-3xl border shadow-[var(--shadow-sm)] flex flex-col md:flex-row md:items-center justify-between gap-6"
        style={{
          background: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono font-semibold text-[var(--text-primary)] uppercase tracking-tight">
                {todayFormatted}
              </span>
              <span
                className="text-xs font-mono px-2.5 py-0.5 rounded-full font-semibold border tabular-nums"
                style={{
                  background: 'var(--accent-bg)',
                  color: 'var(--accent-ink)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                {totalCompletedToday} of {habits.length} Complete
              </span>
            </div>
            <span className="text-sm font-mono font-bold tabular-nums" style={{ color: 'var(--accent-ink)' }}>
              {completionPercent}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-2.5 w-full rounded-full overflow-hidden p-0.5" style={{ background: 'var(--bg-surface-elevated)' }}>
            <div 
              className="h-full transition-all duration-700 ease-out rounded-full"
              style={{ width: `${completionPercent}%`, background: 'var(--accent-primary)' }}
            />
          </div>

          {/* Motivational cue */}
          {completionPercent === 100 && habits.length > 0 ? (
            <div className="flex items-center gap-2 text-xs font-bold ui-badge-accent px-3 py-1.5 rounded-xl">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>All daily anchors locked in! 🎉 You reinforced your core identity today.</span>
            </div>
          ) : (
            <p className="text-xs text-[var(--text-secondary)] italic">
              "Never miss twice. If life gets hectic, complete your 2-minute emergency minimum to keep the streak unbroken."
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0 self-end md:self-auto">
          {/* Top Streak Flame badge */}
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl ui-badge-accent shadow-xs">
            <Flame className="w-5 h-5 fill-current" />
            <div>
              <span className="text-[10px] font-mono block uppercase font-bold opacity-80">Top Streak</span>
              <span className="text-lg font-black font-mono leading-none">{maxStreak}d</span>
            </div>
          </div>

          {/* Heatmap Toggle */}
          <button
            type="button"
            onClick={() => setShowHeatmaps(!showHeatmaps)}
            className="p-3 rounded-2xl border border-[var(--border-default)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title={showHeatmaps ? "Hide 60-day visual heatmaps" : "Show 60-day visual heatmaps"}
          >
            <Calendar className="w-4 h-4 ui-icon-accent" />
            <span className="hidden sm:inline font-semibold">60D Heatmap</span>
            {showHeatmaps ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 3. Consolidated Empowering "Streak Guardian" Alert */}
      {(lapsedHabitsCount > 0 || isLowEnergy) && (
        <div className="p-4 sm:p-5 rounded-3xl sankalp-focus-banner text-[var(--text-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--shadow-sm)] animate-fade-in">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl ui-badge-accent flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm text-[var(--text-primary)]">
                  {lapsedHabitsCount > 0 
                    ? `Streak Guardian: ${lapsedHabitsCount} habit${lapsedHabitsCount > 1 ? 's' : ''} at risk`
                    : 'Low Energy Mode: Elastic Fallbacks Active'}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full ui-badge-accent font-bold">
                  Identity Shield
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {lapsedHabitsCount > 0
                  ? "2-day lapse detected. Don't let guilt break your momentum — complete the 2-minute baseline today to save the chain!"
                  : `Energy pulse is ${todayPulse?.energyRating || 2}/5. 2-minute emergency baselines are highlighted to prevent burnout.`}
              </p>
            </div>
          </div>

          {lapsedHabitsCount > 0 && (
            <button
              type="button"
              onClick={handleShieldAllLapsed}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-mono font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-md shadow-violet-500/25 cursor-pointer transition-all self-start sm:self-auto hover:scale-[1.02]"
              title="Save all at-risk habits today using their 2-minute emergency fallback"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              Shield All ({lapsedHabitsCount})
            </button>
          )}
        </div>
      )}

      {/* 4. Dual View Controls: Routine Stacking vs All in One Pillars */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {/* Cirrus Segmented Pill Capsule for Pillars */}
        <div className="flex items-center overflow-x-auto py-1 px-0.5 [scrollbar-width:none]">
          <div className="inline-flex items-center p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-[var(--shadow-sm)] gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setFilterPillar('all')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                filterPillar === 'all'
                  ? 'sankalp-btn-primary font-bold shadow-sm scale-[1.02]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] font-semibold'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All in One</span>
              <span className="text-[10px] opacity-80 font-mono">({habitCountsByPillar.all})</span>
            </button>
            {PILLARS.map(p => {
              const isActive = filterPillar === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFilterPillar(p.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'sankalp-btn-primary font-bold shadow-sm scale-[1.02]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] font-semibold'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                  <span>{p.name}</span>
                  <span className="text-[10px] opacity-80 font-mono">({habitCountsByPillar[p.id] || 0})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* View Mode Toggle: By Routine Time vs Flat List */}
        <div className="inline-flex items-center p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)] self-start sm:self-auto gap-1 shadow-xs shrink-0">
          <button
            type="button"
            onClick={() => setOrgMode('routine')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              orgMode === 'routine'
                ? 'ui-badge-accent font-bold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sunrise className="w-3.5 h-3.5" />
            <span>By Routine Time</span>
          </button>
          <button
            type="button"
            onClick={() => setOrgMode('all')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              orgMode === 'all'
                ? 'ui-badge-accent font-bold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Unified View</span>
          </button>
        </div>
      </div>

      {/* 5. Habit Cards Display */}
      {habits.length === 0 ? (
        /* Empty State */
        <div className="p-8 sm:p-14 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col items-center justify-center text-center gap-6 shadow-[var(--shadow-sm)]">
          <div className="w-16 h-16 rounded-3xl ui-badge-accent flex items-center justify-center">
            <Flame className="w-8 h-8 fill-current" />
          </div>

          <div className="max-w-md space-y-2">
            <h3 className="text-xl font-black text-[var(--text-primary)]">
              Build Your 5-Pillar Daily Routine
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed font-medium">
              In <em>Atomic Habits</em>, James Clear emphasizes identity-based micro-actions anchored to existing rituals. 
              Adopt the starter stack or create your own custom micro-habit.
            </p>
          </div>

          {/* 5 Starter Cards Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-3xl text-left my-2">
            {STARTER_HABITS.map(h => {
              const p = PILLARS.find(pill => pill.id === h.pillar);
              return (
                <div 
                  key={h.title}
                  className="p-4 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <span 
                      className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase border"
                      style={{ 
                        color: p?.color, 
                        backgroundColor: `${p?.color}15`,
                        borderColor: `${p?.color}30` 
                      }}
                    >
                      {p?.name}
                    </span>
                    <div className="text-xs font-bold text-[var(--text-primary)] mt-2">
                      {h.title}
                    </div>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">Anchor:</span> {h.habitAnchor}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-center pt-2">
            <button
              type="button"
              onClick={handleAdoptStarterRoutine}
              className="px-5 py-2.5 rounded-xl sankalp-btn-primary font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer hover:scale-[1.02]"
            >
              <Sparkles className="w-4 h-4" />
              Adopt 5-Pillar Routine Stack
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] text-xs font-semibold transition-all cursor-pointer border border-[var(--border-default)]"
            >
              Add Custom Habit
            </button>
          </div>
        </div>
      ) : orgMode === 'routine' ? (
        /* Organized by Routine Time of Day */
        <div className="space-y-8">
          {(['morning', 'afternoon', 'evening', 'anytime'] as RoutinePhase[]).map(phaseKey => {
            const phaseHabits = habitsByRoutine[phaseKey];
            if (phaseHabits.length === 0) return null;

            const config = ROUTINE_CONFIG[phaseKey];
            const Icon = config.icon;
            const completedCount = phaseHabits.filter(h => h.habitHistory?.[todayStr]).length;

            return (
              <div key={phaseKey} className="space-y-4">
                {/* Routine Window Header */}
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border-default)]">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl ${config.bg} ${config.color} flex items-center justify-center border ${config.border}`}>
                      <Icon className="w-4 h-4" strokeWidth={2.2} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm sm:text-base font-black text-[var(--text-primary)]">
                          {config.label}
                        </h2>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ui-badge-accent">
                          {completedCount}/{phaseHabits.length}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] font-medium hidden sm:block">
                        {config.sub}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Habit Cards in this Window */}
                <div className="grid grid-cols-1 gap-4">
                  {phaseHabits.map(habit => renderHabitCard(habit))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Flat / All in One List */
        <div className="flex flex-col gap-4">
          {habits.map(habit => renderHabitCard(habit))}
        </div>
      )}

      {/* 6. Add / Edit Habit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="habit-modal-title"
            className="relative w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-3xl p-5 sm:p-7 shadow-2xl flex flex-col gap-5 text-[var(--text-primary)] animate-fade-in max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-3.5">
              <h3 id="habit-modal-title" className="text-base sm:text-lg font-black flex items-center gap-2 text-[var(--text-primary)]">
                <Flame className="w-5 h-5 text-[var(--accent-ink)]" />
                {editingHabit ? 'Edit Habit & Routine' : 'New Atomic Habit'}
              </h3>
              <button 
                type="button"
                aria-label="Close habit modal"
                onClick={() => setShowAddModal(false)} 
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] p-1.5 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveHabit} className="flex flex-col gap-4">
              <div>
                <label className="text-[11px] font-mono text-[var(--text-secondary)] uppercase font-bold tracking-tight">
                  Habit Title
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="e.g. 20-Minute Core Workout & Hydration"
                  className="w-full bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] mt-1.5 font-medium"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-[var(--text-secondary)] uppercase font-bold tracking-tight flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Anchor className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                    Anchor Routine Cue (When & Where)
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] font-normal">BJ Fogg Tiny Habits</span>
                </label>
                <input
                  type="text"
                  value={formAnchor}
                  onChange={e => setFormAnchor(e.target.value)}
                  placeholder="e.g. After I pour my morning coffee..."
                  className="w-full bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] mt-1.5 font-medium"
                />

                {/* Anchor suggestion chips */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {ANCHOR_SUGGESTIONS.slice(0, 4).map(sug => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setFormAnchor(sug)}
                      className="text-[10px] font-mono px-2 py-1 rounded-lg bg-[var(--bg-surface-elevated)] hover:border-[var(--accent-primary)] text-[var(--accent-ink)] transition-colors cursor-pointer border border-[var(--border-default)]"
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-violet-600 dark:text-violet-400 uppercase font-bold tracking-tight flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Emergency Minimum (2-Minute Fallback)
                </label>
                <input
                  type="text"
                  value={formElasticMin}
                  onChange={e => setFormElasticMin(e.target.value)}
                  placeholder={`e.g. ${PILLAR_DEFAULTS[formPillar] || '5 pushups or 1 page reading'}`}
                  className="w-full bg-[var(--bg-surface-elevated)] border border-violet-400/40 dark:border-violet-500/35 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-violet-500 mt-1.5 font-medium"
                />
                <p className="text-[11px] text-[var(--text-secondary)] mt-1 italic">
                  When exhausted or traveling, doing this 2-minute baseline keeps your identity streak unbroken.
                </p>
              </div>

              {/* Routine Phase Selection */}
              <div>
                <label className="text-[11px] font-mono text-[var(--text-secondary)] uppercase font-bold tracking-tight">
                  Routine Window
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-1.5">
                  {(['morning', 'afternoon', 'evening', 'anytime'] as RoutinePhase[]).map(phase => {
                    const cfg = ROUTINE_CONFIG[phase];
                    const PhaseIcon = cfg.icon;
                    const isSelected = formRoutine === phase;
                    return (
                      <button
                        key={phase}
                        type="button"
                        onClick={() => setFormRoutine(phase)}
                        className={`p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-bold border-transparent shadow-xs'
                            : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <PhaseIcon className="w-3.5 h-3.5" />
                        <span>{cfg.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Life Pillar Selection */}
              <div>
                <label className="text-[11px] font-mono text-[var(--text-secondary)] uppercase font-bold tracking-tight">
                  Life Pillar
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-1.5">
                  {PILLARS.map(p => {
                    const isSelected = formPillar === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setFormPillar(p.id)}
                        className={`p-2 rounded-xl text-xs font-mono transition-all text-center border cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-bold border-transparent shadow-xs'
                            : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full inline-block mr-1" style={{ backgroundColor: p.color }} />
                        <span>{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer border border-[var(--border-default)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl sankalp-btn-primary text-xs font-bold transition-all cursor-pointer"
                >
                  {editingHabit ? 'Save Changes' : 'Create Habit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Interactive 2-Minute Emergency Timer Modal */}
      {activeTimerHabit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="habit-timer-modal-title"
            className="relative w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col items-center text-center gap-5 text-[var(--text-primary)] animate-fade-in"
          >
            <button
              type="button"
              aria-label="Close 2-minute timer"
              onClick={() => {
                setActiveTimerHabit(null);
                setIsTimerRunning(false);
              }}
              className="absolute top-4 right-4 min-w-[36px] min-h-[36px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] p-1.5 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 rounded-2xl bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center border border-violet-500/30 shadow-inner">
              <Zap className="w-7 h-7 fill-current" />
            </div>

            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 px-2.5 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/25">
                2-Minute Emergency Minimum
              </span>
              <h3 id="habit-timer-modal-title" className="text-base font-black text-[var(--text-primary)] mt-2">
                {activeTimerHabit.title}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 italic max-w-xs font-medium">
                "{activeTimerHabit.elasticMinimum || PILLAR_DEFAULTS[activeTimerHabit.pillar || 'mental'] || '2-min Baseline'}"
              </p>
            </div>

            {/* Big Countdown Clock */}
            <div className="text-5xl font-mono font-black text-[var(--text-primary)] tracking-wider my-2">
              {formatTimer(timerSecondsLeft)}
            </div>

            {/* Timer Controls */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-md shadow-violet-500/25 transition-all cursor-pointer"
              >
                {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isTimerRunning ? 'Pause' : 'Start Timer'}</span>
              </button>

              <button
                type="button"
                aria-label="Reset timer to 2 minutes"
                onClick={() => setTimerSecondsLeft(120)}
                className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                title="Reset to 2:00"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Complete Button */}
            <button
              type="button"
              onClick={() => {
                handleToggleElastic(activeTimerHabit, todayStr);
                setActiveTimerHabit(null);
                setIsTimerRunning(false);
              }}
              className="w-full py-2.5 rounded-xl sankalp-btn-primary font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>Done! Save Today's Streak</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Helper renderer for a single Habit Card
  function renderHabitCard(habit: Item) {
    const isDoneToday = Boolean(habit.habitHistory?.[todayStr]);
    const isElasticToday = Boolean(habit.elasticDays?.[todayStr]);
    const pillarObj = PILLARS.find(p => p.id === habit.pillar);
    const routinePhase = detectRoutinePhase(habit);
    const routineConfig = ROUTINE_CONFIG[routinePhase];
    const RoutineIcon = routineConfig.icon;
    const hasLapseRisk = isTwoDayLapse(habit);

    return (
      <div
        key={habit.id}
        className="p-4 sm:p-6 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-xs hover:shadow-md transition-all flex flex-col gap-4 group"
      >
        {/* Top Row: Tactile Checkbox, Title, Badges & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="flex items-start sm:items-center gap-3.5">
            {/* Primary Checkoff Circle */}
            <button
              type="button"
              aria-label={isDoneToday ? `Undo ${habit.title} for today` : `Complete ${habit.title} for today`}
              onClick={() => handleToggleHabit(habit, todayStr)}
              className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all shrink-0 mt-0.5 sm:mt-0 cursor-pointer ${
                isDoneToday
                  ? isElasticToday
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-500/25 scale-105'
                    : 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-sm scale-105'
                  : 'border-2 border-[var(--border-strong)] hover:border-[var(--accent-primary)] text-transparent hover:scale-105'
              }`}
              title={
                isDoneToday 
                  ? (isElasticToday ? 'Saved with 2-min minimum today (Click to undo)' : 'Completed today! (Click to undo)') 
                  : 'Check off for today'
              }
            >
              {isDoneToday && isElasticToday ? (
                <Zap className="w-5 h-5 fill-current" />
              ) : (
                <Check className="w-5 h-5 stroke-[3]" />
              )}
            </button>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className={`text-sm sm:text-base font-bold transition-all ${
                  isDoneToday ? 'text-[var(--text-secondary)] line-through opacity-85' : 'text-[var(--text-primary)]'
                }`}>
                  {habit.title}
                </h3>

                {/* Pillar Badge */}
                {pillarObj && (
                  <span 
                    className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border"
                    style={{ 
                      color: pillarObj.color, 
                      backgroundColor: `${pillarObj.color}15`,
                      borderColor: `${pillarObj.color}30`
                    }}
                  >
                    {pillarObj.name}
                  </span>
                )}

                {/* Routine Window Tag */}
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border ${routineConfig.bg} ${routineConfig.color} ${routineConfig.border}`}>
                  <RoutineIcon className="w-3 h-3" />
                  <span>{routineConfig.label.split(' ')[0]}</span>
                </span>

                {/* 2-Min Saved Badge */}
                {isElasticToday && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30 flex items-center gap-1 font-bold">
                    <Zap className="w-3 h-3 fill-current" /> 2-Min Save
                  </span>
                )}

                {/* 2-Day Lapse Risk Badge */}
                {hasLapseRisk && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40 flex items-center gap-1 font-bold animate-pulse">
                    <AlertCircle className="w-3 h-3 text-cyan-500" /> 2d Lapse Alert
                  </span>
                )}
              </div>

              {/* Anchor Trigger Cue Highlight */}
              <div className="text-xs text-[var(--text-secondary)] mt-1.5 flex items-center gap-1.5 flex-wrap">
                <span className="flex items-center gap-1 text-[var(--accent-ink)] font-semibold">
                  <Anchor className="w-3 h-3 shrink-0" />
                  <span>Cue:</span>
                </span>
                <span className="italic text-[var(--text-primary)] font-medium">
                  "{habit.habitAnchor || 'Daily routine trigger'}"
                </span>
              </div>
            </div>
          </div>

          {/* Right Actions & Streak Counter */}
          <div className="flex items-center gap-2 sm:gap-2.5 self-end sm:self-auto flex-wrap">
            {/* Streak Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl ui-badge-accent font-mono text-xs font-bold shadow-xs">
              <Flame className="w-4 h-4 fill-current" />
              <span>{habit.habitStreak || 0}d streak</span>
            </div>

            {/* Edit Button */}
            <button
              type="button"
              aria-label={`Edit ${habit.title}`}
              onClick={() => openEditModal(habit)}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--accent-ink)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
              title="Edit habit details"
            >
              <Edit2 className="w-4 h-4" />
            </button>

            {/* Delete Button */}
            <button
              type="button"
              aria-label={`Delete ${habit.title}`}
              onClick={() => trashItem(habit.id)}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
              title="Delete Habit"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Middle Row: Emergency 2-Minute Fallback Action & Timer Trigger */}
        <div className="p-3 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-tight text-violet-600 dark:text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md border border-violet-500/25 shrink-0 flex items-center gap-1">
              <Zap className="w-3 h-3 fill-current" /> 2-Min Fallback
            </span>
            <span className="text-xs text-[var(--text-primary)] font-medium truncate">
              {habit.elasticMinimum || PILLAR_DEFAULTS[habit.pillar || 'mental'] || '2-min Baseline'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            {/* 2-Min Timer Button */}
            <button
              type="button"
              onClick={() => handleOpenTimer(habit)}
              className="px-2.5 py-1.5 min-h-[32px] rounded-xl bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] text-[11px] font-mono font-semibold flex items-center gap-1 transition-colors cursor-pointer shadow-xs"
              title="Launch 2-Minute Countdown Timer"
            >
              <Clock className="w-3.5 h-3.5 text-violet-500" />
              <span>Timer</span>
            </button>

            {/* Quick 1-Click Fallback Check */}
            <button
              type="button"
              onClick={() => handleToggleElastic(habit, todayStr)}
              className={`px-3 py-1.5 min-h-[32px] rounded-xl text-[11px] font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                habit.elasticDays?.[todayStr]
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 border border-violet-500/30'
              }`}
              title="Mark 2-minute emergency fallback to protect streak today"
            >
              <Zap className="w-3 h-3 fill-current" />
              <span>{habit.elasticDays?.[todayStr] ? 'Shielded' : 'Quick Shield'}</span>
            </button>
          </div>
        </div>

        {/* Last 7 Days Interactive Strip */}
        <div className="pt-2 border-t border-[var(--border-default)] flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]">
            <span className="font-bold uppercase tracking-wider text-[10px]">
              Last 7 Days (Tap any day to toggle)
            </span>
            <span className="font-medium">
              {isDoneToday 
                ? (isElasticToday ? '⚡ Saved via 2-Min Minimum' : '✓ Completed Full Habit') 
                : '○ Pending Today'}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {last7Days.map(day => {
              const done = Boolean(habit.habitHistory?.[day.dateStr]);
              const isElastic = Boolean(habit.elasticDays?.[day.dateStr]);

              return (
                <button
                  key={day.dateStr}
                  type="button"
                  onClick={() => handleToggleHabit(habit, day.dateStr)}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all border cursor-pointer ${
                    done && isElastic
                      ? 'bg-violet-600 text-white border-violet-500 font-bold shadow-xs'
                      : done
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent font-bold shadow-xs'
                      : day.isToday
                      ? 'ui-badge-accent font-bold ring-2 ring-[var(--border-focus)]'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                  title={`${day.dateStr}: ${done ? (isElastic ? 'Saved via 2-min fallback' : 'Completed') : 'Not completed'}`}
                >
                  <span className="text-[10px] font-mono uppercase tracking-tight">
                    {day.dayName}
                  </span>
                  <span className="text-xs font-mono font-bold mt-0.5">
                    {day.dayNum}
                  </span>
                  <div className="mt-1">
                    {done ? (
                      isElastic ? (
                        <Zap className="w-3 h-3 fill-current" />
                      ) : (
                        <Check className="w-3 h-3 stroke-[3]" />
                      )
                    ) : (
                      <div className={`w-1.5 h-1.5 rounded-full ${day.isToday ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-strong)]'}`} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 60-Day Visual Consistency Grid (Collapsible) */}
        {showHeatmaps && (
          <div className="pt-2 border-t border-[var(--border-default)] animate-fade-in">
            <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-secondary)] mb-2">
              <span className="font-bold">60-Day Momentum Grid</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[var(--accent-primary)] inline-block" /> Full
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-violet-600 inline-block" /> 2-Min
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] inline-block" /> Missed
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-1.5 custom-scrollbar">
              {dateRange60.map(dStr => {
                const done = Boolean(habit.habitHistory?.[dStr]);
                const isElastic = Boolean(habit.elasticDays?.[dStr]);
                const isToday = dStr === todayStr;

                return (
                  <button
                    key={dStr}
                    type="button"
                    aria-label={`${dStr}: ${done ? (isElastic ? 'Saved with 2-min minimum' : 'Completed') : 'Missed'}`}
                    onClick={() => handleToggleHabit(habit, dStr)}
                    className={`w-3.5 h-3.5 rounded-xs transition-all cursor-pointer shrink-0 ${
                      done && isElastic
                        ? 'bg-violet-600 hover:bg-violet-500 border border-violet-400'
                        : done
                        ? 'bg-[var(--accent-primary)] hover:opacity-85 shadow-xs'
                        : isToday
                        ? 'bg-[var(--bg-surface-elevated)] border border-[var(--accent-primary)] hover:border-[var(--border-strong)]'
                        : 'bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] opacity-75 hover:opacity-100'
                    }`}
                    title={`${dStr}: ${done ? (isElastic ? `Saved with 2-min minimum (${habit.elasticMinimum || 'baseline'})` : 'Completed') : 'Missed'}`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }
};
