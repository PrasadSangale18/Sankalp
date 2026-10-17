import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, ListChecks, Clock, Sparkles } from 'lucide-react';

interface SessionLog {
  id: string;
  task: string;
  durationMins: number;
  timestamp: number;
}

export const FocusTimerUtil: React.FC = () => {
  const [taskName, setTaskName] = useState('');
  const [customFocusMins, setCustomFocusMins] = useState(45);
  const [customBreakMins, setCustomBreakMins] = useState(10);
  const [isBreak, setIsBreak] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundMode, setSoundMode] = useState<'none' | 'binaural' | 'rain' | 'whitenoise'>('none');
  
  const [sessionLogs, setSessionLogs] = useState<SessionLog[]>(() => {
    try {
      const saved = localStorage.getItem('sankalp_util_focus_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundNodesRef = useRef<any[]>([]);

  const stopSound = () => {
    soundNodesRef.current.forEach(node => {
      try { node.stop?.(); node.disconnect?.(); } catch {}
    });
    soundNodesRef.current = [];
  };

  const startSound = (type: 'binaural' | 'rain' | 'whitenoise') => {
    stopSound();
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      if (type === 'binaural') {
        // 40Hz Gamma wave binaural tone: 200Hz left, 240Hz right
        const oscL = ctx.createOscillator();
        const oscR = ctx.createOscillator();
        const merger = ctx.createChannelMerger(2);
        const gain = ctx.createGain();

        oscL.frequency.value = 200;
        oscR.frequency.value = 240;
        gain.gain.value = 0.08;

        oscL.connect(merger, 0, 0);
        oscR.connect(merger, 0, 1);
        merger.connect(gain);
        gain.connect(ctx.destination);

        oscL.start();
        oscR.start();
        soundNodesRef.current = [oscL, oscR, gain];
      } else if (type === 'whitenoise' || type === 'rain') {
        // Synthesize gentle ambient noise
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          // Pink/Brownian filter for gentle soothing sound
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * (type === 'rain' ? 3.5 : 2.5);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = type === 'rain' ? 'lowpass' : 'bandpass';
        filter.frequency.value = type === 'rain' ? 800 : 1200;

        const gain = ctx.createGain();
        gain.gain.value = 0.12;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noise.start();
        soundNodesRef.current = [noise, filter, gain];
      }
    } catch {
      // Audio fallback
    }
  };

  useEffect(() => {
    if (isRunning && soundMode !== 'none') {
      startSound(soundMode);
    } else {
      stopSound();
    }
    return () => stopSound();
  }, [isRunning, soundMode]);

  useEffect(() => {
    let interval: any = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (isRunning && timeLeft === 0) {
      setIsRunning(false);
      stopSound();
      if (!isBreak) {
        // Log completed session
        const newLog: SessionLog = {
          id: Date.now().toString(),
          task: taskName.trim() || 'Deep Focus Session',
          durationMins: customFocusMins,
          timestamp: Date.now()
        };
        const updated = [newLog, ...sessionLogs.slice(0, 19)];
        setSessionLogs(updated);
        localStorage.setItem('sankalp_util_focus_sessions', JSON.stringify(updated));

        // Switch to break
        setIsBreak(true);
        setTimeLeft(customBreakMins * 60);
      } else {
        setIsBreak(false);
        setTimeLeft(customFocusMins * 60);
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, isBreak]);

  const handleFocusMinsChange = (mins: number) => {
    setCustomFocusMins(mins);
    if (!isRunning && !isBreak) {
      setTimeLeft(mins * 60);
    }
  };

  const handleBreakMinsChange = (mins: number) => {
    setCustomBreakMins(mins);
    if (!isRunning && isBreak) {
      setTimeLeft(mins * 60);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    stopSound();
    setTimeLeft((isBreak ? customBreakMins : customFocusMins) * 60);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const totalDuration = (isBreak ? customBreakMins : customFocusMins) * 60;
  const progressPercent = Math.max(0, Math.min(100, ((totalDuration - timeLeft) / totalDuration) * 100));

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Main Focus Console */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Custom Focus Mode Timer</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Personalized focus blocks with ambient noise generator</p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            isBreak ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
          }`}>
            {isBreak ? 'Break Phase' : 'Focus Phase'}
          </span>
        </div>

        {/* Task Objective Input */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Active Task Label
          </label>
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            placeholder="e.g. Architect Database Schema & API Contract"
            disabled={isRunning}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-200 dark:border-white/[0.08] text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors disabled:opacity-60"
          />
        </div>

        {/* Duration Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 p-4 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-100 dark:border-white/[0.04]">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <span>Focus Block:</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{customFocusMins} mins</span>
            </div>
            <input
              type="range"
              min={5}
              max={120}
              step={5}
              value={customFocusMins}
              onChange={(e) => handleFocusMinsChange(Number(e.target.value))}
              disabled={isRunning}
              className="w-full accent-indigo-600 cursor-pointer disabled:opacity-50"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              <span>Break Block:</span>
              <span className="font-mono text-emerald-500 font-bold">{customBreakMins} mins</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={customBreakMins}
              onChange={(e) => handleBreakMinsChange(Number(e.target.value))}
              disabled={isRunning}
              className="w-full accent-emerald-500 cursor-pointer disabled:opacity-50"
            />
          </div>
        </div>

        {/* Sound Cues Selector */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Ambient Acoustic Cues
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'none', label: 'Silence', icon: VolumeX },
              { id: 'binaural', label: '40Hz Gamma', icon: Sparkles },
              { id: 'rain', label: 'Gentle Rain', icon: Volume2 },
              { id: 'whitenoise', label: 'Pink Noise', icon: Volume2 }
            ].map(snd => (
              <button
                key={snd.id}
                type="button"
                onClick={() => setSoundMode(snd.id as any)}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                  soundMode === snd.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <snd.icon size={14} />
                <span>{snd.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Big Timer */}
        <div className="flex flex-col items-center justify-center py-4">
          <div className="text-6xl sm:text-7xl font-mono font-black text-slate-900 dark:text-white tracking-tight mb-2">
            {formatTime(timeLeft)}
          </div>
          <div className="w-full max-w-md h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${isBreak ? 'bg-emerald-500' : 'bg-indigo-600'}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <button
            type="button"
            onClick={handleReset}
            className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            title="Reset Timer"
          >
            <RotateCcw size={18} />
          </button>

          <button
            type="button"
            onClick={() => setIsRunning(!isRunning)}
            className="px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/25 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            {isRunning ? <Pause size={18} /> : <Play size={18} />}
            <span>{isRunning ? 'Pause Timer' : 'Start Focus'}</span>
          </button>
        </div>
      </div>

      {/* Session History Log */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-[#1E293B]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white font-mono flex items-center gap-2">
            <ListChecks size={14} className="text-indigo-600 dark:text-indigo-400" />
            <span>Session History ({sessionLogs.length})</span>
          </h3>
          {sessionLogs.length > 0 && (
            <button
              onClick={() => {
                setSessionLogs([]);
                localStorage.removeItem('sankalp_util_focus_sessions');
              }}
              className="text-[11px] text-slate-400 hover:text-rose-500 cursor-pointer"
            >
              Clear Log
            </button>
          )}
        </div>

        {sessionLogs.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">No focus sessions logged yet today.</p>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {sessionLogs.map(log => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0F15] border border-slate-100 dark:border-white/[0.04] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{log.task}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-400 font-mono">
                  <span>{log.durationMins} mins</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
