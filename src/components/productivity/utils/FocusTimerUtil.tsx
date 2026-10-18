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
  Info, 
  Code2, 
  Check 
} from 'lucide-react';

interface SessionItem {
  id: string;
  task: string;
  durationMinutes: number;
  completedAt: number;
}

const PRESET_DURATIONS = [15, 25, 45, 60, 90, 120];

export const FocusTimerUtil: React.FC = () => {
  const [taskName, setTaskName] = useState('');
  const [selectedDuration, setSelectedDuration] = useState(45);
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
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const soundRef = useRef<boolean>(soundEnabled);
  soundRef.current = soundEnabled;
  const autoBreakRef = useRef<boolean>(autoBreak);
  autoBreakRef.current = autoBreak;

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
    setSelectedDuration(mins);
    setFocusMinutes(mins);
    setCustomFocusInput(mins);
    if (!isRunning && mode === 'focus') {
      setTimeLeft(mins * 60);
    }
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

  const handleCopySnippet = () => {
    const snippet = `<iframe src="https://focus-timer.utils.com?embed=1" style="width:100%; height:600px; border:1px solid #ccc; border-radius:8px" title="Focus Mode Timer"></iframe>`;
    navigator.clipboard.writeText(snippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2500);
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
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Focus Mode Timer
            </h1>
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
              <Bookmark size={18} className={isBookmarked ? 'fill-indigo-500 text-indigo-500' : ''} />
            </button>
            <button 
              type="button" 
              onClick={() => setIsStarred(s => !s)} 
              className="p-1.5 rounded-lg hover:bg-slate-800 hover:text-slate-200 transition-colors"
              title="Star tool"
            >
              <Star size={18} className={isStarred ? 'fill-amber-400 text-amber-400' : ''} />
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
          Enter deep work mode with a distraction-free timer. Set your focus duration, label your task, and track completed sessions to build sustained concentration habits.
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

      {/* PRESET DURATIONS */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-300">Focus Duration</label>
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_DURATIONS.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => handleSelectPreset(mins)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedDuration === mins
                  ? 'bg-blue-600 text-white shadow-sm'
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
              mode === 'focus' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Focus
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('break')}
            className={`px-4 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'break' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Break
          </button>
        </div>

        {/* Circular Dial */}
        <div className="w-64 h-64 rounded-full border-[3px] border-blue-500 flex flex-col items-center justify-center shadow-lg shadow-blue-500/10">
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
            className="px-6 py-2.5 rounded-lg bg-[#323D4D] hover:bg-[#3D4B5D] text-white font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow-sm active:scale-95"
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
              className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer"
            />
            <span>Sound</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer hover:text-slate-200">
            <input
              type="checkbox"
              checked={autoBreak}
              onChange={(e) => setAutoBreak(e.target.checked)}
              className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer"
            />
            <span>Auto-break</span>
          </label>
        </div>
      </div>

      {/* 4 STAT METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{sessions.length}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Sessions
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{totalFocusMins}m</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Focus Time
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{sessions.length}</div>
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            Streak
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#141A22] border border-[#414441] text-center">
          <div className="text-2xl font-bold text-blue-400 font-mono">{longestSessionMins}m</div>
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

      {/* DOCUMENTATION SECTION (HOW IT WORKS) */}
      <div className="pt-8 border-t border-[#414441] space-y-6">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-100">
          <Info className="w-5 h-5 text-slate-400" />
          <span>How It Works</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          The Focus Mode Timer helps you practise deep work — extended periods of distraction-free concentration on a single task. Unlike the Pomodoro Technique with its fixed 25-minute intervals, this timer lets you choose any focus duration that suits your work style and task complexity.
        </p>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Getting Started</h3>
          <ul className="text-xs sm:text-sm text-slate-400 leading-relaxed list-disc list-inside space-y-1 pl-1">
            <li>Type the task you plan to work on (optional but recommended for tracking)</li>
            <li>Select a preset duration or set a custom one</li>
            <li>Press Start and focus exclusively on your task</li>
            <li>When the timer ends, take the suggested break before the next session</li>
          </ul>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Choosing a Duration</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Research suggests most people can sustain deep focus for 45–90 minutes before needing a break. Start with shorter sessions (25–45 min) if you are building the habit, and gradually increase as your concentration improves. Breaks should be roughly 15–25% of your focus time.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Tracking Progress</h3>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Each completed focus session is recorded in your session history with its task label and duration. The statistics panel shows your daily totals, current streak of completed sessions, and longest session — giving you concrete data on your focus habits.
          </p>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-200">Focus Tips</h3>
          <ul className="text-xs sm:text-sm text-slate-400 leading-relaxed list-disc list-inside space-y-1 pl-1">
            <li>Silence notifications and close unrelated tabs before starting</li>
            <li>Define a single task to focus on per session</li>
            <li>Stay hydrated during breaks</li>
            <li>Build a daily rhythm to strengthen the habit</li>
          </ul>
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
          <div className="p-3 rounded-lg bg-[#0D1217] border border-[#414441] text-xs font-mono text-slate-300 overflow-x-auto select-all">
            &lt;iframe src="https://focus-timer.utils.com?embed=1" style="width:100%; height:600px; border:1px solid #ccc; border-radius:8px" title="Focus Mode Timer"&gt;&lt;/iframe&gt;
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
