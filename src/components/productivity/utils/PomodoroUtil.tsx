import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Volume2, VolumeX, CheckCircle, Flame } from 'lucide-react';

type PomodoroMode = 'pomodoro' | 'shortBreak' | 'longBreak';

const DEFAULT_DURATIONS: Record<PomodoroMode, number> = {
  pomodoro: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export const PomodoroUtil: React.FC = () => {
  const [mode, setMode] = useState<PomodoroMode>('pomodoro');
  const [timeLeft, setTimeLeft] = useState(DEFAULT_DURATIONS.pomodoro);
  const [isRunning, setIsRunning] = useState(false);
  const [completedCycles, setCompletedCycles] = useState(() => {
    const saved = localStorage.getItem('sankalp_util_pomodoro_completed');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [todayMinutes, setTodayMinutes] = useState(() => {
    const saved = localStorage.getItem('sankalp_util_pomodoro_today_min');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [soundEnabled, setSoundEnabled] = useState(true);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playChime = () => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3); // A5
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch {
      // Audio fallback
    }
  };

  useEffect(() => {
    let timer: any = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      playChime();
      setIsRunning(false);
      if (mode === 'pomodoro') {
        const newCycles = completedCycles + 1;
        setCompletedCycles(newCycles);
        localStorage.setItem('sankalp_util_pomodoro_completed', newCycles.toString());
        
        const newMins = todayMinutes + 25;
        setTodayMinutes(newMins);
        localStorage.setItem('sankalp_util_pomodoro_today_min', newMins.toString());

        if (newCycles % 4 === 0) {
          switchMode('longBreak');
        } else {
          switchMode('shortBreak');
        }
      } else {
        switchMode('pomodoro');
      }
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, mode]);

  const switchMode = (newMode: PomodoroMode) => {
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(DEFAULT_DURATIONS[newMode]);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(DEFAULT_DURATIONS[mode]);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentDuration = DEFAULT_DURATIONS[mode];
  const progressPercent = Math.max(0, Math.min(100, ((currentDuration - timeLeft) / currentDuration) * 100));

  return (
    <div className="w-full max-w-xl mx-auto p-6 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>Pomodoro Focus Timer</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Proven 25/5 interval system for peak mental stamina</p>
        </div>
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`p-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
            soundEnabled 
              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-400' 
              : 'bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.08] text-slate-400'
          }`}
          title={soundEnabled ? 'Sound alert enabled' : 'Sound alert muted'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </div>

      {/* Mode Selector Tabs */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-[#0B0F15] rounded-xl mb-8">
        {(['pomodoro', 'shortBreak', 'longBreak'] as PomodoroMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === m 
                ? 'bg-white dark:bg-[#1E293B] text-indigo-600 dark:text-indigo-400 shadow-xs' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {m === 'pomodoro' ? 'Focus (25m)' : m === 'shortBreak' ? 'Short Break (5m)' : 'Long Break (15m)'}
          </button>
        ))}
      </div>

      {/* Timer Display */}
      <div className="flex flex-col items-center justify-center py-6 relative">
        <div className="relative w-56 h-56 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-slate-100 dark:stroke-slate-800"
              strokeWidth="5"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-indigo-600 dark:stroke-indigo-400 transition-all duration-300"
              strokeWidth="5"
              strokeDasharray={276.46}
              strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-4xl sm:text-5xl font-mono font-extrabold text-slate-900 dark:text-white tracking-tight">
              {formatTime(timeLeft)}
            </span>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mt-1">
              {mode === 'pomodoro' ? 'Deep Work' : 'Recharge'}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mt-6">
        <button
          type="button"
          onClick={handleReset}
          className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
          title="Reset Interval"
        >
          <RotateCcw size={18} />
        </button>

        <button
          type="button"
          onClick={() => setIsRunning(!isRunning)}
          className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/25 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
        >
          {isRunning ? <Pause size={18} /> : <Play size={18} />}
          <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (mode === 'pomodoro') switchMode('shortBreak');
            else switchMode('pomodoro');
          }}
          className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
          title="Skip Interval"
        >
          <SkipForward size={18} />
        </button>
      </div>

      {/* Cycle Stats */}
      <div className="grid grid-cols-2 gap-3 mt-8 pt-6 border-t border-slate-100 dark:border-[#1E293B]">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200/60 dark:border-white/[0.04] flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <CheckCircle size={16} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block">Completed Today</span>
            <span className="text-base font-bold text-slate-900 dark:text-white font-mono">{completedCycles} Pomodoros</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200/60 dark:border-white/[0.04] flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Flame size={16} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block">Total Focus Time</span>
            <span className="text-base font-bold text-slate-900 dark:text-white font-mono">{todayMinutes} mins</span>
          </div>
        </div>
      </div>
    </div>
  );
};
