import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { soundEngine } from '../utils/soundEngine';
import { hapticSuccess } from '../utils/haptics';
import type { Item } from '../types';

const ACTIVE_TIMER_KEY = 'sankalp_active_focus_timer_v1';
const SESSION_HISTORY_KEY = 'sankalp_focus_sessions_v1';

export interface FocusSessionRecord {
  id: string;
  taskId: string | null;
  taskTitle: string;
  minutes: number;
  completedAt: number;
}

interface PersistedTimerState {
  isFloaterOpen: boolean;
  isRunning: boolean;
  isCompleted: boolean;
  totalSeconds: number;
  remainingSeconds: number;
  taskTitle: string;
  taskId: string | null;
  lastUpdatedAt: number;
}

function loadSessionHistory(): FocusSessionRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SESSION_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadPersistedTimerState(): { state: Omit<PersistedTimerState, 'lastUpdatedAt'>; autoCompleted?: FocusSessionRecord } {
  const defaults = {
    isFloaterOpen: false,
    isRunning: false,
    isCompleted: false,
    totalSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    taskTitle: 'Deep Focus',
    taskId: null,
  };
  if (typeof localStorage === 'undefined') return { state: defaults };
  try {
    const raw = localStorage.getItem(ACTIVE_TIMER_KEY);
    if (!raw) return { state: defaults };
    const parsed = JSON.parse(raw) as Partial<PersistedTimerState>;
    const totalSeconds = typeof parsed.totalSeconds === 'number' && parsed.totalSeconds > 0 ? parsed.totalSeconds : 25 * 60;
    let remainingSeconds = typeof parsed.remainingSeconds === 'number' && parsed.remainingSeconds >= 0 ? parsed.remainingSeconds : totalSeconds;
    let isRunning = Boolean(parsed.isRunning);
    let isCompleted = Boolean(parsed.isCompleted);
    const taskTitle = typeof parsed.taskTitle === 'string' && parsed.taskTitle ? parsed.taskTitle : 'Deep Focus';
    const taskId = typeof parsed.taskId === 'string' ? parsed.taskId : null;
    let autoCompleted: FocusSessionRecord | undefined;

    if (isRunning && typeof parsed.lastUpdatedAt === 'number') {
      const elapsed = Math.max(0, Math.floor((Date.now() - parsed.lastUpdatedAt) / 1000));
      remainingSeconds = Math.max(0, remainingSeconds - elapsed);
      if (remainingSeconds <= 0) {
        isRunning = false;
        isCompleted = true;
        autoCompleted = {
          id: `fs-${Date.now()}`,
          taskId,
          taskTitle,
          minutes: Math.max(1, Math.round(totalSeconds / 60)),
          completedAt: Date.now(),
        };
      }
    }

    return {
      state: {
        isFloaterOpen: Boolean(parsed.isFloaterOpen),
        isRunning,
        isCompleted,
        totalSeconds,
        remainingSeconds,
        taskTitle,
        taskId,
      },
      autoCompleted,
    };
  } catch {
    return { state: defaults };
  }
}

interface FocusTimerContextValue {
  isFloaterOpen: boolean;
  isRunning: boolean;
  isCompleted: boolean;
  totalSeconds: number;
  remainingSeconds: number;
  taskTitle: string;
  taskId: string | null;
  sessionHistory: FocusSessionRecord[];
  recordSession: (minutes: number, title?: string, id?: string | null) => void;
  openFloater: (opts?: { task?: Item | null; minutes?: number; autoStart?: boolean; remainingSeconds?: number; totalSeconds?: number }) => void;
  closeFloater: () => void;
  toggleFloater: () => void;
  startTimer: () => void;
  pauseTimer: () => void;
  toggleTimer: () => void;
  resetTimer: (minutes?: number) => void;
  setPreset: (minutes: number) => void;
  syncState: (opts: { task?: Item | null; remainingSeconds: number; totalSeconds: number; isRunning: boolean }) => void;
}

const FocusTimerContext = createContext<FocusTimerContextValue | null>(null);

