import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  Play, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Target, 
  ShieldAlert, 
  ChevronRight, 
  ChevronDown, 
  RotateCcw, 
  Pause, 
  Flame, 
  Brain, 
  Briefcase, 
  Heart, 
  Star, 
  CornerDownLeft, 
  Eye, 
  EyeOff, 
  Plus, 
  Compass, 
  Sparkles
} from 'lucide-react';
import type { Item } from '../../types';
import { soundEngine } from '../../utils/soundEngine';
import { hapticSuccess, hapticTap } from '../../utils/haptics';
import { generateSmartTaskSubtasks } from '../../utils/taskSubtasks';
import { selectPrioritizedGoals } from '../../utils/prioritization';

interface NextBestActionCockpitProps {
  task: Item | null;
  top3Tasks: Item[];
  onStartFocus: (task: Item) => void;
  onCompleteTask: (taskId: string) => void;
  onSelectActiveTask: (task: Item) => void;
  onSkipTask?: () => void;
  onAddParkingLotItem: (text: string) => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  goals: Item[];
  allItems?: Item[];
  onGenerateActionsForGoal?: (goal: Item) => void;
  onAddTaskClick?: (quadrantId: string) => void;
}

const PILLAR_META: Record<string, { label: string; color: string; icon: any }> = {
  mental: { label: 'Mind', color: '#4d9eff', icon: Brain },
  physical: { label: 'Body', color: '#00d97e', icon: Flame },
  financial: { label: 'Wealth', color: '#06b6d4', icon: Briefcase },
  relational: { label: 'People', color: '#ff4d7e', icon: Heart },
  spiritual: { label: 'Spirit', color: '#b57bff', icon: Star },
};

