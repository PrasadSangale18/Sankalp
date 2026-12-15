import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, RotateCcw, Maximize2, X, GripHorizontal, Timer } from 'lucide-react';
import { useFocusTimer } from '../../contexts/FocusTimerContext';
import { soundEngine } from '../../utils/soundEngine';

interface FloatingFocusTimerProps {
  onExpandToCockpit?: () => void;
}

const PRESETS = [5, 15, 25, 45];

export const FloatingFocusTimer: React.FC<FloatingFocusTimerProps> = ({ onExpandToCockpit }) => {
  const {
    isFloaterOpen,
    isRunning,
    isCompleted,
    totalSeconds,
    remainingSeconds,
    taskTitle,
    sessionHistory,
    toggleTimer,
    resetTimer,
    setPreset,
    closeFloater,
  } = useFocusTimer();

  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragState = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFloaterOpen) return;
    const clampPosition = () => {
      setPos((prev) => {
        if (!prev || typeof window === 'undefined') return prev;
        const w = cardRef.current?.offsetWidth || 232;
        const h = cardRef.current?.offsetHeight || 148;
        return {
          x: Math.max(8, Math.min(prev.x, window.innerWidth - w - 8)),
          y: Math.max(8, Math.min(prev.y, window.innerHeight - h - 8)),
        };
      });
    };
    window.addEventListener('resize', clampPosition);
    return () => window.removeEventListener('resize', clampPosition);
  }, [isFloaterOpen]);

  if (!isFloaterOpen || typeof document === 'undefined') return null;

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const progress = totalSeconds > 0 ? Math.max(0, Math.min(100, ((totalSeconds - remainingSeconds) / totalSeconds) * 100)) : 0;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const startPos = pos ?? { x: rect.left, y: rect.top };
    if (!pos) setPos(startPos);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: startPos.x,
      origY: startPos.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current) return;
    const w = cardRef.current?.offsetWidth || 232;
    const h = cardRef.current?.offsetHeight || 148;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    setPos({
      x: Math.max(8, Math.min(dragState.current.origX + dx, window.innerWidth - w - 8)),
      y: Math.max(8, Math.min(dragState.current.origY + dy, window.innerHeight - h - 8)),
    });
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  const card = (
    <div
      ref={cardRef}
      role="region"
      aria-label="Floating Focus Timer"
      style={
        pos
          ? { position: 'fixed', left: pos.x, top: pos.y, zIndex: 40 }
          : undefined
      }
      className={`${
        pos ? '' : 'fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40'
      } w-[232px] rounded-2xl bg-[var(--bg-surface)]/95 backdrop-blur-xl border border-[var(--border-default)] shadow-[0_14px_38px_rgba(0,0,0,0.28)] overflow-hidden select-none transition-shadow`}
    >
      {/* Draggable Header */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex items-center justify-between gap-1.5 px-2.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/70 cursor-grab active:cursor-grabbing touch-none"
        title="Drag anywhere"
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <GripHorizontal className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isRunning
                ? 'bg-emerald-500 animate-pulse'
                : isCompleted
                ? 'bg-amber-500'
                : 'bg-[var(--text-tertiary)]/50'
            }`}
          />
          <span className="text-[11px] font-semibold text-[var(--text-primary)] truncate">
            {taskTitle}
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          {onExpandToCockpit && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onExpandToCockpit();
              }}
              className="w-6 h-6 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              title="Expand to Flow Cockpit"
              aria-label="Expand to Flow Cockpit"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              closeFloater();
            }}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            title="Hide floating timer"
            aria-label="Close floating timer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Countdown & Controls */}
      <div className="p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <Timer className="w-3.5 h-3.5 text-[var(--accent-ink)] shrink-0 self-center" />
            <span className="text-2xl font-black font-mono tracking-tight tabular-nums text-[var(--text-primary)]">
              {formatted}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(isRunning ? 'default' : 'sharp');
                toggleTimer();
              }}
              className="h-8 px-2.5 rounded-xl bg-[var(--accent-primary)] hover:opacity-90 text-[var(--accent-text)] font-bold text-xs flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
              title={isRunning ? 'Pause timer' : 'Start timer'}
              aria-label={isRunning ? 'Pause timer' : 'Start timer'}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isRunning ? 'Pause' : 'Start'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                resetTimer();
              }}
              className="w-8 h-8 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent-primary)] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Quick Duration Presets */}
        <div className="grid grid-cols-4 gap-1">
          {PRESETS.map((m) => {
            const isSelected = totalSeconds === m * 60;
            return (
              <button
                key={m}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPreset(m);
                }}
                className={`py-1 rounded-lg text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]'
                    : 'bg-[var(--bg-surface-elevated)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                {m}m
              </button>
            );
          })}
        </div>

        {/* Persisted Session History Summary */}
        {sessionHistory.length > 0 && (
          <div className="pt-1 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px] font-mono text-[var(--text-tertiary)]">
            <span>Sessions: {sessionHistory.length}</span>
            <span>
              {sessionHistory.reduce((acc, s) => acc + s.minutes, 0)}m total
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(card, document.body);
};
