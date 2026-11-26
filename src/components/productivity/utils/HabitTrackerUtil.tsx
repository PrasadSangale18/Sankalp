import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Flame, 
  Edit2, 
  Trash2, 
  Sparkles, 
  ChevronDown, 
  ChevronUp 
} from 'lucide-react';

export interface HabitItem {
  id: string;
  name: string;
  completedDates: string[]; // YYYY-MM-DD
  createdAt: number;
  cue?: string;        // Trigger that kicks brain into automatic mode
  routine?: string;    // Action response
  reward?: string;     // Prize telling brain cycle is worth continuing
  ifThen?: string;     // "If-Then" contingency protocol
  environment?: string;// Environment adjustment
  mini?: string;       // Low-energy baseline (impossible to fail)
  plus?: string;       // Moderate target
  elite?: string;      // High-energy stretch
  tierMap?: Record<string, 'mini' | 'plus' | 'elite'>; // Date -> Tier achieved
}

type ViewMode = 'week' | 'month';

// Helper to format Date to YYYY-MM-DD using local time
const formatDateStr = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const HabitTrackerUtil: React.FC = () => {
  const [habits, setHabits] = useState<HabitItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_habits');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((h: any) => ({
            id: h.id || Date.now().toString() + Math.random(),
            name: h.name || '',
            completedDates: Array.isArray(h.completedDates) ? h.completedDates : [],
            createdAt: h.createdAt || Date.now()
          }));
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [inputHabitName, setInputHabitName] = useState('');
  const [showArchitectureBuilder, setShowArchitectureBuilder] = useState(false);
  const [habitCue, setHabitCue] = useState('');
  const [habitRoutine, setHabitRoutine] = useState('');
  const [habitReward, setHabitReward] = useState('');
  const [habitIfThen, setHabitIfThen] = useState('');
  const [habitEnv, setHabitEnv] = useState('');
  const [habitMini, setHabitMini] = useState('');
  const [habitPlus, setHabitPlus] = useState('');
  const [habitElite, setHabitElite] = useState('');
  const [showNeuroscience, setShowNeuroscience] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  // Top header button toggles
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  const todayStr = useMemo(() => formatDateStr(new Date()), []);

  // Seinfeld Strategy (The 2-Day Rule)
  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateStr(d);
  }, []);

  const seinfeldAtRiskHabits = useMemo(() => {
    return habits.filter(h => {
      const missedYesterday = !h.completedDates.includes(yesterdayStr);
      const missedToday = !h.completedDates.includes(todayStr);
      return missedYesterday && missedToday;
    });
  }, [habits, yesterdayStr, todayStr]);

  // Bruce Lee 10,000 Attempts Rule (Deliberate Practice)
  const [showBruceLeeMatrix, setShowBruceLeeMatrix] = useState(false);
  const [bruceLeeReps, setBruceLeeReps] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('sankalp_brucelee_reps');
      return saved ? parseInt(saved, 10) || 0 : 340;
    } catch {
      return 340;
    }
  });
  const [practiceSkill, setPracticeSkill] = useState('Deep Work & Flow State');
  const [practiceKeep, setPracticeKeep] = useState('Immediate 90m deep work block without checking notifications');
  const [practiceCorrect, setPracticeCorrect] = useState('Keep water bottle filled at desk to avoid mid-block distraction');

  const handleAddDeliberateReps = (count: number) => {
    const updated = Math.min(10000, bruceLeeReps + count);
    setBruceLeeReps(updated);
    try {
      localStorage.setItem('sankalp_brucelee_reps', updated.toString());
    } catch (e) {
      console.error(e);
    }
  };

  const saveHabits = (newHabits: HabitItem[]) => {
    setHabits(newHabits);
    try {
      localStorage.setItem('sankalp_util_habits', JSON.stringify(newHabits));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddHabit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputHabitName.trim()) return;
    const newHabit: HabitItem = {
      id: Date.now().toString(),
      name: inputHabitName.trim(),
      completedDates: [],
      createdAt: Date.now(),
      cue: habitCue.trim() || undefined,
      routine: habitRoutine.trim() || undefined,
      reward: habitReward.trim() || undefined,
      ifThen: habitIfThen.trim() || undefined,
      environment: habitEnv.trim() || undefined,
      mini: habitMini.trim() || undefined,
      plus: habitPlus.trim() || undefined,
      elite: habitElite.trim() || undefined
    };
    saveHabits([...habits, newHabit]);
    setInputHabitName('');
    setHabitCue('');
    setHabitRoutine('');
    setHabitReward('');
    setHabitIfThen('');
    setHabitEnv('');
    setHabitMini('');
    setHabitPlus('');
    setHabitElite('');
    setShowArchitectureBuilder(false);
  };

  const handleDeleteHabit = (id: string) => {
    saveHabits(habits.filter(h => h.id !== id));
  };

  const handleStartEdit = (habit: HabitItem) => {
    setEditingId(habit.id);
    setEditingName(habit.name);
  };

  const handleSaveEdit = (id: string) => {
    if (!editingName.trim()) {
      setEditingId(null);
      return;
    }
    const updated = habits.map(h => h.id === id ? { ...h, name: editingName.trim() } : h);
    saveHabits(updated);
    setEditingId(null);
    setEditingName('');
  };

  const toggleCheck = (habitId: string, dateStr: string) => {
    const updated = habits.map(h => {
      if (h.id !== habitId) return h;
      const isCompleted = h.completedDates.includes(dateStr);
      const newDates = isCompleted
        ? h.completedDates.filter(d => d !== dateStr)
        : [...h.completedDates, dateStr];
      return { ...h, completedDates: newDates };
    });
    saveHabits(updated);
  };

  // Calculate current streak
  const calculateStreak = (completedDates: string[]): number => {
    if (completedDates.length === 0) return 0;
    const completedSet = new Set(completedDates);
    const today = new Date();
    const tStr = formatDateStr(today);
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const yStr = formatDateStr(yesterday);

    let streak = 0;
    let pointer = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    if (completedSet.has(tStr)) {
      streak = 1;
      pointer.setDate(pointer.getDate() - 1);
    } else if (completedSet.has(yStr)) {
      streak = 1;
      pointer.setDate(pointer.getDate() - 2);
    } else {
      return 0;
    }

    while (true) {
      const dStr = formatDateStr(pointer);
      if (completedSet.has(dStr)) {
        streak++;
        pointer.setDate(pointer.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  // Calculate all-time longest streak for a single habit
  const calculateBestStreak = (completedDates: string[]): number => {
    if (completedDates.length === 0) return 0;
    const sorted = Array.from(new Set(completedDates)).sort();
    let maxStreak = 0;
    let currentRun = 0;
    let prevDate: Date | null = null;

    for (const dStr of sorted) {
      const [y, m, d] = dStr.split('-').map(Number);
      const curDate = new Date(y, m - 1, d);
      if (!prevDate) {
        currentRun = 1;
      } else {
        const diffTime = curDate.getTime() - prevDate.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          currentRun++;
        } else if (diffDays > 1) {
          currentRun = 1;
        }
      }
      if (currentRun > maxStreak) {
        maxStreak = currentRun;
      }
      prevDate = curDate;
    }
    return maxStreak;
  };

  // Best streak across all habits for the stat card
  const bestStreakAllHabits = useMemo(() => {
    if (habits.length === 0) return 0;
    return Math.max(...habits.map(h => calculateBestStreak(h.completedDates)));
  }, [habits]);

  // Completed today count
  const completedTodayCount = useMemo(() => {
    return habits.filter(h => h.completedDates.includes(todayStr)).length;
  }, [habits, todayStr]);

  // Navigation handlers
  const handlePrev = () => {
    if (viewMode === 'week') {
      const d = new Date(anchorDate);
      d.setDate(d.getDate() - 7);
      setAnchorDate(d);
    } else {
      const d = new Date(anchorDate.getFullYear(), anchorDate.getMonth() - 1, 1);
      setAnchorDate(d);
    }
  };

  const handleNext = () => {
    if (viewMode === 'week') {
      const d = new Date(anchorDate);
      d.setDate(d.getDate() + 7);
      setAnchorDate(d);
    } else {
      const d = new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 1);
      setAnchorDate(d);
    }
  };

  const handleToday = () => {
    setAnchorDate(new Date());
  };

  // Date columns generation
  const { dateColumns, dateRangeLabel } = useMemo(() => {
    if (viewMode === 'week') {
      const dayOfWeek = anchorDate.getDay();
      const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      const mon = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate() + diffToMon);
      const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);

      const cols = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
        const dStr = formatDateStr(d);
        cols.push({
          dateStr: dStr,
          dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
          dayNum: d.getDate(),
          isToday: dStr === todayStr
        });
      }

      let label = '';
      if (mon.getFullYear() === sun.getFullYear()) {
        if (mon.getMonth() === sun.getMonth()) {
          label = `${mon.toLocaleDateString('en-US', { month: 'short' })} ${mon.getDate()} – ${sun.getDate()}, ${mon.getFullYear()}`;
        } else {
          label = `${mon.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${sun.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${mon.getFullYear()}`;
        }
      } else {
        label = `${mon.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} – ${sun.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
      }

      return { dateColumns: cols, dateRangeLabel: label };
    } else {
      const year = anchorDate.getFullYear();
      const month = anchorDate.getMonth();
      const lastDay = new Date(year, month + 1, 0);
      const totalDays = lastDay.getDate();

      const cols = [];
      for (let day = 1; day <= totalDays; day++) {
        const d = new Date(year, month, day);
        const dStr = formatDateStr(d);
        cols.push({
          dateStr: dStr,
          dayName: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
          dayNum: day,
          isToday: dStr === todayStr
        });
      }

      const label = anchorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return { dateColumns: cols, dateRangeLabel: label };
    }
  }, [viewMode, anchorDate, todayStr]);


  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#141A22] p-6 overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-8 h-8 text-slate-300 shrink-0" strokeWidth={1.8} />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Habit Tracker
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Track your daily habits with a visual check-off grid. Monitor streaks, switch between weekly and monthly views, and stay consistent. All data is saved in your browser.
          </p>
        </div>

        {/* Top-right utility action icons */}
        <div className="flex items-center gap-1 text-slate-400 self-end sm:self-start">
          <button 
            type="button"
            className="p-1.5 hover:text-slate-200 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer"
            title="Split view"
          >
            <Columns2 size={16} />
          </button>
          <button 
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 hover:text-slate-200 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button 
            type="button"
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isBookmarked ? 'text-[var(--accent-ink)]' : 'hover:text-slate-200'}`}
            title="Bookmark"
          >
            <Bookmark size={16} className={isBookmarked ? 'fill-[#2E7D5B] dark:fill-[#72C68B]' : ''} />
          </button>
          <button 
            type="button"
            onClick={() => setIsStarred(!isStarred)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isStarred ? 'text-[var(--accent-ink)]' : 'hover:text-slate-200'}`}
            title="Star"
          >
            <Star size={16} className={isStarred ? 'fill-[#2E7D5B] dark:fill-[#72C68B]' : ''} />
          </button>
        </div>
      </div>

      {/* INPUT BAR */}
      <form onSubmit={handleAddHabit} className="flex items-center gap-2">
        <input
          type="text"
          value={inputHabitName}
          onChange={(e) => setInputHabitName(e.target.value)}
          placeholder="Add a new habit..."
          className="flex-1 px-4 py-2.5 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-focus)] transition-colors"
        />
        <button
          type="submit"
          disabled={!inputHabitName.trim()}
          className="px-5 py-2.5 rounded-lg sankalp-btn-primary text-sm font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          + Add
        </button>
        {/* Architecture Expander Toggle */}
        <div className="flex items-center justify-between text-xs pt-1">
          <button
            type="button"
            onClick={() => setShowArchitectureBuilder(!showArchitectureBuilder)}
            className="flex items-center gap-1.5 text-[var(--accent-ink)] hover:opacity-85 font-bold transition-colors cursor-pointer select-none"
          >
            <Sparkles size={13} />
            <span>{showArchitectureBuilder ? 'Hide 3-Pillar Habit Loop Builder' : 'Open 3-Pillar Habit Architecture (Cue • Routine • Reward • If-Then)'}</span>
            {showArchitectureBuilder ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">Atomic Habits & Behavioral Flowchart</span>
        </div>

        {/* 3-Pillar Architecture Expansion Panel */}
        {showArchitectureBuilder && (
          <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4 animate-in fade-in duration-150">
            {/* Pillar 4: Elastic Habit Tiers (Stephen Guise) */}
            <div className="p-3.5 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--status-warning)]/35 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400 uppercase tracking-wider font-mono">
                  <Flame size={13} className="text-amber-400" />
                  <span>4. Elastic Habits System (Mini • Plus • Elite)</span>
                </div>
                <span className="text-[10px] text-amber-300/80 font-mono italic">
                  "Consistency wires the brain. Intensity is optional."
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Eliminate all-or-nothing failure. Define 3 flexible levels so you can win the day regardless of your energy reserves:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[10px] text-[var(--status-success)] font-bold block mb-1">MINI (Low-Energy Baseline — Impossible to fail)</label>
                  <input
                    type="text"
                    value={habitMini}
                    onChange={(e) => setHabitMini(e.target.value)}
                    placeholder="e.g. 20 push-ups / 2 pages / 2 min stretch"
                    className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--status-success)]/35 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--status-success)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--status-info)] font-bold block mb-1">PLUS (Moderate Standard Workload)</label>
                  <input
                    type="text"
                    value={habitPlus}
                    onChange={(e) => setHabitPlus(e.target.value)}
                    placeholder="e.g. 20-minute workout / 1 full chapter"
                    className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--status-info)]/35 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--status-info)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-purple-600 dark:text-purple-400 font-bold block mb-1">ELITE (Peak High-Energy Stretch)</label>
                  <input
                    type="text"
                    value={habitElite}
                    onChange={(e) => setHabitElite(e.target.value)}
                    placeholder="e.g. 60-minute training session / 1 module"
                    className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-purple-500/35 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Pillar 1: Routine Development */}
              <div className="space-y-2 p-3 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)]">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--status-info)] uppercase tracking-wider font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-info)]" />
                  <span>1. Routine Development</span>
                </div>
                <div>
                  <label className="text-[10px] text-[var(--text-secondary)] font-medium block mb-1">Cue (Kicks brain into automatic mode)</label>
                  <input
                    type="text"
                    value={habitCue}
                    onChange={(e) => setHabitCue(e.target.value)}
                    placeholder="e.g. Put workout clothes next to bed"
                    className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-focus)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--text-secondary)] font-medium block mb-1">Reward (Prize for continuation)</label>
                  <input
                    type="text"
                    value={habitReward}
                    onChange={(e) => setHabitReward(e.target.value)}
                    placeholder="e.g. Favorite protein smoothie / episode"
                    className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-focus)]"
                  />
                </div>
              </div>

              {/* Pillar 2: Support Systems */}
              <div className="space-y-2 p-3 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)]">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--status-danger)] uppercase tracking-wider font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-danger)]" />
                  <span>2. Support Systems</span>
                </div>
                <div>
                  <label className="text-[10px] text-[var(--text-secondary)] font-medium block mb-1">Adjust Environment (Remove friction/distraction)</label>
                  <input
                    type="text"
                    value={habitEnv}
                    onChange={(e) => setHabitEnv(e.target.value)}
                    placeholder="e.g. Keep zero junk food in pantry"
                    className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-focus)]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[var(--text-secondary)] font-medium block mb-1">Contingency: 'If-Then' Plan</label>
                  <input
                    type="text"
                    value={habitIfThen}
                    onChange={(e) => setHabitIfThen(e.target.value)}
                    placeholder="e.g. If raining, then 20m indoor circuit"
                    className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-focus)]"
                  />
                </div>
              </div>

              {/* Pillar 3: Fast Blueprints */}
              <div className="space-y-2 p-3 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-ink)] uppercase tracking-wider font-mono mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-ink)]" />
                    <span>3. One-Click Flowchart Blueprints</span>
                  </div>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setInputHabitName('Morning Sweat Exercise');
                        setHabitCue('Workout clothes next to bed before sleep');
                        setHabitReward('Endorphin high + post-workout berry smoothie');
                        setHabitIfThen('If fatigued, do 10 mins easy stretching instead of skipping');
                        setHabitEnv('Phone stays charging in the kitchen overnight');
                      }}
                      className="w-full text-left px-2 py-1 rounded bg-[var(--bg-base)] hover:bg-[var(--bg-surface)] border border-[var(--border-default)] text-[11px] text-[var(--text-primary)] font-medium transition-colors cursor-pointer"
                    >
                      ⚡ Morning Sweat Protocol
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInputHabitName('2-Hour Deep Work Sprint');
                        setHabitCue('Noise-canceling headphones on + Full-screen code');
                        setHabitReward('15m open walk + fresh coffee');
                        setHabitIfThen('If urge to check notifications strikes, write thought on scratchpad and keep sprinting');
                        setHabitEnv('All desktop notifications silenced; Do Not Disturb mode');
                      }}
                      className="w-full text-left px-2 py-1 rounded bg-[var(--bg-base)] hover:bg-[var(--bg-surface)] border border-[var(--border-default)] text-[11px] text-[var(--text-primary)] font-medium transition-colors cursor-pointer"
                    >
                      🎯 2H Deep Work Sprint
                    </button>
                  </div>
                </div>
                <div className="text-[10px] text-[var(--text-muted)] font-mono">
                  Grounding: Cue → Routine → Reward → "If-Then"
                </div>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* TABS & SAVED STATUS ROW */}
      <div className="flex items-center justify-between">
        <div className="ui-segmented inline-flex rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('week')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              viewMode === 'week'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Week
          </button>
          <button
            type="button"
            onClick={() => setViewMode('month')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              viewMode === 'month'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Month
          </button>
        </div>

        <div className="text-xs text-[var(--text-muted)] font-medium select-none">
          ✓ Saved
        </div>
      </div>

      {/* DATE NAVIGATION BAR */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous period"
          className="w-9 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] flex items-center justify-center transition-colors cursor-pointer"
          title="Previous period"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            {dateRangeLabel}
          </span>
          <button
            type="button"
            onClick={handleToday}
            className="px-3 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] transition-colors cursor-pointer"
          >
            Today
          </button>
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next period"
          className="w-9 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] flex items-center justify-center transition-colors cursor-pointer"
          title="Next period"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* ANDREW HUBERMAN: NEUROSCIENCE OF HABIT ARCHITECTURE */}
      <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ui-badge-accent text-[10px] font-mono px-2 py-0.5 rounded font-bold">
              Dr. Andrew Huberman • Neuroscience Framework
            </span>
            <h3 className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
              The Neuroscience of Habit Formation &amp; Calorie Conservation
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowNeuroscience(!showNeuroscience)}
            className="text-[11px] font-mono font-bold text-[var(--accent-ink)] hover:opacity-80 underline cursor-pointer self-start sm:self-center"
          >
            {showNeuroscience ? 'Hide Neuroscience Insights' : 'View Brain Energy Telemetry'}
          </button>
        </div>

        {showNeuroscience && (
          <div className="space-y-4 pt-3 border-t border-[var(--border-default)] animate-in fade-in duration-150">
            {/* Row 1: The 3 Core Foundations */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-[var(--status-info)] uppercase">1. Brain Calorie Economics</span>
                  <span className="text-[9px] font-mono status-badge-info px-1.5 py-0.5 rounded">Neurobiology</span>
                </div>
                <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed">
                  The brain is only <strong>1.9% of body mass</strong>, yet consumes <strong>21% of total resting metabolic energy</strong> (Liver: 17.6%, Skeletal Muscle: 21.2%, Heart: 8.9%, Kidney: 8%, Adipose: 5.4%). Learning new behaviors costs precious calories. When repeated in consistent contexts, the nervous system automates routines to make them <em>cheaper and faster to run</em>.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-[var(--status-warning)] uppercase">2. The Forest Trail Metaphor</span>
                  <span className="text-[9px] font-mono status-badge-warning px-1.5 py-0.5 rounded">Myelination</span>
                </div>
                <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed">
                  Think of habit formation like creating a trail in a dense forest. The more you walk it, the clearer and wider it becomes. Eventually, the <strong>cue activates the circuit before you consciously decide</strong>, which is why matured habits feel effortless and automatic.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-[var(--status-success)] uppercase">3. Smart Neural Design</span>
                  <span className="text-[9px] font-mono status-badge-success px-1.5 py-0.5 rounded">4 Neural Levers</span>
                </div>
                <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed">
                  <strong>Control the cue</strong>, <strong>reduce friction</strong>, <strong>lower the threat level</strong>, and <strong>make the desired action easy to start</strong>. When you work <em>with</em> the nervous system instead of against it, behavior change becomes sustainable and performance improves naturally.
                </p>
              </div>
            </div>

            {/* Row 2: Neurological Loop & Why Plans Fail */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* The Neurological Habit Loop */}
              <div className="p-3.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-[var(--accent-ink)] uppercase tracking-wider">
                    The Neurological Habit Loop
                  </span>
                  <span className="text-[9.5px] font-mono text-[var(--text-muted)]">Charles Duhigg &amp; Huberman Lab</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center py-1">
                  <div className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-0.5">
                    <span className="text-[9px] font-mono text-[var(--text-muted)] uppercase block">1. Trigger</span>
                    <span className="text-xs font-bold text-[var(--status-info)]">CUE</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-0.5">
                    <span className="text-[9px] font-mono text-[var(--text-muted)] uppercase block">2. Dopamine</span>
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400">CRAVING</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-0.5">
                    <span className="text-[9px] font-mono text-[var(--text-muted)] uppercase block">3. Action</span>
                    <span className="text-xs font-bold text-[var(--status-warning)]">ROUTINE</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-0.5">
                    <span className="text-[9px] font-mono text-[var(--text-muted)] uppercase block">4. Feedback</span>
                    <span className="text-xs font-bold text-[var(--status-success)]">REWARD</span>
                  </div>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  When a behavior is repeated in a consistent context, the brain wires together the trigger, the movement, and the outcome. Over time, this loop strengthens neural pathways.
                </p>
              </div>

              {/* Why Most Habit Plans Fail & Elastic Solution */}
              <div className="p-3.5 rounded-xl bg-[var(--bg-base)] border border-[var(--border-default)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-[var(--status-danger)] uppercase tracking-wider">
                    Why Most Habit Plans Fail
                  </span>
                  <span className="text-[9.5px] font-mono text-[var(--text-muted)]">All-or-Nothing Trap</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  If the goal overwhelms the brain, it resists. Big, rigid habit goals spike perceived effort and amygdala threat. When energy is low, the nervous system defaults to familiar comfort patterns.
                </p>
                <div className="p-2.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--border-focus)]/30 flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono font-bold text-[var(--accent-ink)] uppercase">The Antidote: Elastic Habits</span>
                    <p className="text-[11px] text-[var(--text-primary)]">
                      <strong>Consistency wires the brain. Intensity is optional.</strong> Win the day by participating at any level (Mini, Plus, Elite).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setInputHabitName('Daily Physical Fitness');
                      setHabitCue('Workout gear laid out next to desk');
                      setHabitMini('20 pushups or 2-min plank (impossible to fail)');
                      setHabitPlus('20-minute bodyweight circuit or run');
                      setHabitElite('60-minute intense training session');
                      setHabitReward('Cool shower + mental clarity');
                      setShowArchitectureBuilder(true);
                    }}
                    className="sankalp-btn-primary px-2.5 py-1.5 rounded-lg font-bold text-[10px] shrink-0 cursor-pointer shadow-xs"
                  >
                    Load Elastic Template
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* STATS CARDS (SHOWN WHEN HABITS EXIST) */}
      {habits.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">Habits Tracked</span>
            <span className="text-sm font-bold text-[var(--text-primary)]">{habits.length}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)]">Completed Today</span>
            <span className="text-sm font-bold text-[var(--status-success)]">{completedTodayCount} / {habits.length}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex items-center justify-between">
            <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
              <Flame size={14} className="text-[var(--accent-ink)] fill-[var(--accent-ink)]" />
              <span>Best Streak</span>
            </span>
            <span className="text-sm font-bold text-[var(--accent-ink)] font-mono">{bestStreakAllHabits}d</span>
          </div>
        </div>
      )}

      {/* SEINFELD STRATEGY 2-DAY RULE ALERT */}
      {seinfeldAtRiskHabits.length > 0 && (
        <div className="p-3.5 rounded-xl status-badge-warning flex items-start gap-3 animate-in fade-in">
          <div className="w-8 h-8 rounded-lg bg-[var(--status-warning)]/20 text-[var(--status-warning)] flex items-center justify-center shrink-0 font-bold text-sm">
            2D
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-bold text-[var(--status-warning)] font-mono uppercase tracking-wider">
                The Seinfeld Strategy: 2-Day Rule Alert
              </span>
              <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                "One day is okay, two days are not"
              </span>
            </div>
            <p className="text-xs text-[var(--text-primary)] leading-relaxed">
              You missed yesterday on: <strong>{seinfeldAtRiskHabits.map(h => h.name).join(', ')}</strong>.
              Keep up the daily streak—never let 2 consecutive days slip to protect neurological habit automation.
            </p>
          </div>
        </div>
      )}

      {/* BRUCE LEE 10,000 ATTEMPTS DELIBERATE PRACTICE BAR */}
      <div className="rounded-xl border border-purple-500/35 bg-[var(--bg-surface)] p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowBruceLeeMatrix(!showBruceLeeMatrix)}
            className="flex items-center gap-2 text-left group cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-300 flex items-center justify-center font-bold text-xs shrink-0">
              🥋
            </div>
            <div>
              <div className="text-xs font-bold text-[var(--text-primary)] flex flex-wrap items-center gap-1.5">
                <span>Bruce Lee: The 10,000 Attempts Rule</span>
                <span className="text-[10px] text-purple-600 dark:text-purple-400 font-mono">({bruceLeeReps.toLocaleString()} / 10,000 Reps)</span>
              </div>
              <p className="text-[10.5px] text-[var(--text-secondary)]">
                Deliberate practice: repeat skill, receive feedback, correct mistakes each attempt.
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 self-end sm:self-center">
            <button
              type="button"
              onClick={() => handleAddDeliberateReps(10)}
              className="px-2 py-1 rounded bg-purple-500/15 hover:bg-purple-500/25 text-purple-700 dark:text-purple-300 text-[11px] font-mono font-semibold transition-colors cursor-pointer border border-purple-500/30"
              title="Add 10 Deliberate Reps"
            >
              +10 Reps
            </button>
            <button
              type="button"
              onClick={() => handleAddDeliberateReps(50)}
              className="px-2 py-1 rounded bg-purple-500/15 hover:bg-purple-500/25 text-purple-700 dark:text-purple-300 text-[11px] font-mono font-semibold transition-colors cursor-pointer border border-purple-500/30"
              title="Add 50 Deliberate Reps"
            >
              +50 Reps
            </button>
            <button
              type="button"
              onClick={() => setShowBruceLeeMatrix(!showBruceLeeMatrix)}
              aria-label={showBruceLeeMatrix ? 'Collapse deliberate practice matrix' : 'Expand deliberate practice matrix'}
              className="p-1 rounded text-purple-600 dark:text-purple-400 hover:bg-purple-500/15 transition-colors cursor-pointer"
            >
              {showBruceLeeMatrix ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        </div>

        {/* Reps Progress Bar */}
        <div className="w-full bg-[var(--bg-surface-elevated)] rounded-full h-2 overflow-hidden border border-purple-500/25">
          <div
            className="bg-gradient-to-r from-purple-500 to-[var(--accent-ink)] h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, (bruceLeeReps / 10000) * 100)}%` }}
          />
        </div>

        {/* Collapsible Deliberate Practice Matrix */}
        {showBruceLeeMatrix && (
          <div className="pt-2 border-t border-[var(--border-default)] space-y-3 text-xs">
            {/* Visual Deliberate Practice Progression Grid from Image */}
            <div className="p-3 rounded-lg bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono text-purple-700 dark:text-purple-300">
                <span className="font-bold uppercase tracking-wider">4-Week Deliberate Feedback Progression</span>
                <span className="text-[10px] text-[var(--text-secondary)]">"Don't fear failure. Fear not practicing enough."</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-center font-mono">
                <div className="p-2 rounded bg-[var(--bg-base)] border border-purple-500/20">
                  <div className="text-[10px] text-purple-700 dark:text-purple-400 font-bold mb-1">WEEK 1 (14%)</div>
                  <div className="text-xs text-[var(--status-danger)] tracking-wider font-semibold">❌ ❌ ❌ ❌ ❌ <span className="text-[var(--status-success)]">✔️</span> ❌</div>
                  <div className="text-[9px] text-[var(--text-muted)] mt-1">High error rate</div>
                </div>
                <div className="p-2 rounded bg-[var(--bg-base)] border border-purple-500/20">
                  <div className="text-[10px] text-purple-700 dark:text-purple-400 font-bold mb-1">WEEK 2 (29%)</div>
                  <div className="text-xs text-[var(--status-danger)] tracking-wider font-semibold">❌ <span className="text-[var(--status-success)]">✔️</span> ❌ ❌ <span className="text-[var(--status-success)]">✔️</span> ❌ ❌</div>
                  <div className="text-[9px] text-[var(--text-muted)] mt-1">First feedback loop</div>
                </div>
                <div className="p-2 rounded bg-[var(--bg-base)] border border-purple-500/20">
                  <div className="text-[10px] text-purple-700 dark:text-purple-400 font-bold mb-1">WEEK 3 (71%)</div>
                  <div className="text-xs text-[var(--status-success)] tracking-wider font-semibold">✔️ <span className="text-[var(--status-danger)]">❌</span> ✔️ <span className="text-[var(--status-danger)]">❌</span> ✔️ ✔️ ✔️</div>
                  <div className="text-[9px] text-[var(--text-muted)] mt-1">Correction locking in</div>
                </div>
                <div className="p-2 rounded bg-[var(--bg-base)] border border-purple-500/20">
                  <div className="text-[10px] text-purple-700 dark:text-purple-400 font-bold mb-1">WEEK 4 (86%)</div>
                  <div className="text-xs text-[var(--status-success)] tracking-wider font-semibold">✔️ ✔️ <span className="text-[var(--status-danger)]">❌</span> ✔️ ✔️ ✔️ ✔️</div>
                  <div className="text-[9px] text-[var(--text-muted)] mt-1">Near-automated mastery</div>
                </div>
              </div>
            </div>

            {/* Rep Feedback Input Loop */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-mono text-purple-700 dark:text-purple-300 block mb-1">Active Skill Focus</label>
                <input
                  type="text"
                  value={practiceSkill}
                  onChange={(e) => setPracticeSkill(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-focus)] font-mono"
                  placeholder="e.g. System Design / Public Speaking"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[var(--status-success)] block mb-1">What to KEEP (Working mechanism)</label>
                <input
                  type="text"
                  value={practiceKeep}
                  onChange={(e) => setPracticeKeep(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--status-success)]"
                  placeholder="e.g. Crisp 2m executive summary first"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-[var(--status-danger)] block mb-1">What to CHANGE / Correct (Error fix)</label>
                <input
                  type="text"
                  value={practiceCorrect}
                  onChange={(e) => setPracticeCorrect(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-[var(--bg-base)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--status-danger)]"
                  placeholder="e.g. Cut filler words; pause instead"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CONTENT AREA: EMPTY STATE OR INTERACTIVE GRID */}
      {habits.length === 0 ? (
        <div className="py-20 text-center text-sm text-[var(--text-secondary)]">
          No habits yet. Add one above to start tracking.
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-xs text-[var(--text-secondary)] font-medium">
                  <th className="py-3 px-4 min-w-[200px]">Habit</th>
                  {dateColumns.map(col => (
                    <th 
                      key={col.dateStr}
                      className={`py-2 px-1 text-center font-mono transition-colors ${
                        col.isToday 
                          ? 'ui-badge-accent' 
                          : 'text-[var(--text-secondary)]'
                      } ${viewMode === 'week' ? 'w-14' : 'w-8'}`}
                    >
                      <div className="text-[10px] uppercase opacity-75">{col.dayName}</div>
                      <div className={`text-xs font-semibold ${col.isToday ? 'text-[var(--accent-ink)] font-bold' : 'text-[var(--text-primary)]'}`}>
                        {col.dayNum}
                      </div>
                    </th>
                  ))}
                  <th className="py-3 px-3 text-center w-20 font-mono text-xs text-[var(--text-secondary)]">Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] text-xs">
                {habits.map(habit => {
                  const currentStreak = calculateStreak(habit.completedDates);
                  const isEditing = editingId === habit.id;

                  return (
                    <tr 
                      key={habit.id} 
                      className="group hover:bg-[var(--bg-surface-elevated)] transition-colors"
                    >
                      {/* Habit Name Column */}
                      <td className="py-2.5 px-4 text-[var(--text-primary)]">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveEdit(habit.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              autoFocus
                              className="px-2 py-1 rounded bg-[var(--bg-surface-elevated)] border border-[var(--border-focus)] text-xs text-[var(--text-primary)] outline-none w-full"
                            />
                            <button
                              type="button"
                              aria-label="Save habit name"
                              onClick={() => handleSaveEdit(habit.id)}
                              className="p-1 rounded hover:bg-[var(--bg-surface-elevated)] text-[var(--status-success)] transition-colors cursor-pointer"
                              title="Save"
                            >
                              <Check size={14} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[var(--text-primary)] truncate" title={habit.name}>
                              {habit.name}
                            </span>
                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity shrink-0">
                              <button
                                type="button"
                                aria-label={`Edit ${habit.name}`}
                                onClick={() => handleStartEdit(habit)}
                                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] rounded transition-colors cursor-pointer"
                                title="Edit habit name"
                              >
                                <Edit2 size={12} />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${habit.name}`}
                                onClick={() => handleDeleteHabit(habit.id)}
                                className="p-1 text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-500/10 rounded transition-colors cursor-pointer"
                                title="Delete habit"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Day Columns */}
                      {dateColumns.map(col => {
                        const isDone = habit.completedDates.includes(col.dateStr);
                        return (
                          <td 
                            key={col.dateStr} 
                            className={`py-2 px-1 text-center align-middle ${
                              col.isToday ? 'bg-[var(--accent-primary)]/10 border-x border-[var(--accent-primary)]/25' : ''
                            }`}
                          >
                            <button
                              type="button"
                              aria-label={`${habit.name} on ${col.dateStr}: ${isDone ? 'Completed' : 'Pending'}`}
                              onClick={() => toggleCheck(habit.id, col.dateStr)}
                              className={`mx-auto rounded flex items-center justify-center transition-all cursor-pointer ${
                                viewMode === 'week' ? 'w-7 h-7' : 'w-6 h-6'
                              } ${
                                isDone
                                  ? 'sankalp-btn-primary font-bold shadow-xs'
                                  : 'bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-transparent hover:border-[var(--border-strong)]'
                              }`}
                              title={`${habit.name} (${col.dateStr}): ${isDone ? 'Completed' : 'Pending'}`}
                            >
                              <Check size={13} className={isDone ? 'opacity-100 stroke-[2.5]' : 'opacity-0'} />
                            </button>
                          </td>
                        );
                      })}

                      {/* Streak Column */}
                      <td className="py-2.5 px-3 text-center font-mono">
                        <span className={`inline-flex items-center gap-1 font-semibold ${
                          currentStreak > 0 ? 'text-cyan-400' : 'text-slate-500'
                        }`}>
                          <Flame size={13} className={currentStreak > 0 ? 'fill-cyan-400' : ''} />
                          {currentStreak}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      </div>
  );
};
