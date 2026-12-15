import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  Circle, 
  Radio, 
  Headphones, 
  Trash2,
  Minimize2
} from 'lucide-react';
import type { Item } from '../../types';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';
import { soundEngine } from '../../utils/soundEngine';
import { hapticSuccess } from '../../utils/haptics';
import { useFocusTimerOptional } from '../../contexts/FocusTimerContext';

interface FlowCockpitModalProps {
  task: Item | null;
  isOpen: boolean;
  onClose: () => void;
  onCompleteTask?: (taskId: string) => void;
}

type SoundType = 'none' | 'binaural' | 'rain' | 'whitenoise';

import { generateSmartTaskSubtasks } from '../../utils/taskSubtasks';
export { generateSmartTaskSubtasks };

export const FlowCockpitModal: React.FC<FlowCockpitModalProps> = ({
  task,
  isOpen,
  onClose,
  onCompleteTask
}) => {
  const { updateItem, addItem } = useStore();
  const { addToast } = useToast();
  const focusTimer = useFocusTimerOptional();
  const [parkUrgeText, setParkUrgeText] = useState('');

  // Timer Configuration (Default 25 minutes)
  const [totalSeconds, setTotalSeconds] = useState<number>(25 * 60);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  
  // Ambient Sound Synth State
  const [selectedSound, setSelectedSound] = useState<SoundType>('none');
  const [volume, setVolume] = useState<number>(0.35);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Subtasks list for active task
  const [subtasks, setSubtasks] = useState<Array<{ id: string; title: string; done: boolean }>>([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Audio Context Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const soundNodesRef = useRef<any[]>([]);

  // Initialize task subtasks & timer duration when task changes
  const [prevTaskKey, setPrevTaskKey] = useState<string | undefined>(undefined);
  const currentTaskKey = task ? `${task.id}:${task.updatedAt}` : undefined;
  if (task && currentTaskKey !== prevTaskKey) {
    setPrevTaskKey(currentTaskKey);
    if (task.subtasksList && task.subtasksList.length > 0) {
      setSubtasks(task.subtasksList);
    } else if (task.checklists && task.checklists.length > 0) {
      setSubtasks(task.checklists.map(c => ({ id: c.id, title: c.text, done: c.done })));
    } else {
      setSubtasks(generateSmartTaskSubtasks(task));
    }

    const titleLower = (task.title || '').toLowerCase();
    const initialMins =
      titleLower.includes('(2 min') || titleLower.includes('2-min')
        ? 2
        : task.estMinutes && task.estMinutes >= 5 && task.estMinutes <= 90
        ? task.estMinutes
        : 25;
    const defaultDuration = initialMins * 60;
    const hasFloaterCountdown =
      focusTimer &&
      (focusTimer.isRunning ||
        focusTimer.remainingSeconds !== focusTimer.totalSeconds ||
        focusTimer.totalSeconds !== 25 * 60);
    setTotalSeconds(hasFloaterCountdown ? focusTimer.totalSeconds : defaultDuration);
    setRemainingSeconds(hasFloaterCountdown ? focusTimer.remainingSeconds : defaultDuration);
    setIsRunning(hasFloaterCountdown ? focusTimer.isRunning : false);
    setIsCompleted(false);
  }

  // Sync from floating timer when reopening the cockpit for the same task
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (
      isOpen &&
      focusTimer &&
      (focusTimer.isRunning ||
        focusTimer.remainingSeconds !== focusTimer.totalSeconds ||
        focusTimer.totalSeconds !== 25 * 60)
    ) {
      setTotalSeconds(focusTimer.totalSeconds);
      setRemainingSeconds(focusTimer.remainingSeconds);
      setIsRunning(focusTimer.isRunning);
      setIsCompleted(focusTimer.remainingSeconds <= 0);
    }
  }

  // Timer Tick Engine
  useEffect(() => {
    let interval: any = null;
    if (isRunning && remainingSeconds > 0) {
      interval = setInterval(() => {
        setRemainingSeconds(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsCompleted(true);
            stopAmbientAudio();
            focusTimer?.recordSession(Math.max(1, Math.round(totalSeconds / 60)), task?.title, task?.id ?? null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, remainingSeconds]);

  // Clean Web Audio Synthesizer implementation
  const initAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(isMuted ? 0 : volume, ctx.currentTime);
        masterGain.connect(ctx.destination);
        audioCtxRef.current = ctx;
        gainNodeRef.current = masterGain;
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const stopAmbientAudio = () => {
    soundNodesRef.current.forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch {}
    });
    soundNodesRef.current = [];
  };

  const startAmbientAudio = (type: SoundType) => {
    initAudioContext();
    const ctx = audioCtxRef.current;
    const masterGain = gainNodeRef.current;
    if (!ctx || !masterGain) return;

    stopAmbientAudio();

    if (type === 'binaural') {
      // 40Hz Gamma Focus Frequency: Left 200Hz, Right 240Hz
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const merger = ctx.createChannelMerger(2);

      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(200, ctx.currentTime);
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(240, ctx.currentTime);

      const gainL = ctx.createGain();
      const gainR = ctx.createGain();
      gainL.gain.setValueAtTime(0.4, ctx.currentTime);
      gainR.gain.setValueAtTime(0.4, ctx.currentTime);

      oscL.connect(gainL);
      oscR.connect(gainR);
      gainL.connect(merger, 0, 0);
      gainR.connect(merger, 0, 1);
      merger.connect(masterGain);

      oscL.start();
      oscR.start();
      soundNodesRef.current = [oscL, oscR, gainL, gainR, merger];
    } else if (type === 'rain' || type === 'whitenoise') {
      // White noise buffer
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      if (type === 'rain') {
        // Low-pass filter to simulate rain drops/ambient rush
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, ctx.currentTime);

        const filterGain = ctx.createGain();
        filterGain.gain.setValueAtTime(0.7, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(filterGain);
        filterGain.connect(masterGain);

        whiteNoise.start();
        soundNodesRef.current = [whiteNoise, filter, filterGain];
      } else {
        // Pure soft white noise
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3200, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(masterGain);

        whiteNoise.start();
        soundNodesRef.current = [whiteNoise, filter];
      }
    }
  };

  // Handle Sound Selection Change
  const handleSelectSound = (type: SoundType) => {
    setSelectedSound(type);
    if (type === 'none') {
      stopAmbientAudio();
    } else {
      startAmbientAudio(type);
    }
  };

  // Adjust volume
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      const v = isMuted ? 0 : volume;
      gainNodeRef.current.gain.setTargetAtTime(v, audioCtxRef.current.currentTime, 0.05);
    }
  }, [volume, isMuted]);

  // Clean up audio on unmount or close
  useEffect(() => {
    return () => {
      stopAmbientAudio();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // SVG circular progress calculation
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = totalSeconds > 0 ? (totalSeconds - remainingSeconds) / totalSeconds : 0;
  const strokeDashoffset = circumference - progressPercent * circumference;

  const toggleSubtask = (id: string) => {
    const next = subtasks.map(s => s.id === id ? { ...s, done: !s.done } : s);
    setSubtasks(next);
    if (task) {
      updateItem(task.id, { subtasksList: next });
    }
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskText.trim()) return;
    const newItem = { id: Date.now().toString(), title: newSubtaskText.trim(), done: false };
    const next = [...subtasks, newItem];
    setSubtasks(next);
    setNewSubtaskText('');
    if (task) {
      updateItem(task.id, { subtasksList: next });
    }
  };

  const handleDeleteSubtask = (id: string) => {
    const next = subtasks.filter(s => s.id !== id);
    setSubtasks(next);
    if (task) {
      updateItem(task.id, { subtasksList: next });
    }
  };

  const handleRegenerateSubtasks = () => {
    if (task) {
      const smart = generateSmartTaskSubtasks(task);
      setSubtasks(smart);
      updateItem(task.id, { subtasksList: smart });
    }
  };

  const handleCompleteActiveTask = () => {
    if (task) {
      const elapsedSeconds = totalSeconds - remainingSeconds;
      const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
      const est = task.estMinutes || 25;
      const multiplier = Math.round((elapsedMinutes / est) * 100) / 100;

      updateItem(task.id, { 
        status: 'done',
        completedAt: Date.now(),
        actualMinutes: elapsedMinutes,
        estimationMultiplier: multiplier
      });
      focusTimer?.recordSession(elapsedMinutes, task.title, task.id);
      if (onCompleteTask) onCompleteTask(task.id);
      
      soundEngine.playLevelUp();
      hapticSuccess();
      addToast('Focus Session Crushed! +150 XP', `Completed "${task.title}" with ${elapsedMinutes}m of deep focus!`, 'success');
    }
    stopAmbientAudio();
    onClose();
  };

  const handleRequestExit = () => {
    if (task) {
      const elapsedSeconds = totalSeconds - remainingSeconds;
      const elapsedMinutes = Math.floor(elapsedSeconds / 60);
      if (elapsedMinutes >= 1) {
        updateItem(task.id, {
          actualMinutes: (task.actualMinutes || 0) + elapsedMinutes
        });
        addToast('Focus Time Logged', `Logged ${elapsedMinutes}m of deep focus to "${task.title}".`, 'info');
      }
    }
    stopAmbientAudio();
    onClose();
  };

  if (!isOpen || !task) return null;

  const content = (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/85 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-t-3xl sm:rounded-3xl shadow-[0_24px_64px_rgba(0,0,0,0.85)] flex flex-col text-[var(--text-primary)]"
        >
          {/* Mobile Tactile Grabber Handle */}
          <div className="w-12 h-1.5 rounded-full bg-[var(--border-default)] mx-auto mt-2.5 -mb-1 shrink-0 sm:hidden" />
          {/* Top Control Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-default)] shrink-0 gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] flex items-center justify-center shadow-sm shrink-0">
                <Radio className="w-4 h-4 animate-pulse" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-mono tracking-widest text-[var(--accent-ink)] uppercase font-bold block">
                  Deep Work Flow State
                </span>
                <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug break-words max-w-2xl" title={task.title}>
                  {task.title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {focusTimer && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    focusTimer.syncState({
                      task,
                      remainingSeconds,
                      totalSeconds,
                      isRunning,
                    });
                    focusTimer.openFloater({ task, remainingSeconds, totalSeconds, autoStart: isRunning });
                    stopAmbientAudio();
                    onClose();
                  }}
                  className="px-2.5 h-9 rounded-xl flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] transition-all cursor-pointer whitespace-nowrap"
                  title="Minimize timer to floating mini-widget"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Float Timer</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRequestExit}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-all cursor-pointer"
                title="Exit Cockpit"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Grid: Left Timer & Audio | Right Subtask Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8">
            
            {/* Left Column: Focus Dial & Ambient Sound Synth (7 cols) */}
            <div className="md:col-span-7 flex flex-col items-center justify-center gap-5 p-6 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]">
              {/* Circular SVG Chronometer */}
              <div className="relative flex items-center justify-center">
                <svg className="w-56 h-56 transform -rotate-90">
                  <circle
                    cx="112"
                    cy="112"
                    r={radius}
                    stroke="var(--border-default)"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="112"
                    cy="112"
                    r={radius}
                    stroke={isCompleted ? "var(--status-success)" : "var(--accent-primary)"}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-500 ease-linear"
                  />
                </svg>

                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-4xl sm:text-5xl font-mono font-bold tracking-tight text-[var(--text-primary)] drop-shadow-sm">
                    {formatTime(remainingSeconds)}
                  </span>
                  <span className="text-xs uppercase tracking-wider font-mono text-[var(--text-secondary)] mt-1">
                    {isRunning ? 'Flow Active' : isCompleted ? 'Block Completed!' : 'Ready to Start'}
                  </span>
                </div>
              </div>

              {/* Fast Focus Duration Presets */}
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                {[5, 15, 25, 45, 60, 90].map(mins => {
                  const isCurrent = Math.round(totalSeconds / 60) === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        const secs = mins * 60;
                        setTotalSeconds(secs);
                        setRemainingSeconds(secs);
                        setIsRunning(false);
                        setIsCompleted(false);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold shadow-xs'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] border border-[var(--border-default)]'
                      }`}
                      title={`Set timer to ${mins} minutes`}
                    >
                      {mins}m
                    </button>
                  );
                })}
              </div>

              {/* Timer Controls */}
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsRunning(!isRunning)}
                  className={`px-4 sm:px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isRunning 
                      ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/30' 
                      : 'bg-[var(--accent-primary)] text-[var(--accent-text)] hover:opacity-95'
                  }`}
                >
                  {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                  {isRunning ? 'Pause' : 'Start Focus'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setRemainingSeconds(totalSeconds);
                    setIsCompleted(false);
                  }}
                  className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-default)] transition-all cursor-pointer shadow-2xs"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setRemainingSeconds(prev => Math.max(60, prev - 5 * 60))}
                  className="px-2.5 py-2 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-xs font-mono font-semibold text-[var(--text-primary)] border border-[var(--border-default)] transition-all cursor-pointer shadow-2xs"
                  title="Subtract 5 Minutes"
                >
                  -5m
                </button>

                <button
                  type="button"
                  onClick={() => setRemainingSeconds(prev => prev + 5 * 60)}
                  className="px-2.5 py-2 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-xs font-mono font-semibold text-[var(--text-primary)] border border-[var(--border-default)] transition-all cursor-pointer shadow-2xs"
                  title="Add 5 Minutes"
                >
                  +5m
                </button>
              </div>

              {/* Ambient Sound Synthesizer Controls */}
              <div className="w-full max-w-sm pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                    <Headphones className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                    <span>Focus Ambient Noise</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setIsMuted(!isMuted)} 
                    aria-label={isMuted ? 'Unmute ambient audio' : 'Mute ambient audio'}
                    title={isMuted ? 'Unmute ambient audio' : 'Mute ambient audio'}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer p-1 rounded-lg"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {(['none', 'binaural', 'rain', 'whitenoise'] as SoundType[]).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleSelectSound(type)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-mono capitalize transition-all cursor-pointer ${
                        selectedSound === type 
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold shadow-xs' 
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)]'
                      }`}
                    >
                      {type === 'whitenoise' ? 'White' : type}
                    </button>
                  ))}
                </div>

                {selectedSound !== 'none' && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono text-[var(--text-tertiary)]">Vol</span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={volume}
                      onChange={e => setVolume(parseFloat(e.target.value))}
                      className="w-full accent-[var(--accent-primary)] h-1.5 bg-[var(--bg-surface-elevated)] rounded-lg cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Execution Subtasks (5 cols) */}
            <div className="md:col-span-5 flex flex-col justify-between gap-5 bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-6 rounded-2xl">
              
              {/* Micro-Execution Checklist */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Subtask Checklist
                  </span>
                  <div className="flex items-center gap-2">
                    {subtasks.length > 0 && subtasks.every(s => s.done) && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 font-medium font-mono">
                        All done!
                      </span>
                    )}
                    <span className="text-xs font-mono text-[var(--text-tertiary)]">
                      {subtasks.filter(s => s.done).length}/{subtasks.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleRegenerateSubtasks}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-default)] transition-all cursor-pointer font-mono flex items-center gap-1"
                      title="Regenerate task-tailored steps"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      Suggest
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                  {subtasks.map(item => (
                    <div
                      key={item.id}
                      className={`group flex items-start justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                        item.done
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-[var(--text-muted)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-focus)] text-[var(--text-primary)]'
                      }`}
                    >
                      <div 
                        onClick={() => toggleSubtask(item.id)}
                        className="flex items-start gap-2.5 flex-1 min-w-0"
                      >
                        {item.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                        )}
                        <span className={`text-xs leading-relaxed ${item.done ? 'line-through text-[var(--text-muted)]' : ''}`}>
                          {item.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSubtask(item.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-[var(--text-muted)] hover:text-rose-500 rounded-md transition-all cursor-pointer"
                        title="Delete subtask"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddSubtask} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newSubtaskText}
                    onChange={e => setNewSubtaskText(e.target.value)}
                    placeholder="Add custom step..."
                    className="flex-1 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[var(--accent-primary)] hover:opacity-95 text-xs font-semibold text-[var(--accent-text)] transition-all shrink-0 cursor-pointer shadow-2xs"
                  >
                    Add
                  </button>
                </form>
              </div>

              {/* Park Info / Distraction Urge without leaving sprint */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const txt = parkUrgeText.trim();
                  if (!txt) return;
                  void addItem({
                    title: txt,
                    type: 'task',
                    quadrant: 'delete',
                    status: 'todo',
                    pillar: task?.pillar || 'mental',
                    tags: ['distraction-parking', 'info-diet'],
                  });
                  setParkUrgeText('');
                  soundEngine.playClick('subtle');
                  addToast('Urge Parked to Backlog', 'Stay locked on your current sprint.', 'info');
                }}
                className="flex gap-2 pt-2 border-t border-[var(--border-subtle)]"
              >
                <input
                  type="text"
                  value={parkUrgeText}
                  onChange={e => setParkUrgeText(e.target.value)}
                  placeholder="YouTube/Google urge or random thought? Park it..."
                  className="flex-1 min-w-0 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="submit"
                  disabled={!parkUrgeText.trim()}
                  className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-xs font-semibold text-[var(--text-secondary)] disabled:opacity-40 transition-all shrink-0 cursor-pointer"
                >
                  Park
                </button>
              </form>

              {/* Finish & Mark Complete Button */}
              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={handleCompleteActiveTask}
                  className="w-full py-3.5 rounded-xl bg-[var(--accent-primary)] hover:opacity-95 active:scale-[0.99] text-[var(--accent-text)] font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5 text-[var(--accent-text)]" />
                  <span>Mark Task Complete</span>
                </button>
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
};