export const NextBestActionCockpit: React.FC<NextBestActionCockpitProps> = ({
  task,
  top3Tasks,
  onStartFocus,
  onCompleteTask,
  onSelectActiveTask,
  onSkipTask,
  onAddParkingLotItem,
  isFocusMode,
  onToggleFocusMode,
  goals,
  allItems,
  onGenerateActionsForGoal,
  onAddTaskClick,
}) => {
  // ⏱️ Inline 2-Minute Micro-Starter Timer
  const [isMicroTimerRunning, setIsMicroTimerRunning] = useState(false);
  const [microSecondsLeft, setMicroSecondsLeft] = useState(120); // 2 minutes
  const [microTimerDone, setMicroTimerDone] = useState(false);

  // 🧩 Interactive 3 Micro-Steps
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [completedSubtaskIds, setCompletedSubtaskIds] = useState<Record<string, boolean>>({});

  // 📥 Distraction Parking Lot Input
  const [parkingLotText, setParkingLotText] = useState('');
  const [parkingLotSuccessMsg, setParkingLotSuccessMsg] = useState<string | null>(null);

  // Micro-timer ticker
  useEffect(() => {
    let interval: any = null;
    if (isMicroTimerRunning && microSecondsLeft > 0) {
      interval = setInterval(() => {
        setMicroSecondsLeft(prev => {
          if (prev <= 1) {
            setIsMicroTimerRunning(false);
            setMicroTimerDone(true);
            soundEngine.playZenChime();
            hapticSuccess();
            return 0;
          }
          // Heartbeat chime at 60s
          if (prev === 61) {
            soundEngine.playClick('subtle');
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isMicroTimerRunning, microSecondsLeft]);

  // Reset micro timer when active task changes (React 19 render-time prop adjustment)
  const [prevTaskId, setPrevTaskId] = useState<string | undefined>(task?.id);
  if (task?.id !== prevTaskId) {
    setPrevTaskId(task?.id);
    setIsMicroTimerRunning(false);
    setMicroSecondsLeft(120);
    setMicroTimerDone(false);
    setCompletedSubtaskIds({});
  }

  const toggleMicroTimer = () => {
    soundEngine.playClick();
    hapticTap();
    if (microTimerDone) {
      setMicroSecondsLeft(120);
      setMicroTimerDone(false);
      setIsMicroTimerRunning(true);
      return;
    }
    setIsMicroTimerRunning(prev => !prev);
  };

  const resetMicroTimer = () => {
    soundEngine.playClick('subtle');
    setIsMicroTimerRunning(false);
    setMicroSecondsLeft(120);
    setMicroTimerDone(false);
  };

  // Derive smart 3 micro-steps for the active task
  const smartSubtasks = useMemo(() => {
    if (!task) return [];
    if (task.subtasksList && task.subtasksList.length > 0) {
      return task.subtasksList.map(st => ({ id: st.id, title: st.title }));
    }
    return generateSmartTaskSubtasks(task);
  }, [task]);

  const toggleSubtask = (stId: string) => {
    const isNowDone = !completedSubtaskIds[stId];
    setCompletedSubtaskIds(prev => ({ ...prev, [stId]: isNowDone }));
    if (isNowDone) {
      soundEngine.playClick('sharp');
      hapticTap();
    } else {
      soundEngine.playClick('subtle');
    }
  };

  // Check if all subtasks are checked
  const allSubtasksChecked = smartSubtasks.length > 0 && smartSubtasks.every(st => completedSubtaskIds[st.id]);

  // Connect task to Goal / "Why It Matters"
  const connectedGoal = useMemo(() => {
    if (!task) return null;
    if (task.goalId) {
      const g = goals.find(item => item.id === task.goalId);
      if (g) return g;
    }
    // Match by pillar or tag
    if (task.tags && task.tags.length > 0) {
      const match = goals.find(g => g.tags?.some(gt => task.tags?.includes(gt)));
      if (match) return match;
    }
    if (task.pillar) {
      const pMatch = goals.find(g => g.pillar === task.pillar);
      if (pMatch) return pMatch;
    }
    return null;
  }, [task, goals]);

  // Detect Stalled Goals first (Active goals with 0 pending linked tasks), fallback to top active goal
  const { stalledGoals: trulyStalledGoals, allActiveGoals } = useMemo(() => {
    return selectPrioritizedGoals(goals, allItems ?? (task ? [task] : []));
  }, [goals, allItems, task]);
  const stalledGoals = useMemo(() => allActiveGoals.slice(0, 1), [allActiveGoals]);
  const isGoalStalled = trulyStalledGoals.length > 0 && stalledGoals[0]?.id === trulyStalledGoals[0]?.id;

  // Parking Lot submission handler
  const handleParkDistraction = (e: React.FormEvent) => {
    e.preventDefault();
    const text = parkingLotText.trim();
    if (!text) return;
    onAddParkingLotItem(text);
    setParkingLotText('');
    soundEngine.playClick('subtle');
    hapticTap();
    setParkingLotSuccessMsg(`Saved to Backlog: "${text.length > 32 ? text.slice(0, 32) + '...' : text}"`);
    setTimeout(() => setParkingLotSuccessMsg(null), 3500);
  };

  const pillarInfo = PILLAR_META[task?.pillar || 'mental'] || PILLAR_META.mental;
  const PillarIcon = pillarInfo.icon;

  const formatSecs = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // If there is no task at all
  if (!task) {
    return (
      <div className="w-full p-6 rounded-2xl border bg-[var(--bg-surface)] border-[var(--border-default)] shadow-xs flex flex-col items-center justify-center text-center gap-3 py-10">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
          <CheckCircle2 size={26} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">All Priority Actions Cleared!</h3>
          <p className="text-xs text-[var(--text-tertiary)] max-w-md mt-1">
            Zero pending high-leverage tasks in your active queue. Take a restorative break or capture your next objective.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAddTaskClick?.('do')}
          className="mt-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md transition-all cursor-pointer flex items-center gap-1.5 border border-emerald-400/30"
        >
          <Plus size={14} />
          <span>Add Next Priority Task</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-3.5">
      {isFocusMode && (
        <div className="px-4 py-2.5 rounded-xl bg-[var(--accent-bg)] border border-[var(--accent-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] animate-pulse shrink-0" />
            <span className="font-bold text-[var(--accent-ink)]">1-Task Focus Lock</span>
            <span className="text-[var(--text-secondary)] truncate">
              Consumption paused — finish this 1 action before opening anything else.
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleFocusMode}
            className="text-[11px] font-semibold text-[var(--accent-ink)] hover:underline cursor-pointer shrink-0"
          >
            Exit Lock
          </button>
        </div>
      )}

      {/* =========================================================================
          THE "ONE THING" HERO COCKPIT CARD (Prahari Standards)
          Answers: What to do, Why it matters, 2-Min Next Action, Time, Avoid.
          ========================================================================= */}
      <div 
        className="w-full rounded-2xl border bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--accent-primary)]/40 shadow-[var(--shadow-md)] transition-all overflow-hidden relative"
        style={{
          backgroundImage: 'radial-gradient(ellipse at top right, rgba(245, 158, 11, 0.06), transparent 70%)',
        }}
      >
        {/* Top Status Bar: Priority Badge + Life Pillar + Focus Mode Toggle */}
        <div className="px-5 pt-4 pb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-sans font-bold tracking-wide uppercase bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>#1 Next Best Action</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[var(--text-primary)] bg-[var(--bg-surface-elevated)] border border-[var(--border-default)]">
              <PillarIcon size={12} style={{ color: pillarInfo.color }} />
              <span>{pillarInfo.label} Pillar</span>
            </span>

            {task.quadrant && (
              <span className="text-[11px] font-sans font-bold uppercase text-[var(--text-secondary)]">
                {task.quadrant === 'do' ? 'Q1 · Do Immediately' : task.quadrant === 'decide' ? 'Q2 · Strategic Leverage' : 'Action Queue'}
              </span>
            )}
          </div>

          {/* Quick Header Actions: Zen Focus Mode & Skip */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleFocusMode}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer select-none border ${
                isFocusMode 
                  ? 'bg-amber-500 text-white border-amber-600 shadow-xs' 
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)]'
              }`}
              title={isFocusMode ? "Exit Zen Focus Mode" : "Enter Zen Focus Mode (Distraction-Free)"}
            >
              {isFocusMode ? <EyeOff size={13} /> : <Eye size={13} />}
              <span>{isFocusMode ? 'Zen Active' : 'Zen Focus'}</span>
            </button>

            {onSkipTask && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick('subtle');
                  onSkipTask();
                }}
                className="text-xs font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)] px-2 py-1 rounded-md hover:bg-[var(--bg-surface-elevated)] transition-all cursor-pointer select-none flex items-center gap-1"
                title="Skip to next candidate priority"
              >
                <span>Skip</span>
                <ChevronRight size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Core Cockpit Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Main Action Title */}
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-primary)] leading-snug">
              {task.title}
            </h2>
            {task.body && (
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1.5 line-clamp-2 leading-relaxed">
                {task.body}
              </p>
            )}
          </div>

          {/* =========================================================================
              THE 4 EXECUTION CLARITY PILLARS (Answers the 5 core questions)
              ========================================================================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
            {/* 1. Why it matters (Goal / Purpose) */}
            <div className="relative overflow-hidden p-3.5 sm:p-4 rounded-xl bg-[var(--bg-surface-elevated)]/85 border border-amber-500/25 shadow-[var(--shadow-sm)] flex flex-col justify-between">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-amber-500/50 via-amber-400/20 to-transparent" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Target size={12} className="text-amber-600 dark:text-amber-300" />
                <span>1. Why It Matters</span>
              </span>
              <p className="text-xs sm:text-[13px] font-semibold text-[var(--text-primary)] mt-1.5 leading-snug line-clamp-2 break-words" title={connectedGoal ? connectedGoal.title : `Direct contribution to ${pillarInfo.label} Sovereign Growth`}>
                {connectedGoal ? connectedGoal.title : `${pillarInfo.label} Growth`}
              </p>
            </div>

            {/* 2. Smallest Next Action (2-Min Micro-Starter) */}
            <div className="relative overflow-hidden p-3.5 sm:p-4 rounded-xl bg-[var(--bg-surface-elevated)]/85 border border-emerald-500/25 shadow-[var(--shadow-sm)] flex flex-col justify-between">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-emerald-500/50 via-emerald-400/20 to-transparent" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Zap size={12} className="text-emerald-600 dark:text-emerald-300" />
                <span>2. 2-Min Micro-Start</span>
              </span>
              <p className="text-xs sm:text-[13px] font-medium text-[var(--text-primary)] mt-1.5 leading-snug line-clamp-2 break-words" title={task.microStarter || (smartSubtasks[0] ? smartSubtasks[0].title : "Open files, write first line of output.")}>
                {task.microStarter || (smartSubtasks[0] ? smartSubtasks[0].title : "Open files, write first line.")}
              </p>
            </div>

            {/* 3. Estimated Block & Energy */}
            <div className="relative overflow-hidden p-3.5 sm:p-4 rounded-xl bg-[var(--bg-surface-elevated)]/85 border border-blue-500/25 shadow-[var(--shadow-sm)] flex flex-col justify-between">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-blue-500/50 via-blue-400/20 to-transparent" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                <Clock size={12} className="text-blue-600 dark:text-blue-300" />
                <span>3. Time Block</span>
              </span>
              <p className="text-xs sm:text-[13px] font-semibold text-[var(--text-primary)] mt-1.5 leading-snug">
                {task.estMinutes ? `${task.estMinutes}m Sprint` : '25m Deep Flow'} · High Focus
              </p>
            </div>

            {/* 4. Distraction Shield Rule */}
            <div className="relative overflow-hidden p-3.5 sm:p-4 rounded-xl bg-[var(--bg-surface-elevated)]/85 border border-rose-500/25 shadow-[var(--shadow-sm)] flex flex-col justify-between">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-rose-500/50 via-rose-400/20 to-transparent" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                <ShieldAlert size={12} className="text-rose-600 dark:text-rose-300" />
                <span>4. Distraction Shield</span>
              </span>
              <p className="text-xs sm:text-[13px] font-medium text-[var(--text-secondary)] mt-1.5 leading-snug line-clamp-2 break-words">
                Park incoming thoughts below; no browser tab hops.
              </p>
            </div>
          </div>

          {/* =========================================================================
              EXECUTION ACTION COMMAND BAR (High Affordance, Prahari Quality)
              ========================================================================= */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {/* Primary CTA: Launch 25m Deep Flow */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartFocus(task);
              }}
              className="px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-emerald-950/30 bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition-all flex items-center gap-2 cursor-pointer border border-emerald-400/30 select-none"
              title="Open full distraction-free Pomodoro Flow Cockpit"
            >
              <Zap size={16} strokeWidth={2.5} className="text-white fill-white" />
              <span>Launch Deep Flow (25m)</span>
            </button>

            {/* Secondary CTA: 2-Min Micro-Starter Inline Timer */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMicroTimer}
                className={`px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer select-none border ${
                  isMicroTimerRunning 
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-xs' 
                    : microTimerDone
                    ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'
                    : 'bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border-[var(--border-default)]'
                }`}
                title="Start 120-second countdown to break initial procrastination inertia"
              >
                {isMicroTimerRunning ? <Pause size={14} /> : <Play size={14} />}
                <span>
                  {microTimerDone 
                    ? '🎉 2m In Flow!' 
                    : isMicroTimerRunning 
                    ? `Micro-Start: ${formatSecs(microSecondsLeft)}` 
                    : '⚡ 2-Min Micro-Start'}
                </span>
              </button>

              {(isMicroTimerRunning || microSecondsLeft < 120) && (
                <button
                  type="button"
                  onClick={resetMicroTimer}
                  className="p-3 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] transition-colors cursor-pointer select-none"
                  title="Reset 2-min timer"
                >
                  <RotateCcw size={13} />
                </button>
              )}
            </div>

            {/* Tertiary CTA: Complete Action */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playTaskDone();
                hapticSuccess();
                onCompleteTask(task.id);
              }}
              className="px-4 py-3 rounded-xl text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer select-none"
              title="Mark this action completed (+25 XP) and auto-promote next priority"
            >
              <CheckCircle2 size={15} />
              <span>Mark Done (+{task.quadrant === 'do' ? 100 : 60} XP)</span>
            </button>

            {/* Toggle 3 Micro-Steps Checklist */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick('subtle');
                setShowSubtasks(prev => !prev);
              }}
              className="ml-auto text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-2 rounded-lg hover:bg-[var(--bg-surface-elevated)] transition-all flex items-center gap-1 cursor-pointer select-none"
            >
              <span>3 Micro-Steps</span>
              {showSubtasks ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          </div>

          {/* Micro-Timer Progress Bar (when active) */}
          {(isMicroTimerRunning || (microSecondsLeft < 120 && !microTimerDone)) && (
            <div className="w-full bg-[var(--border-subtle)] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-amber-500 h-full rounded-full transition-all duration-1000"
                style={{ width: `${Math.round(((120 - microSecondsLeft) / 120) * 100)}%` }}
              />
            </div>
          )}

          {/* Quick Execution Unblocker ("Why am I stuck?") */}
          <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-[var(--border-subtle)]/70">
            <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-[var(--text-secondary)] mr-1">
              Stuck? Try:
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick('subtle');
                setShowSubtasks(true);
              }}
              aria-pressed={showSubtasks}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold bg-[var(--bg-surface)] hover:bg-[var(--accent-bg)] text-[var(--text-primary)] hover:text-[var(--accent-ink)] border border-[var(--border-strong)] hover:border-[var(--accent-border)] shadow-2xs active:scale-[0.98] transition-all cursor-pointer"
              title="Break big task into 3 concrete micro-steps"
            >
              <Sparkles size={12} className="text-[var(--accent-ink)] shrink-0" aria-hidden="true" />
              <span>Too Big → Micro-Steps</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isMicroTimerRunning) {
                  soundEngine.playClick('sharp');
                  hapticTap();
                  setIsMicroTimerRunning(true);
                }
              }}
              aria-pressed={isMicroTimerRunning}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold bg-[var(--bg-surface)] hover:bg-[var(--accent-bg)] text-[var(--text-primary)] hover:text-[var(--accent-ink)] border border-[var(--border-strong)] hover:border-[var(--accent-border)] shadow-2xs active:scale-[0.98] transition-all cursor-pointer"
              title="Overcome low motivation with a 2-minute start"
            >
              <Play size={12} className="text-emerald-500 shrink-0" aria-hidden="true" />
              <span>Low Energy → 2-Min Start</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleFocusMode?.()}
              aria-pressed={isFocusMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold bg-[var(--bg-surface)] hover:bg-[var(--accent-bg)] text-[var(--text-primary)] hover:text-[var(--accent-ink)] border border-[var(--border-strong)] hover:border-[var(--accent-border)] shadow-2xs active:scale-[0.98] transition-all cursor-pointer"
              title="Eliminate distractions with Zen Focus"
            >
              <Eye size={12} className="text-amber-500 shrink-0" aria-hidden="true" />
              <span>Distracted → Zen Mode</span>
            </button>
            <button
              type="button"
              onClick={() => onSkipTask?.()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold bg-[var(--bg-surface)] hover:bg-[var(--accent-bg)] text-[var(--text-primary)] hover:text-[var(--accent-ink)] border border-[var(--border-strong)] hover:border-[var(--accent-border)] shadow-2xs active:scale-[0.98] transition-all cursor-pointer"
              title="Rotate to the next highest-leverage task"
            >
              <span>Wrong Timing → Next</span>
              <ChevronRight size={12} className="text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* Expandable 3 Smart Micro-Steps */}
          <AnimatePresence>
            {showSubtasks && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="pt-2 border-t border-[var(--border-subtle)] space-y-2 overflow-hidden"
              >
                <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)] font-mono">
                  <span>DECOMPOSED EXECUTION PATHWAY (LOWER INERTIA):</span>
                  <span>{Object.values(completedSubtaskIds).filter(Boolean).length}/3 Steps Checked</span>
                </div>

                <div className="space-y-1.5">
                  {smartSubtasks.map((st, idx) => {
                    const isDone = Boolean(completedSubtaskIds[st.id]);
                    return (
                      <div
                        key={st.id}
                        onClick={() => toggleSubtask(st.id)}
                        className={`p-2.5 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                          isDone 
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-[var(--text-tertiary)] line-through' 
                            : 'bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40 text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="text-[11px] font-mono font-bold text-[var(--text-tertiary)] shrink-0">
                          0{idx + 1}.
                        </span>
                        {isDone ? (
                          <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                        ) : (
                          <Circle size={16} className="text-[var(--text-tertiary)] shrink-0" />
                        )}
                        <span className="text-xs font-medium flex-1">{st.title}</span>
                      </div>
                    );
                  })}
                </div>

                {allSubtasksChecked && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
                    <span className="font-semibold">All 3 steps completed! Ready to finalize this task?</span>
                    <button
                      type="button"
                      onClick={() => onCompleteTask(task.id)}
                      className="px-3 py-1 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors cursor-pointer"
                    >
                      Complete Task
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* =========================================================================
          TODAY'S TOP 3 PRIORITIES ROW (The "Rule of 3" - Reduces Decision Fatigue)
          ========================================================================= */}
      {!isFocusMode && top3Tasks.length > 1 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
          {top3Tasks.map((t, index) => {
            const isActive = t.id === task.id;
            const pMeta = PILLAR_META[t.pillar || 'mental'] || PILLAR_META.mental;
            const PIcon = pMeta.icon;

            return (
              <button
                type="button"
                key={t.id}
                onClick={() => {
                  if (!isActive) {
                    soundEngine.playClick();
                    hapticTap();
                    onSelectActiveTask(t);
                  }
                }}
                aria-pressed={isActive}
                className={`text-left w-full p-3.5 rounded-2xl border transition-all cursor-pointer select-none flex flex-col justify-between ${
                  isActive
                    ? 'bg-amber-500/8 border-amber-500/45 shadow-xs'
                    : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border-[var(--border-default)]'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className={`text-[11px] font-sans font-bold uppercase tracking-wider ${
                    isActive ? 'text-amber-800 dark:text-amber-300' : 'text-[var(--text-secondary)]'
                  }`}>
                    Priority #0{index + 1} {isActive && '· Active Target'}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                    <PIcon size={10} style={{ color: pMeta.color }} />
                    <span>{pMeta.label}</span>
                  </span>
                </div>
                <p className={`text-xs font-semibold leading-snug truncate w-full ${
                  isActive ? 'text-[var(--text-primary)] font-bold' : 'text-[var(--text-primary)]'
                }`}>
                  {t.title}
                </p>
                <div className="mt-2 flex items-center justify-between w-full text-[11px] font-mono text-[var(--text-secondary)]">
                  <span>{t.estMinutes ? `${t.estMinutes}m` : '25m'}</span>
                  <span className="capitalize">{t.quadrant === 'do' ? 'Q1 Do' : 'Q2 Strategic'}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          STALLED GOAL BRIDGE (Direct Connection: Goal -> Actionable Tasks)
          Section 3: Warn users when goals have no active tasks.
          ========================================================================= */}
      {!isFocusMode && stalledGoals.length > 0 && onGenerateActionsForGoal && (
        <div className="p-3.5 rounded-2xl border bg-amber-500/5 border-amber-500/25 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Compass size={16} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  {isGoalStalled ? 'Stalled Goal · Needs Next Steps' : 'Goal-to-Action Bridge'}
                </span>
              </div>
              <p className="text-xs font-medium text-[var(--text-primary)]">
                Active Goal: <span className="font-bold">"{stalledGoals[0].title}"</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onGenerateActionsForGoal(stalledGoals[0]);
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus size={13} />
            <span>Generate 3 Next Steps</span>
          </button>
        </div>
      )}

      {/* =========================================================================
          DISTRACTION PARKING LOT ("Park It & Stay in Flow")
          Section 2: Save unrelated thoughts without leaving current focus.
          ========================================================================= */}
      <div className="p-3.5 rounded-2xl border bg-[var(--bg-surface)] border-[var(--border-default)] shadow-xs">
        <form onSubmit={handleParkDistraction} className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <label
            htmlFor="distraction-parking-input"
            className="flex items-center gap-1.5 text-[var(--text-secondary)] pl-1 shrink-0 cursor-pointer"
          >
            <Sparkles size={15} className="text-[var(--accent-ink)]" aria-hidden="true" />
            <span className="text-xs font-sans font-bold uppercase tracking-wider hidden sm:inline">
              Distraction Parking
            </span>
          </label>

          <input
            id="distraction-parking-input"
            type="text"
            value={parkingLotText}
            onChange={(e) => setParkingLotText(e.target.value)}
            aria-describedby="distraction-parking-help"
            placeholder="Urge to Google, watch YouTube, or random idea? Type to park & stay in flow..."
            className="flex-1 min-w-[200px] min-h-[40px] rounded-xl px-3.5 py-2 text-xs sm:text-sm bg-[var(--bg-base)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/75 shadow-inner focus:outline-none focus:border-[var(--border-focus)] focus:ring-2 focus:ring-[var(--accent-primary)]/25 transition-all"
          />

          <button
            type="submit"
            disabled={!parkingLotText.trim()}
            title={!parkingLotText.trim() ? 'Type a thought above to enable Park' : 'Save thought to Distraction Parking (Enter)'}
            className="min-h-[40px] px-4 rounded-xl text-xs font-bold text-[var(--accent-ink)] bg-[var(--accent-bg)] border border-[var(--accent-border)] hover:brightness-110 disabled:opacity-55 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <span>Park</span>
            <CornerDownLeft size={12} aria-hidden="true" />
          </button>
        </form>

        <p id="distraction-parking-help" className="text-[11px] font-medium text-[var(--text-secondary)] mt-1.5 pl-1">
          {!parkingLotText.trim()
            ? 'Type a thought to enable Park — saves straight to your backlog without breaking flow.'
            : 'Ready — press Enter or click Park to capture without leaving flow.'}
        </p>

        {parkingLotSuccessMsg && (
          <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mt-1 pl-1 animate-fade-in">
            ✓ {parkingLotSuccessMsg}
          </p>
        )}
      </div>
    </div>
  );
};
