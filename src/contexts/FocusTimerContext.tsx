import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { soundEngine } from '../utils/soundEngine';
import { hapticSuccess } from '../utils/haptics';
import type { Item } from '../types';

interface FocusTimerContextValue {
  isFloaterOpen: boolean;
  isRunning: boolean;
  isCompleted: boolean;
  totalSeconds: number;
  remainingSeconds: number;
  taskTitle: string;
  taskId: string | null;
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
  const [isFloaterOpen, setIsFloaterOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [taskTitle, setTaskTitle] = useState('Deep Focus');
  const [taskId, setTaskId] = useState<string | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setIsCompleted(true);
          soundEngine.playLevelUp();
          hapticSuccess();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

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
