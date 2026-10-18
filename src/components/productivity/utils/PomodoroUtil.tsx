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
  Trash2, 
  Info, 
  Code2, 
  Check 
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

  // Top header button toggles
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isStarred, setIsStarred] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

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
    setMode(newMode);
    let dur = settings.focusMin;
    if (newMode === 'shortBreak') dur = settings.shortBreakMin;
    if (newMode === 'longBreak') dur = settings.longBreakMin;
    setTimeLeft(dur * 60);
    setIsRunning(autoStart);
  };

  // Countdown effect
  useEffect(() => {
    let timer: any = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      playChime();

      // Session finished
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (mode === 'focus') {
        const dur = settings.focusMin;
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

        // Transition to break
        if (nextCycleIdx >= settings.perCycle) {
          switchMode('longBreak', settings.autoStartBreaks);
        } else {
          switchMode('shortBreak', settings.autoStartBreaks);
        }
      } else {
        // Break finished
        const dur = mode === 'shortBreak' ? settings.shortBreakMin : settings.longBreakMin;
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

        switchMode('focus', settings.autoStartFocus);
      }
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, mode, currentCycleIndex, settings, stats, logs, todayStr]);

  // Handle Skip
  const handleSkip = () => {
    setIsRunning(false);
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
    if (mode === 'focus') return settings.focusMin * 60;
    if (mode === 'shortBreak') return settings.shortBreakMin * 60;
    return settings.longBreakMin * 60;
  }, [mode, settings]);

  const progressPercent = Math.max(0, Math.min(100, ((totalDuration - timeLeft) / totalDuration) * 100));

  // Time formatting MM:SS
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const handleCopySnippet = () => {
    const snippet = '<iframe src="https://pomodoro.utils.com?embed=1" style="width:100%; height:600px; border:1px solid #ccc; border-radius:8px" title="Pomodoro Timer with Statistics"></iframe>';
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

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
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isBookmarked ? 'text-amber-400' : 'hover:text-slate-200'}`}
            title="Bookmark"
          >
            <Bookmark size={16} className={isBookmarked ? 'fill-amber-400' : ''} />
          </button>
          <button 
            type="button"
            onClick={() => setIsStarred(!isStarred)}
            className={`p-1.5 hover:bg-slate-800/50 rounded-md transition-colors cursor-pointer ${isStarred ? 'text-amber-400' : 'hover:text-slate-200'}`}
            title="Star"
          >
            <Star size={16} className={isStarred ? 'fill-amber-400' : ''} />
          </button>
        </div>
      </div>

      {/* MODE SELECTOR PILL */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-lg bg-[#182029] border border-[#2D3748] p-0.5">
          <button
            type="button"
            onClick={() => switchMode('focus', false)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'focus'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Focus
          </button>
          <button
            type="button"
            onClick={() => switchMode('shortBreak', false)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'shortBreak'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Short Break
          </button>
          <button
            type="button"
            onClick={() => switchMode('longBreak', false)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'longBreak'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Long Break
          </button>
        </div>
      </div>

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
            {/* Blue Progress Ring */}
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-[#3B82F6] transition-all duration-300"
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
              {mode === 'focus' ? 'FOCUS' : mode === 'shortBreak' ? 'SHORT BREAK' : 'LONG BREAK'}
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
                    ? 'bg-[#3B82F6]'
                    : isCurrent
                      ? 'border border-[#3B82F6] bg-transparent'
                      : 'border border-[#2D3748] bg-transparent'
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
            className="px-3.5 py-2 rounded-lg bg-[#182029] hover:bg-[#232B36] border border-[#2D3748] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <SkipForward size={13} />
            <span>Skip</span>
          </button>

          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-lg bg-[#182029] hover:bg-[#232B36] border border-[#2D3748] text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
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
          <div className="p-3.5 rounded-xl bg-[#141A22] border border-[#2D3748] text-center space-y-1">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#3B82F6] block">
              {stats.pomodoros}
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
              POMODOROS
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141A22] border border-[#2D3748] text-center space-y-1">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#3B82F6] block">
              {stats.focusMinutes}m
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
              FOCUS TIME
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141A22] border border-[#2D3748] text-center space-y-1">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#3B82F6] block">
              {stats.breakMinutes}m
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
              BREAK TIME
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#141A22] border border-[#2D3748] text-center space-y-1">
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#3B82F6] block">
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

        <div className="rounded-xl border border-[#2D3748] bg-[#141A22] overflow-hidden text-xs">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#2D3748] bg-[#182029]/80 text-[11px] font-medium text-slate-400 font-mono">
                <th className="py-2.5 px-3 w-12 text-center">#</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3 text-right">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232B36]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500 italic">
                    No sessions yet. Start your first Pomodoro.
                  </td>
                </tr>
              ) : (
                logs.map((log, idx) => (
                  <tr key={log.id} className="hover:bg-[#182029]/60 transition-colors">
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
            className="px-3 py-1.5 rounded-lg border border-[#2D3748] bg-[#182029] hover:bg-[#232B36] hover:text-rose-400 text-slate-400 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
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
              className="w-full px-3 py-2 rounded-lg bg-[#182029] border border-[#2D3748] text-xs font-mono text-slate-100 focus:outline-none focus:border-slate-400"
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
              className="w-full px-3 py-2 rounded-lg bg-[#182029] border border-[#2D3748] text-xs font-mono text-slate-100 focus:outline-none focus:border-slate-400"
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
              className="w-full px-3 py-2 rounded-lg bg-[#182029] border border-[#2D3748] text-xs font-mono text-slate-100 focus:outline-none focus:border-slate-400"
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
              className="w-full px-3 py-2 rounded-lg bg-[#182029] border border-[#2D3748] text-xs font-mono text-slate-100 focus:outline-none focus:border-slate-400"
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
              className="rounded border-[#2D3748] bg-[#182029] text-blue-600 focus:ring-0 cursor-pointer"
            />
            <span>Auto-start breaks after focus sessions</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.autoStartFocus}
              onChange={(e) => updateSettings({ autoStartFocus: e.target.checked })}
              className="rounded border-[#2D3748] bg-[#182029] text-blue-600 focus:ring-0 cursor-pointer"
            />
            <span>Auto-start focus after breaks</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.playSound}
              onChange={(e) => updateSettings({ playSound: e.target.checked })}
              className="rounded border-[#2D3748] bg-[#182029] text-blue-600 focus:ring-0 cursor-pointer"
            />
            <span>Play sound when session ends</span>
          </label>
        </div>
      </div>

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#232B36] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          The Pomodoro Technique is a time management method developed by Francesco Cirillo. It breaks work into focused intervals (traditionally 25 minutes) separated by short breaks.
        </p>

        <div className="p-3 rounded-lg bg-[#141A22] border border-[#232B36] text-xs font-mono text-blue-400">
          1 Cycle = 4 Focus Sessions + 3 Short Breaks + 1 Long Break
        </div>

        <div className="space-y-2">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">How to use it:</h3>
          <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed pl-1">
            <li>Choose a task to work on</li>
            <li>Start the timer and focus until it rings (25 min)</li>
            <li>Take a short break (5 min)</li>
            <li>After 4 pomodoros, take a long break (15 min)</li>
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Key Concepts</h3>
          
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-slate-300">Why It Works</h4>
            <ul className="list-disc list-inside space-y-1 text-xs text-slate-400 pl-1">
              <li>Creates urgency through time constraints</li>
              <li>Regular breaks prevent mental fatigue</li>
              <li>Tracking sessions builds awareness of time use</li>
              <li>Reduces the impact of interruptions</li>
            </ul>
          </div>

          <div className="space-y-1.5 pt-2">
            <h4 className="text-xs font-semibold text-slate-300">Best Practices</h4>
            <ul className="list-disc list-inside space-y-1 text-xs text-slate-400 pl-1">
              <li>Plan tasks before starting a session</li>
              <li>Avoid distractions during focus periods</li>
              <li>Use breaks to rest, not to check messages</li>
              <li>Adjust durations to suit your work style</li>
            </ul>
          </div>
        </div>

        {/* Embed This Util */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
            <Code2 className="w-4 h-4 text-slate-400" />
            <span>Embed This Util</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            You can embed this util on your own site as a widget. Adding <code className="px-1.5 py-0.5 rounded bg-slate-800 text-indigo-400 font-mono text-xs">?embed=1</code> to the URL loads a compact version with just the tool itself; no header, menu, or documentation. Paste this snippet into your HTML:
          </p>
          <div className="p-3 rounded-lg bg-[#0D1217] border border-[#2D3748] text-xs font-mono text-slate-300 overflow-x-auto select-all">
            &lt;iframe src="https://pomodoro.utils.com?embed=1" style="width:100%; height:600px; border:1px solid #ccc; border-radius:8px" title="Pomodoro Timer with Statistics"&gt;&lt;/iframe&gt;
          </div>
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopySnippet}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer flex items-center gap-1"
            >
              {copiedSnippet ? (
                <>
                  <Check size={13} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied snippet</span>
                </>
              ) : (
                <span>Copy snippet</span>
              )}
            </button>
            <span className="text-xs text-slate-500">Adjust the height to taste.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
