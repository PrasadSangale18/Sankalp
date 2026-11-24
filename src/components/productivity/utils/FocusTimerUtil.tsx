import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  RotateCcw, 
  Trash2, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star,
  Zap
} from 'lucide-react';

export interface SessionItem {
  id: string;
  task: string;
  durationMinutes: number;
  completedAt: number;
}

export interface FocusBoosterPreset {
  id: string;
  name: string;
  tagline: string;
  focusMinutes: number;
  breakMinutes: number;
  badge: string;
  isFlowtime?: boolean;
}

export const DEVOT_FOCUS_BOOSTERS: FocusBoosterPreset[] = [
  {
    id: 'pomodoro',
    name: 'Pomodoro Classic',
    tagline: '25m Sprint / 5m Rest',
    focusMinutes: 25,
    breakMinutes: 5,
    badge: '🍅 25/5'
  },
  {
    id: 'desktime-52-17',
    name: '52/17 Method',
    tagline: 'DeskTime Empirical Peak Output',
    focusMinutes: 52,
    breakMinutes: 17,
    badge: '⚡ 52/17'
  },
  {
    id: 'ultradian-90-20',
    name: 'Ultradian Deep Work',
    tagline: '90m Biological Cycle / 20m Break',
    focusMinutes: 90,
    breakMinutes: 20,
    badge: '🧠 90/20'
  },
  {
    id: 'flowtime',
    name: 'Flowtime Engine',
    tagline: 'Uncapped Flow State without Pressure',
    focusMinutes: 60,
    breakMinutes: 15,
    badge: '🌊 Flowtime',
    isFlowtime: true
  }
];

const PRESET_DURATIONS = [15, 25, 45, 60, 90, 120];

