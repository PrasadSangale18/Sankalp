import React, { useState, useMemo, useEffect } from 'react';
import { 
  Sparkles, 
  Clock, 
  RotateCcw,
  Play,
  CheckCircle2,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar
} from 'lucide-react';
import type { Item } from '../../types';
import { useStore } from '../../store';
import { PILLARS } from '../../theme/tokens';
import { computeReplanSuggestions, type ReplanSuggestion } from '../../utils/planningReplan';

interface DayTimelineProps {
  tasks: Item[];
  onStartFocus: (task: Item) => void;
  onEditTask: (task: Item) => void;
}

// Circadian energy phases calibrated to human cognitive performance rhythms
const CIRCADIAN_PHASES: Record<number, { label: string; badge: string; color: string; bg: string }> = {
  7: { label: 'Circadian Wakeup & Sunlight', badge: 'AWAKENING', color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' },
  8: { label: 'Morning Primer & Fuel', badge: 'WARM-UP', color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' },
  9: { label: 'Peak Cortisol & Creative Focus', badge: 'DEEP WORK 1', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.14)' },
  10: { label: 'High Cognitive Bandwidth', badge: 'DEEP WORK 1', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.14)' },
  11: { label: 'Complex Synthesis & Execution', badge: 'HIGH OUTPUT', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.14)' },
  12: { label: 'Biological Dip & Nutrition', badge: 'RECOVERY', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' },
  13: { label: 'Post-Lunch Transition', badge: 'LIGHT EXECUTION', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' },
  14: { label: 'Administrative & Tactical Flow', badge: 'EXECUTION', color: '#0ea5e9', bg: 'rgba(14, 165, 233, 0.14)' },
  15: { label: 'Afternoon Second Wind Focus', badge: 'DEEP WORK 2', color: '#0ea5e9', bg: 'rgba(14, 165, 233, 0.14)' },
  16: { label: 'Execution & Momentum Sprint', badge: 'MOMENTUM', color: '#0ea5e9', bg: 'rgba(14, 165, 233, 0.14)' },
  17: { label: 'Day Wrap-Up & Triage', badge: 'WRAP-UP', color: '#64748b', bg: 'rgba(100, 116, 139, 0.12)' },
  18: { label: 'Physical Activity & Decompress', badge: 'DECOMPRESS', color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' },
  19: { label: 'Social & Low-Cognitive Life', badge: 'RENEWAL', color: '#a855f7', bg: 'rgba(168, 85, 247, 0.12)' },
  20: { label: 'Evening Review & Reading', badge: 'REFLECTION', color: '#a855f7', bg: 'rgba(168, 85, 247, 0.12)' },
  21: { label: 'Zeigarnik Loop Closure', badge: 'CLOSING', color: '#64748b', bg: 'rgba(100, 116, 139, 0.12)' },
  22: { label: 'Melatonin Rise & Sleep Prep', badge: 'REST', color: '#475569', bg: 'rgba(71, 85, 105, 0.14)' },
};

export const DayTimeline: React.FC<DayTimelineProps> = ({
  tasks,
  onStartFocus,
  onEditTask
}) => {
  const { updateItem } = useStore();

  // Current real-world time tracker
  const [nowTimestamp, setNowTimestamp] = useState<number>(() => Date.now());
  const [currentMinutesFromMidnight, setCurrentMinutesFromMidnight] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });
  const [dismissedReplanIds, setDismissedReplanIds] = useState<string[]>([]);

  const [selectedHourForSlotting, setSelectedHourForSlotting] = useState<number | null>(null);
  const [calendarMode, setCalendarMode] = useState<'day' | 'week' | 'month'>('day');
  const [monthCursor, setMonthCursor] = useState<Date>(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedMonthDayKey, setSelectedMonthDayKey] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setNowTimestamp(now.getTime());
      setCurrentMinutesFromMidnight(now.getHours() * 60 + now.getMinutes());
    }, 30000); // Check every 30s
    return () => clearInterval(timer);
  }, []);

  // Time boundaries: 07:00 to 22:00 (16 hourly vertical blocks)
  const START_HOUR = 7;
  const END_HOUR = 22;

  const hours = useMemo(() => {
    const arr = [];
    for (let h = START_HOUR; h <= END_HOUR; h++) {
      const label = `${h.toString().padStart(2, '0')}:00`;
      arr.push({ hour: h, label });
    }
    return arr;
  }, []);

  // Filter tasks that have scheduled slots or are active today
  const scheduledTasks = useMemo(() => {
    return tasks
      .filter(t => t.scheduledStart)
      .sort((a, b) => (a.scheduledStart || '').localeCompare(b.scheduledStart || ''));
  }, [tasks]);

  const unscheduledTasks = useMemo(() => {
    return tasks.filter(t => !t.scheduledStart && t.status !== 'done' && t.status !== 'dropped');
  }, [tasks]);

  // Group scheduled tasks by hour
  const tasksByHour = useMemo(() => {
    const map = new Map<number, Item[]>();
    for (let h = START_HOUR; h <= END_HOUR; h++) {
      map.set(h, []);
    }
    for (const task of scheduledTasks) {
      if (task.scheduledStart) {
        const [hStr] = task.scheduledStart.split(':');
        const hour = parseInt(hStr, 10);
        if (!isNaN(hour) && map.has(hour)) {
          map.get(hour)!.push(task);
        } else if (!isNaN(hour) && hour >= START_HOUR && hour <= END_HOUR) {
          map.set(hour, [task]);
        }
      }
    }
    return map;
  }, [scheduledTasks]);

  const nowHours = Math.floor(currentMinutesFromMidnight / 60);
  const nowMins = currentMinutesFromMidnight % 60;
  const nowTimeFormatted = `${nowHours.toString().padStart(2, '0')}:${nowMins.toString().padStart(2, '0')}`;
  const isCurrentHour = (h: number) => h === nowHours;

  // 1-Click Circadian Auto-Scheduler: Slots unscheduled tasks by priority & energy peak
  const handleAutoSchedule = async () => {
    const sorted = [...unscheduledTasks].sort((a, b) => {
      if (a.isPriority && !b.isPriority) return -1;
      if (!a.isPriority && b.isPriority) return 1;
      if (a.quadrant === 'do' && b.quadrant !== 'do') return -1;
      if (a.quadrant !== 'do' && b.quadrant === 'do') return 1;
      return (a.estMinutes || 30) - (b.estMinutes || 30);
    });

    const circadianSlots = [
      '09:00', // Morning peak focus slot 1
      '10:30', // Morning peak focus slot 2
      '11:45', // Quick win before lunch
      '14:00', // Early afternoon administrative/execution
      '15:30', // Afternoon second wind
      '17:00', // Late afternoon wrap-up
      '19:00'  // Evening low-friction / reflection
    ];

    for (let i = 0; i < sorted.length && i < circadianSlots.length; i++) {
      const t = sorted[i];
      const slot = circadianSlots[i];
      await updateItem(t.id, { scheduledStart: slot });
    }
  };

  const handleClearSchedule = async () => {
    for (const t of scheduledTasks) {
      await updateItem(t.id, { scheduledStart: undefined });
    }
  };

  const handleSlotTask = async (taskId: string, hour: number) => {
    const slot = `${hour.toString().padStart(2, '0')}:00`;
    await updateItem(taskId, { scheduledStart: slot });
    setSelectedHourForSlotting(null);
  };

  const handleUnslotTask = async (e: React.MouseEvent, taskId: string) => {
    e.stopPropagation();
    await updateItem(taskId, { scheduledStart: undefined });
  };

  const toDateKey = (ts: number): string => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const activeTasks = useMemo(
    () => tasks.filter((t) => t.status !== 'done' && t.status !== 'dropped'),
    [tasks]
  );

  const tasksByDateKey = useMemo(() => {
    const map = new Map<string, Item[]>();
    for (const t of tasks) {
      if (!t.deadline) continue;
      const key = toDateKey(t.deadline);
      const existing = map.get(key) || [];
      existing.push(t);
      map.set(key, existing);
    }
    return map;
  }, [tasks]);

  const weekDays = useMemo(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(base);
      d.setDate(base.getDate() + idx);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return {
        key,
        label: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateLabel: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        isToday: idx === 0,
      };
    });
  }, []);

  const overdueDeadlineTasks = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayStartMs = startOfToday.getTime();
    return activeTasks.filter((t) => t.deadline && t.deadline < todayStartMs);
  }, [activeTasks]);

  const replanSuggestions = useMemo(
    () =>
      computeReplanSuggestions(tasks, nowTimestamp).filter(
        (s) => !dismissedReplanIds.includes(s.taskId)
      ),
    [tasks, nowTimestamp, dismissedReplanIds]
  );

  const handleApplyReplan = async (suggestion: ReplanSuggestion) => {
    await updateItem(suggestion.taskId, { scheduledStart: suggestion.suggestedSlot });
  };

  const handleApplyAllReplans = async () => {
    for (const s of replanSuggestions) {
      await updateItem(s.taskId, { scheduledStart: s.suggestedSlot });
    }
  };

  const monthCells = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7; // Mon=0..Sun=6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayKey = toDateKey(Date.now());
    const cells: Array<{ dayNum: number | null; key: string; isToday: boolean }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ dayNum: null, key: `pad-start-${i}`, isToday: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ dayNum: day, key, isToday: key === todayKey });
    }
    return cells;
  }, [monthCursor]);

  return (
    <div 
      className="glass-panel"
      style={{ 
        padding: "20px 24px", 
        display: "flex", 
        flexDirection: "column", 
        gap: 16 
      }}
    >
      {/* Header with Title and Control Buttons */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, borderBottom: "1px solid var(--border-subtle)", paddingBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ 
            width: 36, 
            height: 36, 
            borderRadius: 10, 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            background: "rgba(56, 189, 248, 0.12)",
            color: "#38bdf8",
            border: "1px solid rgba(56, 189, 248, 0.25)"
          }}>
            <Calendar size={18} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, letterSpacing: "0.03em", textTransform: "uppercase", color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
              Circadian Day Timeline
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-tertiary)", textTransform: "none", background: "var(--bg-surface-elevated)", padding: "2px 8px", borderRadius: 12, border: "1px solid var(--border-subtle)" }}>
                {scheduledTasks.length} scheduled
              </span>
            </h3>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>
              Vertical daily schedule calibrated to human energy rhythms (07:00 – 22:00)
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div className="segmented-nav" role="tablist" aria-label="Calendar view mode">
            {([
              { id: 'day', label: 'Day (24h)' },
              { id: 'week', label: 'Week' },
              { id: 'month', label: 'Month' },
            ] as const).map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={calendarMode === mode.id}
                onClick={() => setCalendarMode(mode.id)}
                className={`segmented-nav-btn ${calendarMode === mode.id ? 'active' : ''}`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {calendarMode === 'day' && scheduledTasks.length > 0 && (
            <button
              type="button"
              onClick={handleClearSchedule}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "7px 12px",
                borderRadius: 8,
                background: "var(--bg-surface-elevated)",
                color: "var(--text-tertiary)",
                border: "1px solid var(--border-subtle)",
                fontSize: 12,
                fontFamily: "var(--font-mono)",
                cursor: "pointer",
                transition: "all 0.15s ease"
              }}
              title="Clear all scheduled slots"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}

          {calendarMode === 'day' && (() => {
        const totalScheduledMins = scheduledTasks.reduce((acc, t) => acc + (t.estMinutes || 30), 0);
        const energyRemaining = Math.max(15, Math.min(100, Math.round(100 - (totalScheduledMins / 480) * 65)));
        const ringR = 16;
        const ringC = 2 * Math.PI * ringR;
        const ringOffset = ringC - (energyRemaining / 100) * ringC;
        return (
          <div className="mt-2 mb-3 p-2.5 sm:px-4 rounded-2xl bg-[var(--bg-surface)]/80 backdrop-blur-md border border-[var(--border-default)] shadow-[var(--shadow-sm)] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {weekDays.map((wd) => {
                const dayLetter = wd.label === 'Today'
                  ? new Date().toLocaleDateString('en-US', { weekday: 'narrow' })
                  : wd.label === 'Tomorrow'
                  ? new Date(Date.now() + 86400000).toLocaleDateString('en-US', { weekday: 'narrow' })
                  : wd.label.slice(0, 1);
                const dayNum = wd.key.split('-')[2];
                return (
                  <button
                    key={wd.key}
                    type="button"
                    onClick={() => {
                      if (!wd.isToday) setCalendarMode('week');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[38px] sm:min-w-[44px] py-1.5 px-2 rounded-xl transition-all cursor-pointer ${
                      wd.isToday
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-xs'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]/60 border border-transparent'
                    }`}
                    title={`${wd.label} (${wd.dateLabel})`}
                  >
                    <span className="text-[10px] font-mono uppercase opacity-75">{dayLetter}</span>
                    <span className="text-xs font-bold tabular-nums mt-0.5">{Number(dayNum)}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--border-subtle)] shrink-0" title={`Cognitive Energy Capacity: ${energyRemaining}%`}>
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)]">Energy</span>
                <span className="text-xs font-bold text-emerald-500 tabular-nums">{energyRemaining}%</span>
              </div>
              <div className="relative w-10 h-10 flex items-center justify-center">
                <svg width="40" height="40" viewBox="0 0 40 40" className="-rotate-90" aria-hidden="true">
                  <circle cx="20" cy="20" r={ringR} fill="none" stroke="var(--bg-surface-elevated)" strokeWidth="3.5" />
                  <circle
                    cx="20"
                    cy="20"
                    r={ringR}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={ringC}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-[11px] font-bold font-mono tabular-nums text-[var(--text-primary)]">
                  {energyRemaining}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {calendarMode === 'day' && (
            <button
              type="button"
              onClick={handleAutoSchedule}
              disabled={unscheduledTasks.length === 0}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                borderRadius: 8,
                background: "rgba(56, 189, 248, 0.14)",
                color: "#38bdf8",
                border: "1px solid rgba(56, 189, 248, 0.35)",
                fontSize: 12.5,
                fontWeight: 650,
                cursor: unscheduledTasks.length === 0 ? "not-allowed" : "pointer",
                opacity: unscheduledTasks.length === 0 ? 0.45 : 1,
                transition: "all 0.15s ease"
              }}
              title="Auto-slot unscheduled tasks into natural circadian peaks"
            >
              <Sparkles size={13} fill="currentColor" />
              <span>Auto-Schedule Day</span>
            </button>
          )}
        </div>
      </div>

      {/* WEEKLY AGENDA VIEW (7-Day Deadlines + Scheduled Today) */}
      {calendarMode === 'week' && (
        <div className="space-y-4">
          {overdueDeadlineTasks.length > 0 && (
            <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/8 space-y-2">
              <div className="text-xs font-bold text-rose-400 font-mono uppercase tracking-wider">
                Overdue Deadlines ({overdueDeadlineTasks.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {overdueDeadlineTasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onEditTask(t)}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-rose-500/30 text-xs font-medium text-[var(--text-primary)] hover:border-rose-400 cursor-pointer flex items-center gap-2"
                  >
                    <span className="truncate max-w-[220px]">{t.title}</span>
                    <span className="text-[10px] font-mono text-rose-400">
                      {t.deadline ? new Date(t.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-2.5">
            {weekDays.map((day) => {
              const dueItems = tasksByDateKey.get(day.key) || [];
              const combined = day.isToday
                ? [
                    ...dueItems,
                    ...scheduledTasks.filter((st) => !dueItems.some((dt) => dt.id === st.id)),
                  ]
                : dueItems;

              return (
                <div
                  key={day.key}
                  className={`p-3 rounded-xl border flex flex-col gap-2 min-h-[150px] ${
                    day.isToday
                      ? 'bg-[var(--accent-bg)] border-[var(--accent-border)]'
                      : 'bg-[var(--bg-surface-elevated)]/65 border-[var(--border-default)]'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5">
                    <span className={`text-xs font-bold ${day.isToday ? 'text-[var(--accent-ink)]' : 'text-[var(--text-primary)]'}`}>
                      {day.label}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
                      {day.dateLabel}
                    </span>
                  </div>

                  {combined.length === 0 ? (
                    <span className="text-[11px] text-[var(--text-muted)] italic my-auto text-center">
                      Open day
                    </span>
                  ) : (
                    <div className="space-y-1.5">
                      {combined.map((t) => {
                        const isDone = t.status === 'done';
                        return (
                          <div
                            key={t.id}
                            onClick={() => onEditTask(t)}
                            className={`p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                              isDone
                                ? 'opacity-60 bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                                : 'bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1">
                              <span className={`font-semibold leading-snug line-clamp-2 ${isDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                                {t.title}
                              </span>
                              {!isDone && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onStartFocus(t);
                                  }}
                                  className="p-0.5 rounded text-[var(--accent-ink)] hover:bg-[var(--accent-bg)] shrink-0 cursor-pointer"
                                  title="Start focus session"
                                >
                                  <Play size={11} />
                                </button>
                              )}
                            </div>
                            {(t.scheduledStart || t.estMinutes) && (
                              <div className="text-[10px] font-mono text-[var(--text-tertiary)] mt-1">
                                {t.scheduledStart ? `${t.scheduledStart} · ` : ''}{t.estMinutes || 25}m
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MONTHLY CALENDAR VIEW */}
      {calendarMode === 'month' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[var(--text-primary)]">
              {monthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h4>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                className="w-8 h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setMonthCursor(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedMonthDayKey(toDateKey(Date.now()));
                }}
                className="h-8 px-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                className="w-8 h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)]">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((wd) => (
              <div key={wd} className="py-1">{wd}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell) => {
              if (!cell.dayNum) {
                return <div key={cell.key} className="min-h-[64px] rounded-xl bg-transparent" />;
              }
              const dayTasks = tasksByDateKey.get(cell.key) || [];
              const pendingCount = dayTasks.filter((t) => t.status !== 'done').length;
              const doneCount = dayTasks.filter((t) => t.status === 'done').length;
              const isSelected = selectedMonthDayKey === cell.key;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedMonthDayKey(cell.key)}
                  className={`min-h-[68px] p-2 rounded-xl border text-left flex flex-col justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[var(--accent-bg)] border-[var(--accent-border)] ring-1 ring-[var(--accent-primary)]'
                      : cell.isToday
                      ? 'bg-[var(--bg-surface-elevated)] border-[var(--accent-border)]'
                      : 'bg-[var(--bg-surface-elevated)]/55 border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className={`text-xs font-bold tabular-nums ${cell.isToday || isSelected ? 'text-[var(--accent-ink)]' : 'text-[var(--text-primary)]'}`}>
                    {cell.dayNum}
                  </span>
                  {dayTasks.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 mt-1">
                      {pendingCount > 0 && (
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-400">
                          {pendingCount} due
                        </span>
                      )}
                      {doneCount > 0 && (
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400">
                          {doneCount}✓
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Month Day Tasks Detail */}
          <div className="p-3.5 rounded-xl bg-[var(--bg-surface-elevated)]/70 border border-[var(--border-default)] space-y-2">
            <div className="text-xs font-bold text-[var(--text-primary)]">
              Scheduled / Due on {selectedMonthDayKey}
            </div>
            {(tasksByDateKey.get(selectedMonthDayKey) || []).length === 0 ? (
              <p className="text-xs text-[var(--text-tertiary)]">
                No tasks with a deadline on this date.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(tasksByDateKey.get(selectedMonthDayKey) || []).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onEditTask(t)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-default)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] cursor-pointer flex items-center gap-2"
                  >
                    <span className={t.status === 'done' ? 'line-through text-[var(--text-muted)]' : ''}>
                      {t.title}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
                      {t.estMinutes || 25}m
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Smart Replan Suggestions (Day Mode — Non-destructive user-approved) */}
      {calendarMode === 'day' && replanSuggestions.length > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: "12px 14px",
            borderRadius: 12,
            background: "rgba(245, 158, 11, 0.06)",
            border: "1px solid rgba(245, 158, 11, 0.28)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#f59e0b" }}>
              <Sparkles size={14} />
              <span>Replan Suggestions ({replanSuggestions.length})</span>
            </div>
            {replanSuggestions.length > 1 && (
              <button
                type="button"
                onClick={handleApplyAllReplans}
                className="btn-ghost"
                style={{ fontSize: 11.5, fontWeight: 700, color: "#10b981", padding: "3px 10px", cursor: "pointer" }}
              >
                Apply All Replans →
              </button>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {replanSuggestions.slice(0, 4).map((s) => (
              <div
                key={`${s.reason}-${s.taskId}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                  padding: "7px 10px",
                  borderRadius: 8,
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {s.taskTitle}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                    {s.explanation}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 700, fontFamily: "monospace", padding: "2px 7px", borderRadius: 6, background: "rgba(16, 185, 129, 0.12)", color: "#10b981" }}>
                    {s.suggestedSlot}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleApplyReplan(s)}
                    className="sankalp-btn-primary"
                    style={{ fontSize: 11, fontWeight: 650, padding: "4px 10px", borderRadius: 7, cursor: "pointer" }}
                  >
                    Apply Replan
                  </button>
                  <button
                    type="button"
                    onClick={() => setDismissedReplanIds((prev) => [...prev, s.taskId])}
                    className="btn-ghost"
                    title="Dismiss suggestion"
                    style={{ padding: 4, cursor: "pointer", color: "var(--text-tertiary)" }}
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unscheduled Tasks Notice & Fast-Path Triage (Day Mode) */}
      {calendarMode === 'day' && unscheduledTasks.length > 0 && (
        <div style={{ 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between", 
          padding: "9px 14px", 
          borderRadius: 10, 
          background: "rgba(99, 102, 241, 0.05)", 
          border: "1px dashed rgba(99, 102, 241, 0.25)" 
        }}>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 6 }}>
            <Clock size={13} color="#6366f1" />
            <span>
              <strong>{unscheduledTasks.length} task{unscheduledTasks.length > 1 ? 's' : ''}</strong> ready to be scheduled for today.
            </span>
          </div>
          <button 
            type="button" 
            onClick={handleAutoSchedule} 
            className="btn-ghost" 
            style={{ fontSize: 11.5, color: "#6366f1", fontWeight: 650, padding: "2px 8px", cursor: "pointer" }}
          >
            Auto-place into energy peaks →
          </button>
        </div>
      )}

      {/* =========================================================================
          VERTICAL CIRCADIAN TIMELINE (Day Mode)
          Hours flow vertically from 07:00 top to 22:00 bottom
         ========================================================================= */}
      {calendarMode === 'day' && (() => {
        const totalScheduledMins = scheduledTasks.reduce((acc, t) => acc + (t.estMinutes || 30), 0);
        const energyRemaining = Math.max(15, Math.min(100, Math.round(100 - (totalScheduledMins / 480) * 65)));
        const ringR = 16;
        const ringC = 2 * Math.PI * ringR;
        const ringOffset = ringC - (energyRemaining / 100) * ringC;
        return (
          <div className="mt-2 mb-3 p-2.5 sm:px-4 rounded-2xl bg-[var(--bg-surface)]/80 backdrop-blur-md border border-[var(--border-default)] shadow-[var(--shadow-sm)] flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {weekDays.map((wd) => {
                const dayLetter = wd.label === 'Today'
                  ? new Date().toLocaleDateString('en-US', { weekday: 'narrow' })
                  : wd.label === 'Tomorrow'
                  ? new Date(Date.now() + 86400000).toLocaleDateString('en-US', { weekday: 'narrow' })
                  : wd.label.slice(0, 1);
                const dayNum = wd.key.split('-')[2];
                return (
                  <button
                    key={wd.key}
                    type="button"
                    onClick={() => {
                      if (!wd.isToday) setCalendarMode('week');
                    }}
                    className={`flex flex-col items-center justify-center min-w-[38px] sm:min-w-[44px] py-1.5 px-2 rounded-xl transition-all cursor-pointer ${
                      wd.isToday
                        ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-xs'
                        : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]/60 border border-transparent'
                    }`}
                    title={`${wd.label} (${wd.dateLabel})`}
                  >
                    <span className="text-[10px] font-mono uppercase opacity-75">{dayLetter}</span>
                    <span className="text-xs font-bold tabular-nums mt-0.5">{Number(dayNum)}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 pl-3 border-l border-[var(--border-subtle)] shrink-0" title={`Cognitive Energy Capacity: ${energyRemaining}%`}>
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)]">Energy</span>
                <span className="text-xs font-bold text-emerald-500 tabular-nums">{energyRemaining}%</span>
              </div>
              <div className="relative w-10 h-10 flex items-center justify-center">
                <svg width="40" height="40" viewBox="0 0 40 40" className="-rotate-90" aria-hidden="true">
                  <circle cx="20" cy="20" r={ringR} fill="none" stroke="var(--bg-surface-elevated)" strokeWidth="3.5" />
                  <circle
                    cx="20"
                    cy="20"
                    r={ringR}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={ringC}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-[11px] font-bold font-mono tabular-nums text-[var(--text-primary)]">
                  {energyRemaining}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {calendarMode === 'day' && (
        <div 
          style={{ 
            display: "flex", 
            flexDirection: "column", 
            gap: 0, 
            position: "relative",
            marginTop: 6 
          }}
        >
        {/* Flowing Circadian Energy Wave along the 28px Spine */}
        <svg
          aria-hidden="true"
          viewBox="0 0 28 1000"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            left: 84,
            top: 0,
            width: 28,
            height: '100%',
            pointerEvents: 'none',
            zIndex: 1,
            opacity: 0.75,
          }}
        >
          <defs>
            <linearGradient id="sankalp-circadian-wave" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="22%" stopColor="#22c55e" />
              <stop offset="42%" stopColor="#f59e0b" />
              <stop offset="65%" stopColor="#10b981" />
              <stop offset="85%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          <path
            d="M 14 0 C 23 110, 25 180, 14 270 C 4 350, 4 420, 14 500 C 24 580, 24 670, 14 760 C 5 850, 6 920, 14 1000"
            fill="none"
            stroke="url(#sankalp-circadian-wave)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        {hours.map((h, idx) => {
          const hourTasks = tasksByHour.get(h.hour) || [];
          const isCurrent = isCurrentHour(h.hour);
          const phase = CIRCADIAN_PHASES[h.hour] || { label: 'Normal Flow', badge: 'FLOW', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.1)' };
          const isLast = idx === hours.length - 1;

          return (
            <div 
              key={h.hour}
              style={{
                display: "grid",
                gridTemplateColumns: "84px 28px 1fr",
                alignItems: "stretch",
                minHeight: 76,
                position: "relative"
              }}
            >
              {/* Real-time Current Time Horizon Indicator */}
              {isCurrent && (
                <div 
                  style={{ 
                    position: "absolute", 
                    top: `${Math.max(6, Math.min(94, (nowMins / 60) * 100))}%`, 
                    left: 0, 
                    right: 0, 
                    display: "flex", 
                    alignItems: "center", 
                    pointerEvents: "none", 
                    zIndex: 20,
                    transform: "translateY(-50%)"
                  }}
                >
                  {/* Column 1 (84px): NOW Badge */}
                  <div style={{ width: 84, display: "flex", justifyContent: "flex-end", paddingRight: 10 }}>
                    <span 
                      style={{ 
                        fontSize: 10, 
                        fontFamily: "var(--font-mono)", 
                        fontWeight: 800, 
                        padding: "2px 7px", 
                        borderRadius: 6, 
                        background: "#ef4444", 
                        color: "#ffffff", 
                        letterSpacing: "0.03em", 
                        boxShadow: "0 2px 8px rgba(239, 68, 68, 0.4)", 
                        whiteSpace: "nowrap" 
                      }}
                    >
                      NOW {nowTimeFormatted}
                    </span>
                  </div>

                  {/* Column 2 (28px): Pulsing Red Dot on Spine */}
                  <div style={{ width: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div 
                      style={{ 
                        width: 10, 
                        height: 10, 
                        borderRadius: "50%", 
                        background: "#ef4444", 
                        boxShadow: "0 0 10px #ef4444, 0 0 0 3px rgba(239, 68, 68, 0.25)", 
                        zIndex: 25 
                      }} 
                    />
                  </div>

                  {/* Column 3 (1fr): Fading Horizon Line */}
                  <div 
                    style={{ 
                      flex: 1, 
                      height: 2, 
                      background: "linear-gradient(90deg, #ef4444 0%, rgba(239, 68, 68, 0.75) 60%, rgba(239, 68, 68, 0.15) 100%)", 
                      boxShadow: "0 0 8px rgba(239, 68, 68, 0.35)", 
                      borderRadius: 1 
                    }} 
                  />
                </div>
              )}
              {/* Column 1: Time Marker & Circadian Phase Pill */}
              <div 
                style={{ 
                  display: "flex", 
                  flexDirection: "column", 
                  alignItems: "flex-end", 
                  paddingRight: 12, 
                  paddingTop: 2,
                  gap: 3 
                }}
              >
                <span 
                  style={{ 
                    fontFamily: "var(--font-mono)", 
                    fontSize: 13, 
                    fontWeight: isCurrent ? 800 : 650,
                    color: isCurrent ? "#6366f1" : "var(--text-primary)" 
                  }}
                >
                  {h.label}
                </span>
                <span 
                  style={{ 
                    fontSize: 9, 
                    fontWeight: 700, 
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    padding: "1px 5px", 
                    borderRadius: 4, 
                    color: phase.color,
                    background: phase.bg,
                    whiteSpace: "nowrap"
                  }}
                  title={phase.label}
                >
                  {phase.badge}
                </span>
              </div>

              {/* Column 2: Center Vertical Spine & Hour Node */}
              <div 
                style={{ 
                  display: "flex", 
                  flexDirection: "column", 
                  alignItems: "center", 
                  position: "relative" 
                }}
              >
                {/* Connecting vertical spine */}
                {!isLast && (
                  <div 
                    style={{ 
                      position: "absolute", 
                      top: 10, 
                      bottom: -10, 
                      width: 2, 
                      background: "var(--border-subtle)",
                      zIndex: 1 
                    }} 
                  />
                )}

                {/* Hour Node Circle */}
                <div 
                  style={{ 
                    width: isCurrent ? 14 : 10, 
                    height: isCurrent ? 14 : 10, 
                    borderRadius: "50%", 
                    border: `2px solid ${isCurrent ? "#6366f1" : "var(--border-strong)"}`, 
                    background: isCurrent ? "#6366f1" : "var(--bg-surface)", 
                    zIndex: 2,
                    marginTop: 4,
                    boxShadow: isCurrent ? "0 0 10px rgba(99, 102, 241, 0.6)" : "none",
                    transition: "all 0.2s ease"
                  }} 
                />
              </div>

              {/* Column 3: Task Cards or Empty Slot */}
              <div 
                style={{ 
                  paddingLeft: 14, 
                  paddingBottom: 14, 
                  display: "flex", 
                  flexDirection: "column", 
                  gap: 8,
                  position: "relative" 
                }}
              >
                {hourTasks.length > 0 ? (
                  hourTasks.map(t => {
                    const pillarColor = PILLARS.find(p => p.id === t.pillar)?.color || '#3b82f6';
                    const pillarName = PILLARS.find(p => p.id === t.pillar)?.name || 'General';

                    return (
                      <div
                        key={t.id}
                        onClick={() => onEditTask(t)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          padding: "10px 14px",
                          borderRadius: 12,
                          border: "1px solid var(--border-default)",
                          background: isCurrent ? "rgba(99, 102, 241, 0.04)" : "var(--bg-surface)",
                          boxShadow: "var(--shadow-sm)",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                          position: "relative",
                          overflow: "hidden"
                        }}
                        className="hover:border-[#6366f1]/40"
                      >
                        {/* Left color pillar strip */}
                        <div 
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: 4,
                            backgroundColor: pillarColor
                          }}
                        />

                        <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0, paddingLeft: 2 }}>
                          {/* Time badge */}
                          <div style={{ display: "flex", flexDirection: "column", flexShrink: 0 }}>
                            <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "#6366F1", fontWeight: 700 }}>
                              {t.scheduledStart}
                            </span>
                            <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>
                              {t.estMinutes || 25}m
                            </span>
                          </div>

                          {/* Task Title & Details */}
                          <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                              <span 
                                style={{ 
                                  fontSize: 13, 
                                  fontWeight: 600, 
                                  color: t.status === 'done' ? "var(--text-tertiary)" : "var(--text-primary)",
                                  textDecoration: t.status === 'done' ? 'line-through' : 'none'
                                }}
                              >
                                {t.title}
                              </span>

                              {t.isPriority && (
                                <span style={{ fontSize: 9.5, fontWeight: 700, padding: "1px 5px", borderRadius: 4, background: "rgba(239, 68, 68, 0.12)", color: "#ef4444" }}>
                                  PRIORITY
                                </span>
                              )}

                              <span style={{ fontSize: 10, color: "var(--text-tertiary)", background: "var(--bg-surface-elevated)", padding: "1px 6px", borderRadius: 4, border: "1px solid var(--border-subtle)" }}>
                                {pillarName}
                              </span>
                            </div>

                            {t.body && (
                              <p style={{ margin: "2px 0 0", fontSize: 11.5, color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {t.body}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Action buttons on the right */}
                        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                          {t.status === 'done' ? (
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#10b981", fontWeight: 600 }}>
                              <CheckCircle2 size={14} />
                              <span>Done</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onStartFocus(t);
                              }}
                              style={{ 
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5,
                                padding: "6px 10px", 
                                borderRadius: 8, 
                                background: "rgba(99, 102, 241, 0.15)", 
                                color: "#6366F1", 
                                cursor: "pointer",
                                border: "1px solid rgba(99, 102, 241, 0.25)",
                                fontSize: 11.5,
                                fontWeight: 650,
                                transition: "all 0.15s ease"
                              }}
                              title="Start Deep Work Session on this task"
                            >
                              <Play size={11} fill="currentColor" />
                              <span>Focus</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => handleUnslotTask(e, t.id)}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 6,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "var(--text-tertiary)",
                              background: "transparent",
                              border: "none",
                              cursor: "pointer"
                            }}
                            title="Remove from scheduled timeline"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  /* Empty Slot Row */
                  <div 
                    style={{
                      minHeight: 46,
                      borderRadius: 10,
                      border: "1px dashed var(--border-subtle)",
                      background: isCurrent ? "rgba(99, 102, 241, 0.02)" : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 14px",
                      color: "var(--text-tertiary)",
                      fontSize: 12,
                      transition: "all 0.15s ease"
                    }}
                  >
                    <span style={{ fontSize: 11.5, fontStyle: "italic", opacity: 0.75 }}>
                      {phase.label}
                    </span>

                    {unscheduledTasks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedHourForSlotting(selectedHourForSlotting === h.hour ? null : h.hour)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "3px 9px",
                          borderRadius: 6,
                          background: "var(--bg-surface-elevated)",
                          color: "var(--text-secondary)",
                          border: "1px solid var(--border-subtle)",
                          fontSize: 11,
                          fontWeight: 550,
                          cursor: "pointer"
                        }}
                      >
                        <span>+ Slot Task</span>
                        <ChevronDown size={11} />
                      </button>
                    )}
                  </div>
                )}

                {/* Quick Task Picker Popover for Empty Slot */}
                {selectedHourForSlotting === h.hour && unscheduledTasks.length > 0 && (
                  <div 
                    style={{
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "var(--bg-surface-elevated)",
                      border: "1px solid var(--border-default)",
                      boxShadow: "var(--shadow-md)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                      zIndex: 20
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, fontWeight: 700, color: "var(--text-primary)" }}>
                      <span>Select task to slot at {h.label}:</span>
                      <button 
                        type="button" 
                        onClick={() => setSelectedHourForSlotting(null)}
                        style={{ background: "transparent", border: "none", color: "var(--text-tertiary)", cursor: "pointer", padding: 2 }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                    <div style={{ maxHeight: 160, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
                      {unscheduledTasks.slice(0, 8).map(task => (
                        <div
                          key={task.id}
                          onClick={() => handleSlotTask(task.id, h.hour)}
                          style={{
                            padding: "6px 10px",
                            borderRadius: 6,
                            background: "var(--bg-surface)",
                            border: "1px solid var(--border-subtle)",
                            fontSize: 12,
                            color: "var(--text-primary)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            cursor: "pointer"
                          }}
                          className="hover:border-[#6366f1]/40"
                        >
                          <span style={{ fontWeight: 550, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {task.title}
                          </span>
                          <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>
                            {task.estMinutes || 25}m
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        </div>
      )}
    </div>
  );
};
