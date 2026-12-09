import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Timer, 
  Columns2, 
  Maximize2, 
  Minimize2, 
  Bookmark, 
  Star, 
  Play, 
  Pause, 
  SkipForward, 
  RotateCcw, 
  Trash2 
} from 'lucide-react';

export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';

interface PomodoroSettings {
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  perCycle: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  playSound: boolean;
}

interface PomodoroSession {
  id: string;
  type: 'Focus' | 'Short Break' | 'Long Break';
  durationMin: number;
  completedAt: string;
}

interface TodayStats {
  pomodoros: number;
  focusMinutes: number;
  breakMinutes: number;
  fullCycles: number;
  dateStr: string;
}

const DEFAULT_SETTINGS: PomodoroSettings = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  perCycle: 4,
  autoStartBreaks: true,
  autoStartFocus: false,
  playSound: true
};

export const PomodoroUtil: React.FC = () => {
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Settings
  const [settings, setSettings] = useState<PomodoroSettings>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_pomodoro_settings');
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_SETTINGS;
  });

  // Stats
  const [stats, setStats] = useState<TodayStats>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_pomodoro_stats');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.dateStr === new Date().toISOString().slice(0, 10)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return { pomodoros: 0, focusMinutes: 0, breakMinutes: 0, fullCycles: 0, dateStr: new Date().toISOString().slice(0, 10) };
  });

  // Logs
  const [logs, setLogs] = useState<PomodoroSession[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_pomodoro_logs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Timer state
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [timeLeft, setTimeLeft] = useState(() => settings.focusMin * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [currentCycleIndex, setCurrentCycleIndex] = useState(0); // 0 to perCycle - 1
  const [activeProtocol, setActiveProtocol] = useState<'standard' | 'branson' | 'detox'>('standard');
  const [bransonTopic, setBransonTopic] = useState('');
  const [bransonDecision, setBransonDecision] = useState('');

  // Top header button toggles
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Play audio chime
  const playChime = () => {
    if (!settings.playSound) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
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

  // Save settings
  const updateSettings = (partial: Partial<PomodoroSettings>) => {
    const updated = { ...settings, ...partial };
    setSettings(updated);
    try {
      localStorage.setItem('sankalp_util_pomodoro_settings', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Save stats
  const saveStats = (newStats: TodayStats) => {
    setStats(newStats);
    try {
      localStorage.setItem('sankalp_util_pomodoro_stats', JSON.stringify(newStats));
    } catch (e) {
      console.error(e);
    }
  };

  // Save logs
  const saveLogs = (newLogs: PomodoroSession[]) => {
    setLogs(newLogs);
    try {
      localStorage.setItem('sankalp_util_pomodoro_logs', JSON.stringify(newLogs));
    } catch (e) {
      console.error(e);
    }
  };

  // Switch timer mode
  const switchMode = (newMode: PomodoroMode, autoStart = false) => {
    setActiveProtocol('standard');
    setMode(newMode);
    let dur = settings.focusMin;
    if (newMode === 'shortBreak') dur = settings.shortBreakMin;
    if (newMode === 'longBreak') dur = settings.longBreakMin;
    setTimeLeft(dur * 60);
    setIsRunning(autoStart);
  };

  const startBransonSprint = () => {
    setActiveProtocol('branson');
    setMode('focus');
    setTimeLeft(10 * 60);
    setIsRunning(false);
  };

  const startDigitalDetox = () => {
    setActiveProtocol('detox');
    setMode('shortBreak');
    setTimeLeft(5 * 60);
    setIsRunning(false);
  };

  // Countdown effect
  useEffect(() => {
    let timer: any = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      timer = setTimeout(() => {
        playChime();

      // Session finished
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (mode === 'focus') {
        const dur = activeProtocol === 'branson' ? 10 : settings.focusMin;
        const newPomodoros = stats.pomodoros + 1;
        const newFocusMins = stats.focusMinutes + dur;
        const nextCycleIdx = currentCycleIndex + 1;
        let newFullCycles = stats.fullCycles;

        if (nextCycleIdx >= settings.perCycle) {
          newFullCycles += 1;
          setCurrentCycleIndex(0);
        } else {
          setCurrentCycleIndex(nextCycleIdx);
        }

        const updatedStats: TodayStats = {
          ...stats,
          pomodoros: newPomodoros,
          focusMinutes: newFocusMins,
          fullCycles: newFullCycles,
          dateStr: todayStr
        };
        saveStats(updatedStats);

        const newLog: PomodoroSession = {
          id: Date.now().toString(),
          type: 'Focus',
          durationMin: dur,
          completedAt: timeStr
        };
        saveLogs([newLog, ...logs]);

        if (activeProtocol === 'branson') {
          setActiveProtocol('standard');
        }

        // Transition to break
        if (nextCycleIdx >= settings.perCycle) {
          switchMode('longBreak', settings.autoStartBreaks);
        } else {
          switchMode('shortBreak', settings.autoStartBreaks);
        }
      } else {
        // Break finished
        const dur = activeProtocol === 'detox' ? 5 : (mode === 'shortBreak' ? settings.shortBreakMin : settings.longBreakMin);
        const updatedStats: TodayStats = {
          ...stats,
          breakMinutes: stats.breakMinutes + dur,
          dateStr: todayStr
        };
        saveStats(updatedStats);

        const newLog: PomodoroSession = {
          id: Date.now().toString(),
          type: mode === 'shortBreak' ? 'Short Break' : 'Long Break',
          durationMin: dur,
          completedAt: timeStr
        };
        saveLogs([newLog, ...logs]);

        if (activeProtocol === 'detox') {
          setActiveProtocol('standard');
        }

        switchMode('focus', settings.autoStartFocus);
      }
      }, 0);
    }
    return () => {
      if (timer) {
        clearInterval(timer);
        clearTimeout(timer);
      }
    };
  }, [isRunning, timeLeft, mode, currentCycleIndex, settings, stats, logs, todayStr, activeProtocol]);

  // Handle Skip
  const handleSkip = () => {
    setIsRunning(false);
    if (activeProtocol !== 'standard') {
      setActiveProtocol('standard');
    }
    if (mode === 'focus') {
      const nextCycleIdx = currentCycleIndex + 1;
      if (nextCycleIdx >= settings.perCycle) {
        setCurrentCycleIndex(0);
        switchMode('longBreak', false);
      } else {
        setCurrentCycleIndex(nextCycleIdx);
        switchMode('shortBreak', false);
      }
    } else {
      switchMode('focus', false);
    }
  };

  // Handle Reset
  const handleReset = () => {
    setIsRunning(false);
    if (activeProtocol === 'branson') {
      setTimeLeft(10 * 60);
      return;
    }
    if (activeProtocol === 'detox') {
      setTimeLeft(5 * 60);
      return;
    }
    let dur = settings.focusMin;
    if (mode === 'shortBreak') dur = settings.shortBreakMin;
    if (mode === 'longBreak') dur = settings.longBreakMin;
    setTimeLeft(dur * 60);
  };

  // Clear Stats & Logs
  const handleClearStats = () => {
    if (window.confirm('Clear all of today\'s statistics and session logs?')) {
      saveStats({ pomodoros: 0, focusMinutes: 0, breakMinutes: 0, fullCycles: 0, dateStr: todayStr });
      saveLogs([]);
      setCurrentCycleIndex(0);
    }
  };

  // Calculate Progress Percent for circular ring
  const totalDuration = useMemo(() => {
    if (activeProtocol === 'branson') return 10 * 60;
    if (activeProtocol === 'detox') return 5 * 60;
    if (mode === 'focus') return settings.focusMin * 60;
    if (mode === 'shortBreak') return settings.shortBreakMin * 60;
    return settings.longBreakMin * 60;
  }, [mode, settings, activeProtocol]);

  const progressPercent = Math.max(0, Math.min(100, ((totalDuration - timeLeft) / totalDuration) * 100));

  // Time formatting MM:SS
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;


  return (
    <div className={`w-full max-w-2xl mx-auto space-y-6 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#141A22] p-6 overflow-y-auto max-w-none' : ''}`}>
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Timer className="w-8 h-8 text-slate-300 shrink-0" strokeWidth={1.8} />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Pomodoro Timer
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Stay focused with the Pomodoro Technique. Work in timed intervals, take regular breaks, and track your productivity statistics.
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

      {/* MODE SELECTOR PILL */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-lg bg-[#2a2b2a] border border-[#414441] p-0.5">
          <button
            type="button"
            onClick={() => switchMode('focus', false)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'focus' && activeProtocol === 'standard'
                ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Focus
          </button>
          <button
            type="button"
            onClick={() => switchMode('shortBreak', false)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'shortBreak' && activeProtocol === 'standard'
                ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Short Break
          </button>
          <button
            type="button"
            onClick={() => switchMode('longBreak', false)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'longBreak' && activeProtocol === 'standard'
                ? 'bg-[#2E7D5B] dark:bg-[#39845A] text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Long Break
          </button>
        </div>
      </div>

      {/* PROTOCOL PRESETS */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={startBransonSprint}
          className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
            activeProtocol === 'branson'
              ? 'bg-purple-500/20 text-purple-300 border-purple-500/50 shadow-sm'
              : 'bg-[#20252b] text-slate-400 border-slate-700/60 hover:text-slate-200 hover:border-slate-600'
          }`}
          title="Richard Branson 10-Min Rule: 1 Topic • 1 Decision • 10 Minutes"
        >
          <span>🚀 Branson 10m Decision Sprint</span>
        </button>
        <button
          type="button"
          onClick={startDigitalDetox}
          className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
            activeProtocol === 'detox'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm'
              : 'bg-[#20252b] text-slate-400 border-slate-700/60 hover:text-slate-200 hover:border-slate-600'
          }`}
          title="Digital Detox Protocol: 5m Screen-Free Mental Reset"
        >
          <span>🌿 5m Digital Detox</span>
        </button>
      </div>

      {/* Protocol Contextual Banners */}
      {activeProtocol === 'branson' && (
        <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 text-center space-y-2 max-w-md mx-auto">
          <div className="text-xs font-bold text-purple-300 flex items-center justify-center gap-1.5">
            <span>⚡ Richard Branson 10-Minute Rule</span>
            <span className="text-[10px] font-mono opacity-80">(Parkinson's Law Defense)</span>
          </div>
          <p className="text-[11px] text-purple-200/80 leading-tight">
            Work expands to fill scheduled time. <strong>1 topic • 1 decision • 10 minutes.</strong>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
            <input
              type="text"
              placeholder="Single Topic..."
              value={bransonTopic}
              onChange={(e) => setBransonTopic(e.target.value)}
              className="px-2.5 py-1 rounded bg-[#181a20] border border-purple-500/30 text-xs text-purple-100 placeholder-purple-400/50 outline-none"
            />
            <input
              type="text"
              placeholder="Mandatory Decision Target..."
              value={bransonDecision}
              onChange={(e) => setBransonDecision(e.target.value)}
              className="px-2.5 py-1 rounded bg-[#181a20] border border-purple-500/30 text-xs text-purple-100 placeholder-purple-400/50 outline-none"
            />
          </div>
        </div>
      )}

      {activeProtocol === 'detox' && (
        <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-center space-y-1.5 max-w-md mx-auto">
          <div className="text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5">
            <span>🌿 Digital Detox Micro-Reset</span>
          </div>
          <p className="text-[11px] text-emerald-200/80 leading-relaxed">
            Step away from all screens. Walk, hydrate, or stretch. Return with restored optical nerve focus and superior clarity.
          </p>
        </div>
      )}

      {/* CIRCULAR DIAL & COUNTDOWN DISPLAY */}
      <div className="flex flex-col items-center justify-center py-2 space-y-4">
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background Track */}
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-[#1E2530]"
              strokeWidth="4"
              fill="transparent"
            />
            {/* Nature Green Progress Ring */}
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-[#2E7D5B] dark:stroke-[#72C68B] transition-all duration-300"
              strokeWidth="4"
              strokeDasharray={276.46}
              strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Central Label & Digital Time */}
          <div className="absolute flex flex-col items-center justify-center space-y-1">
            <span className="text-xs font-semibold tracking-widest uppercase text-slate-400 font-mono">
              {activeProtocol === 'branson' 
                ? 'BRANSON 10M SPRINT' 
                : activeProtocol === 'detox' 
                  ? 'DIGITAL DETOX' 
                  : mode === 'focus' 
                    ? 'FOCUS' 
                    : mode === 'shortBreak' 
                      ? 'SHORT BREAK' 
                      : 'LONG BREAK'}
            </span>
            <span className="text-4xl sm:text-5xl font-mono font-black text-slate-100 tracking-tight">
              {timeFormatted}
            </span>
          </div>
        </div>

        {/* Cycle Progress Dots */}
        <div className="flex items-center gap-2">
          {Array.from({ length: settings.perCycle }).map((_, idx) => {
            const isCompletedInCycle = idx < currentCycleIndex;
            const isCurrent = idx === currentCycleIndex;
            return (
              <span
                key={idx}
                className={`w-2 h-2 rounded-full transition-all ${
                  isCompletedInCycle
                    ? 'bg-[#2E7D5B] dark:bg-[#72C68B]'
                    : isCurrent
                      ? 'border border-[var(--accent-primary)] dark:border-[#72C68B] bg-transparent'
                      : 'border border-[#414441] bg-transparent'
                }`}
                title={`Pomodoro ${idx + 1} of ${settings.perCycle}`}
              />
            );
          })}
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-2.5 pt-1">
          {/* Start / Pause */}
          <button
            type="button"
            onClick={() => setIsRunning(!isRunning)}
            className="px-6 py-2 rounded-lg bg-slate-200 hover:bg-white text-slate-900 font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            {isRunning ? <Pause size={13} className="fill-slate-900" /> : <Play size={13} className="fill-slate-900" />}
            <span>{isRunning ? 'Pause' : 'Start'}</span>
          </button>

          {/* Skip */}
          <button
            type="button"
            onClick={handleSkip}
            className="px-3.5 py-2 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <SkipForward size={13} />
            <span>Skip</span>
          </button>

          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-lg bg-[#2a2b2a] hover:bg-[#414441] border border-[#414441] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* TODAY'S STATISTICS */}
      <div className="space-y-2.5 pt-2">
        <h2 className="text-sm font-semibold text-slate-100">
          Today's Statistics
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#141A22] border border-[#414441] text-center space-y-1">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[var(--accent-ink)] block">
              {stats.pomodoros}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
              POMODOROS
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141A22] border border-[#414441] text-center space-y-1">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[var(--accent-ink)] block">
              {stats.focusMinutes}m
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
              FOCUS TIME
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141A22] border border-[#414441] text-center space-y-1">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[var(--accent-ink)] block">
              {stats.breakMinutes}m
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
              BREAK TIME
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141A22] border border-[#414441] text-center space-y-1">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[var(--accent-ink)] block">
              {stats.fullCycles}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
              FULL CYCLES
            </span>
          </div>
        </div>
      </div>

      {/* SESSION LOG */}
      <div className="space-y-2.5">
        <h2 className="text-sm font-semibold text-slate-100">
          Session Log
        </h2>

        <div className="rounded-xl border border-[#414441] bg-[#141A22] overflow-hidden text-xs">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#414441] bg-[#2a2b2a]/80 text-[11px] font-medium text-slate-400 font-mono">
                <th className="py-2.5 px-3 w-12 text-center">#</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3 text-right">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#414441]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500 italic">
                    No sessions yet. Start your first Pomodoro.
                  </td>
                </tr>
              ) : (
                logs.map((log, idx) => (
                  <tr key={log.id} className="hover:bg-[#2a2b2a]/60 transition-colors">
                    <td className="py-2 px-3 text-center text-slate-400 font-mono">{logs.length - idx}</td>
                    <td className="py-2 px-3 font-medium text-slate-200">{log.type}</td>
                    <td className="py-2 px-3 text-slate-300 font-mono">{log.durationMin} min</td>
                    <td className="py-2 px-3 text-right text-slate-400 font-mono">{log.completedAt}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Clear Statistics Button */}
        <div>
          <button
            type="button"
            onClick={handleClearStats}
            className="px-3 py-1.5 rounded-lg border border-[#414441] bg-[#2a2b2a] hover:bg-[#414441] hover:text-rose-400 text-slate-400 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 size={12} />
            <span>Clear Statistics</span>
          </button>
        </div>
      </div>

      {/* SETTINGS */}
      <div className="space-y-3.5 pt-1">
        <h2 className="text-sm font-semibold text-slate-100">
          Settings
        </h2>

        {/* 4 Input Boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 block">Focus <span className="text-slate-500">min</span></label>
            <input
              type="number"
              min={1}
              max={120}
              value={settings.focusMin}
              onChange={(e) => {
                const val = Number(e.target.value) || 25;
                updateSettings({ focusMin: val });
                if (mode === 'focus' && !isRunning) setTimeLeft(val * 60);
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 block">Short Break <span className="text-slate-500">min</span></label>
            <input
              type="number"
              min={1}
              max={60}
              value={settings.shortBreakMin}
              onChange={(e) => {
                const val = Number(e.target.value) || 5;
                updateSettings({ shortBreakMin: val });
                if (mode === 'shortBreak' && !isRunning) setTimeLeft(val * 60);
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 block">Long Break <span className="text-slate-500">min</span></label>
            <input
              type="number"
              min={1}
              max={60}
              value={settings.longBreakMin}
              onChange={(e) => {
                const val = Number(e.target.value) || 15;
                updateSettings({ longBreakMin: val });
                if (mode === 'longBreak' && !isRunning) setTimeLeft(val * 60);
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 block">Per Cycle</label>
            <input
              type="number"
              min={1}
              max={12}
              value={settings.perCycle}
              onChange={(e) => {
                const val = Number(e.target.value) || 4;
                updateSettings({ perCycle: val });
              }}
              className="w-full px-3 py-2 rounded-lg bg-[#2a2b2a] border border-[#414441] text-xs font-mono text-slate-100 focus:outline-none focus:border-slate-400"
            />
          </div>
        </div>

        {/* Checkbox Options */}
        <div className="space-y-2 pt-1">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.autoStartBreaks}
              onChange={(e) => updateSettings({ autoStartBreaks: e.target.checked })}
              className="rounded border-[#414441] bg-[#2a2b2a] text-[#2E7D5B] focus:ring-0 cursor-pointer accent-[#2E7D5B]"
            />
            <span>Auto-start breaks after focus sessions</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.autoStartFocus}
              onChange={(e) => updateSettings({ autoStartFocus: e.target.checked })}
              className="rounded border-[#414441] bg-[#2a2b2a] text-[#2E7D5B] focus:ring-0 cursor-pointer accent-[#2E7D5B]"
            />
            <span>Auto-start focus after breaks</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.playSound}
              onChange={(e) => updateSettings({ playSound: e.target.checked })}
              className="rounded border-[#414441] bg-[#2a2b2a] text-[#2E7D5B] focus:ring-0 cursor-pointer accent-[#2E7D5B]"
            />
            <span>Play sound when session ends</span>
          </label>
        </div>
      </div>

      </div>
  );
};