export const FocusTimerUtil: React.FC = () => {
  const [taskName, setTaskName] = useState('');
  const [selectedDuration, setSelectedDuration] = useState(45);
  const [selectedBoosterId, setSelectedBoosterId] = useState<string | null>(null);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [focusMinutes, setFocusMinutes] = useState(45);
  const [breakMinutes, setBreakMinutes] = useState(10);
  const [customFocusInput, setCustomFocusInput] = useState(45);
  const [customBreakInput, setCustomBreakInput] = useState(10);

  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoBreak, setAutoBreak] = useState(true);

  const [sessions, setSessions] = useState<SessionItem[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_focus_mode_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  const soundRef = useRef<boolean>(soundEnabled);
  const autoBreakRef = useRef<boolean>(autoBreak);

  useEffect(() => {
    soundRef.current = soundEnabled;
    autoBreakRef.current = autoBreak;
  }, [soundEnabled, autoBreak]);

  const playChime = () => {
    if (!soundRef.current) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch {}
  };

  const saveSessions = (newSessions: SessionItem[]) => {
    setSessions(newSessions);
    try {
      localStorage.setItem('sankalp_util_focus_mode_sessions', JSON.stringify(newSessions));
    } catch (e) {
      console.error(e);
    }
  };

  // Timer Tick
  useEffect(() => {
    let timer: any = null;
    if (isRunning) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            playChime();
            if (mode === 'focus') {
              const newSession: SessionItem = {
                id: Date.now().toString(),
                task: taskName.trim() || 'General Focus Session',
                durationMinutes: focusMinutes,
                completedAt: Date.now()
              };
              saveSessions([newSession, ...sessions]);

              if (autoBreakRef.current) {
                setMode('break');
                return breakMinutes * 60;
              } else {
                setIsRunning(false);
                return focusMinutes * 60;
              }
            } else {
              // Break finished
              setMode('focus');
              setIsRunning(false);
              return focusMinutes * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRunning, mode, focusMinutes, breakMinutes, taskName, sessions]);

  // Set Preset Duration
  const handleSelectPreset = (mins: number) => {
    setSelectedBoosterId(null);
    setSelectedDuration(mins);
    setFocusMinutes(mins);
    setCustomFocusInput(mins);
    if (!isRunning && mode === 'focus') {
      setTimeLeft(mins * 60);
    }
  };

  // Set Science-Backed Booster Preset
  const handleSelectBooster = (booster: FocusBoosterPreset) => {
    setSelectedBoosterId(booster.id);
    setSelectedDuration(booster.focusMinutes);
    setFocusMinutes(booster.focusMinutes);
    setBreakMinutes(booster.breakMinutes);
    setCustomFocusInput(booster.focusMinutes);
    setCustomBreakInput(booster.breakMinutes);
    setMode('focus');
    setIsRunning(false);
    setTimeLeft(booster.focusMinutes * 60);
  };

  // Switch between Focus and Break modes
  const handleSwitchMode = (targetMode: 'focus' | 'break') => {
    setMode(targetMode);
    setIsRunning(false);
    if (targetMode === 'focus') {
      setTimeLeft(focusMinutes * 60);
    } else {
      setTimeLeft(breakMinutes * 60);
    }
  };

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleSkip = () => {
    setIsRunning(false);
    if (mode === 'focus') {
      setMode('break');
      setTimeLeft(breakMinutes * 60);
    } else {
      setMode('focus');
      setTimeLeft(focusMinutes * 60);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(mode === 'focus' ? focusMinutes * 60 : breakMinutes * 60);
  };

  const handleApplyCustom = () => {
    const fM = Math.max(1, Number(customFocusInput) || 1);
    const bM = Math.max(1, Number(customBreakInput) || 1);
    setFocusMinutes(fM);
    setBreakMinutes(bM);
    setSelectedDuration(fM);
    if (!isRunning) {
      setTimeLeft(mode === 'focus' ? fM * 60 : bM * 60);
    }
  };

  const handleClearHistory = () => {
    if (sessions.length === 0) return;
    if (window.confirm('Clear all session history?')) {
      saveSessions([]);
    }
  };


  // Metrics
  const totalFocusMins = useMemo(() => {
    return sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  }, [sessions]);

  const longestSessionMins = useMemo(() => {
    if (sessions.length === 0) return 0;
    return Math.max(...sessions.map(s => s.durationMinutes));
  }, [sessions]);

  // Formatted timer clock
  const formattedTime = useMemo(() => {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }, [timeLeft]);

  return (
    <div className={`w-full max-w-4xl mx-auto space-y-6 text-slate-100 transition-all ${isFullscreen ? 'fixed inset-0 z-50 p-6 bg-[#0E1318] overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Concentric Bullseye Icon */}
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 shadow-sm">
              <svg className="w-6 h-6 text-slate-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Focus Mode Timer
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#2E7D5B]/10 text-[#2E7D5B] dark:text-[#72C68B] border border-[#2E7D5B]/20 dark:border-[#39845A]/20">
                Tool #7 • Empirical Focus
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-400">
            <button 
              type="button" 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Split view"
            >
              <Columns2 size={18} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsFullscreen(f => !f)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button 
              type="button" 
              onClick={() => setIsBookmarked(b => !b)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Bookmark tool"
            >
              <Bookmark size={18} className={isBookmarked ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[#2E7D5B] dark:text-[#72C68B]' : ''} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Star tool"
            >
              <Star size={18} className={isStarred ? 'fill-[#2E7D5B] dark:fill-[#72C68B] text-[#2E7D5B] dark:text-[#72C68B]' : ''} />
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
          Enter deep work mode with a distraction-free timer and science-backed focus ratios (DEVOT / DeskTime 52/17 and Ultradian 90/20). Set your focus duration, label your task, and track completed sessions.
        </p>
      </div>

      {/* TASK INPUT */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-300">What are you working on?</label>
        <input
          type="text"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          placeholder="e.g. Write report, Study chapter 5, Code review..."
          className="w-full bg-[#141A22] border border-[#414441] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-500 transition-colors font-sans"
        />
      </div>

      {/* SCIENCE-BACKED FOCUS BOOSTERS (DEVOT / EMPIRICAL RATIOS) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <Zap size={13} className="text-[#2E7D5B] dark:text-[#72C68B]" />
            <span>Science-Backed Focus Boosters (DEVOT / Empirical Ratios)</span>
          </label>
          <span className="text-[11px] text-slate-500">Auto-tunes work/rest ratio</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {DEVOT_FOCUS_BOOSTERS.map((booster) => {
            const isSelected = selectedBoosterId === booster.id;
            return (
              <button
                key={booster.id}
                type="button"
                onClick={() => handleSelectBooster(booster)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'bg-[#2E7D5B] dark:bg-[#39845A]/15 border-[#2E7D5B] dark:border-[#39845A] shadow-xs'
                    : 'bg-[#141A22] border-[#414441] hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${isSelected ? 'text-[#2E7D5B] dark:text-[#72C68B]' : 'text-slate-200'}`}>
                    {booster.name}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60">
                    {booster.badge}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  {booster.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* PRESET DURATIONS */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-300">Custom Intervals</label>
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_DURATIONS.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => handleSelectPreset(mins)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedDuration === mins && !selectedBoosterId
                  ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-sm'
                  : 'bg-[#141A22] border border-[#414441] text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              {mins} min
            </button>
          ))}
        </div>
      </div>

      {/* TIMER CARD */}
      <div className="p-6 rounded-2xl bg-[#141A22] border border-[#414441] flex flex-col items-center justify-center space-y-6">
        {/* Mode Pill Toggle (Focus / Break) */}
        <div className="flex items-center p-0.5 rounded-lg bg-[#2a2b2a] border border-[#414441]">
          <button
            type="button"
            onClick={() => handleSwitchMode('focus')}
            className={`px-4 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'focus' ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Focus
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('break')}
            className={`px-4 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'break' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Break
          </button>
        </div>

        {/* Circular Dial */}
        <div className={`w-64 h-64 rounded-full border-[3px] flex flex-col items-center justify-center transition-all ${
          mode === 'focus' 
            ? 'border-[#2E7D5B] dark:border-[#39845A] shadow-lg shadow-[#2E7D5B]/10' 
            : 'border-emerald-500 shadow-lg shadow-emerald-500/10'
        }`}>
          <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-1">
            {mode === 'focus' ? 'Focus' : 'Break'}
          </span>
          <span className="text-5xl font-mono font-normal tracking-tight text-white select-none">
            {formattedTime}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleStartPause}
            className="px-6 py-2.5 rounded-lg bg-[#2E7D5B] dark:bg-[#39845A] hover:bg-[#2E7D5B] dark:bg-[#39845A] text-white font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-sm active:scale-95"
          >
            {isRunning ? (
              <>
                <Pause size={14} className="fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play size={14} className="fill-current" />
                <span>Start</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="px-4 py-2.5 rounded-lg border border-[#414441] hover:bg-[#1E2631] text-slate-300 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Skip current session"
          >
            <SkipForward size={14} />
            <span>Skip</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 rounded-lg border border-[#414441] hover:bg-[#1E2631] text-slate-300 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Reset timer"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-6 text-xs text-slate-400 pt-1 select-none">
          <label className="flex items-center gap-2 cursor-pointer hover:text-slate-200">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-3.5 h-3.5 rounded accent-[#2E7D5B] dark:accent-[#39845A] cursor-pointer"
            />
            <span>Sound</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer hover:text-slate-200">
            <input
              type="checkbox"
              checked={autoBreak}
              onChange={(e) => setAutoBreak(e.target.checked)}
              className="w-3.5 h-3.5 rounded accent-[#2E7D5B] dark:accent-[#39845A] cursor-pointer"
            />
            <span>Auto-break</span>
          </label>
        </div>
      </div>

      {/* 4 STAT METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-[#2E7D5B] dark:text-[#72C68B] font-mono">{sessions.length}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Sessions
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-cyan-400 font-mono">{totalFocusMins}m</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Focus Time
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-emerald-400 font-mono">{sessions.length}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Streak
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-[#2E7D5B] dark:text-[#72C68B] font-mono">{longestSessionMins}m</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Longest
          </div>
        </div>
      </div>

      {/* CUSTOM DURATION SECTION */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-semibold text-slate-200">Custom Duration</h2>
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <label className="text-xs text-slate-400">Focus (min)</label>
            <input
              type="number"
              min="1"
              max="240"
              value={customFocusInput}
              onChange={(e) => setCustomFocusInput(parseInt(e.target.value) || 1)}
              className="w-24 bg-[#141A22] border border-[#414441] rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400">Break (min)</label>
            <input
              type="number"
              min="1"
              max="60"
              value={customBreakInput}
              onChange={(e) => setCustomBreakInput(parseInt(e.target.value) || 1)}
              className="w-24 bg-[#141A22] border border-[#414441] rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-slate-500 font-mono"
            />
          </div>

          <button
            type="button"
            onClick={handleApplyCustom}
            className="px-3.5 py-1.5 rounded-md bg-[#323D4D] hover:bg-[#3D4B5D] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Apply
          </button>
        </div>
      </div>

      {/* SESSION HISTORY SECTION */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">Session History</h2>
          <button
            type="button"
            onClick={handleClearHistory}
            disabled={sessions.length === 0}
            className="px-2.5 py-1 rounded-md border border-[#414441] hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 disabled:opacity-40 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
        </div>

        <div className="border border-[#414441] rounded-xl overflow-hidden bg-[#141A22]">
          <div className="grid grid-cols-12 px-4 py-2 border-b border-[#414441] text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span className="col-span-1">#</span>
            <span className="col-span-6">Task</span>
            <span className="col-span-3">Duration</span>
            <span className="col-span-2 text-right">Status</span>
          </div>

          {sessions.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No sessions yet. Start your first focus session.
            </div>
          ) : (
            <div className="divide-y divide-[#414441]/60 max-h-60 overflow-y-auto">
              {sessions.map((s, idx) => (
                <div key={s.id} className="grid grid-cols-12 px-4 py-2.5 text-xs text-slate-200 font-sans items-center">
                  <span className="col-span-1 text-slate-500 font-mono">{sessions.length - idx}</span>
                  <span className="col-span-6 font-medium text-slate-100 truncate">{s.task}</span>
                  <span className="col-span-3 font-mono text-slate-300">{s.durationMinutes}m</span>
                  <span className="col-span-2 text-right">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Completed
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      </div>
  );
};