export const FocusTimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialBoot] = useState(() => loadPersistedTimerState());
  const [isFloaterOpen, setIsFloaterOpen] = useState(initialBoot.state.isFloaterOpen);
  const [isRunning, setIsRunning] = useState(initialBoot.state.isRunning);
  const [isCompleted, setIsCompleted] = useState(initialBoot.state.isCompleted);
  const [totalSeconds, setTotalSeconds] = useState(initialBoot.state.totalSeconds);
  const [remainingSeconds, setRemainingSeconds] = useState(initialBoot.state.remainingSeconds);
  const [taskTitle, setTaskTitle] = useState(initialBoot.state.taskTitle);
  const [taskId, setTaskId] = useState<string | null>(initialBoot.state.taskId);
  const [sessionHistory, setSessionHistory] = useState<FocusSessionRecord[]>(() => {
    const existing = loadSessionHistory();
    if (initialBoot.autoCompleted) {
      const next = [initialBoot.autoCompleted, ...existing].slice(0, 100);
      try {
        localStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(next));
      } catch {}
      return next;
    }
    return existing;
  });

  const recordSession = useCallback((minutes: number, title?: string, id?: string | null) => {
    const safeMinutes = Math.max(1, Math.round(minutes));
    const entry: FocusSessionRecord = {
      id: `fs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      taskId: id !== undefined ? id : taskId,
      taskTitle: title || taskTitle || 'Deep Focus',
      minutes: safeMinutes,
      completedAt: Date.now(),
    };
    setSessionHistory((prev) => {
      const next = [entry, ...prev].slice(0, 100);
      try {
        localStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, [taskId, taskTitle]);

  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    try {
      const payload: PersistedTimerState = {
        isFloaterOpen,
        isRunning,
        isCompleted,
        totalSeconds,
        remainingSeconds,
        taskTitle,
        taskId,
        lastUpdatedAt: Date.now(),
      };
      localStorage.setItem(ACTIVE_TIMER_KEY, JSON.stringify(payload));
    } catch {}
  }, [isFloaterOpen, isRunning, isCompleted, totalSeconds, remainingSeconds, taskTitle, taskId]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setIsCompleted(true);
          soundEngine.playLevelUp();
          hapticSuccess();
          recordSession(Math.max(1, Math.round(totalSeconds / 60)));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, totalSeconds, recordSession]);

  const startTimer = useCallback(() => {
    setRemainingSeconds((prev) => (prev <= 0 ? totalSeconds : prev));
    setIsCompleted(false);
    setIsRunning(true);
  }, [totalSeconds]);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
  }, []);

  const toggleTimer = useCallback(() => {
    setIsRunning((prev) => {
      if (!prev && remainingSeconds <= 0) {
        setRemainingSeconds(totalSeconds);
      }
      setIsCompleted(false);
      return !prev;
    });
  }, [remainingSeconds, totalSeconds]);

  const resetTimer = useCallback((minutes?: number) => {
    setIsRunning(false);
    setIsCompleted(false);
    if (minutes && minutes > 0) {
      const secs = minutes * 60;
      setTotalSeconds(secs);
      setRemainingSeconds(secs);
    } else {
      setRemainingSeconds(totalSeconds);
    }
  }, [totalSeconds]);

  const setPreset = useCallback((minutes: number) => {
    const secs = Math.max(1, minutes) * 60;
    setIsRunning(false);
    setIsCompleted(false);
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
  }, []);

  const openFloater = useCallback((opts?: {
    task?: Item | null;
    minutes?: number;
    autoStart?: boolean;
    remainingSeconds?: number;
    totalSeconds?: number;
  }) => {
    if (opts?.task) {
      setTaskTitle(opts.task.title);
      setTaskId(opts.task.id);
    }
    if (typeof opts?.totalSeconds === 'number' && typeof opts?.remainingSeconds === 'number') {
      setTotalSeconds(opts.totalSeconds);
      setRemainingSeconds(opts.remainingSeconds);
      setIsCompleted(opts.remainingSeconds <= 0);
    } else if (typeof opts?.minutes === 'number') {
      const secs = Math.max(1, opts.minutes) * 60;
      setTotalSeconds(secs);
      setRemainingSeconds(secs);
      setIsCompleted(false);
    }
    if (typeof opts?.autoStart === 'boolean') {
      setIsRunning(opts.autoStart);
    }
    setIsFloaterOpen(true);
  }, []);

  const syncState = useCallback((opts: {
    task?: Item | null;
    remainingSeconds: number;
    totalSeconds: number;
    isRunning: boolean;
  }) => {
    if (opts.task) {
      setTaskTitle(opts.task.title);
      setTaskId(opts.task.id);
    }
    setTotalSeconds(opts.totalSeconds);
    setRemainingSeconds(opts.remainingSeconds);
    setIsRunning(opts.isRunning);
    setIsCompleted(opts.remainingSeconds <= 0);
  }, []);

  const closeFloater = useCallback(() => {
    setIsFloaterOpen(false);
  }, []);

  const toggleFloater = useCallback(() => {
    setIsFloaterOpen((prev) => !prev);
  }, []);

  return (
    <FocusTimerContext.Provider
      value={{
        isFloaterOpen,
        isRunning,
        isCompleted,
        totalSeconds,
        remainingSeconds,
        taskTitle,
        taskId,
        sessionHistory,
        recordSession,
        openFloater,
        closeFloater,
        toggleFloater,
        startTimer,
        pauseTimer,
        toggleTimer,
        resetTimer,
        setPreset,
        syncState,
      }}
    >
      {children}
    </FocusTimerContext.Provider>
  );
};

export function useFocusTimer(): FocusTimerContextValue {
  const ctx = useContext(FocusTimerContext);
  if (!ctx) {
    throw new Error('useFocusTimer must be used within a FocusTimerProvider');
  }
  return ctx;
}

export function useFocusTimerOptional(): FocusTimerContextValue | null {
  return useContext(FocusTimerContext);
}
