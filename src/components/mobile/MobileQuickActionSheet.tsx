import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  CheckSquare, 
  BookOpen, 
  Dumbbell, 
  Heart, 
  Sparkles, 
  Flame, 
  CheckCircle2,
  Play,
  RotateCcw,
  Coins,
  Check
} from 'lucide-react';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';

export interface MobileQuickActionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenTaskModal: () => void;
  onNavigateSection: (section: string) => void;
}

export const MobileQuickActionSheet: React.FC<MobileQuickActionSheetProps> = ({
  isOpen,
  onClose,
  onOpenTaskModal,
  onNavigateSection,
}) => {
  const addItem = useStore(s => s.addItem);
  const { addToast } = useToast();

  const [activeModal, setActiveModal] = useState<'none' | 'workout' | 'mindful' | 'finance'>('none');
  const [workoutType, setWorkoutType] = useState('Strength / Gym Session');
  const [workoutMinutes, setWorkoutMinutes] = useState(30);
  const [breathingPhase, setBreathingPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [breathingTimer, setBreathingTimer] = useState(120); // 2 minutes
  const [isBreathingActive, setIsBreathingActive] = useState(false);

  // Quick Financial Logging (+15 XP)
  const handleLogFinance = async (action: string) => {
    await addItem({
      type: 'task',
      title: `Finance: ${action}`,
      pillar: 'financial',
      quadrant: 'decide',
      status: 'done',
      isPriority: true,
      estMinutes: 10
    });

    addToast('Financial Discipline Logged! +15 XP', `Recorded "${action}". Wealth & Security level increased!`, 'success');
    setActiveModal('none');
    onClose();
  };

  // Quick Workout Logging (+15 XP)
  const handleLogWorkout = async () => {
    await addItem({
      type: 'task',
      title: `Workout: ${workoutType} (${workoutMinutes} min)`,
      pillar: 'physical',
      quadrant: 'decide',
      status: 'done',
      isPriority: true,
      estMinutes: workoutMinutes
    });

    addToast('Workout Logged! +15 XP', `Recorded ${workoutMinutes}m ${workoutType}. Physical Vitality level increased!`, 'success');
    setActiveModal('none');
    onClose();
  };

  // Quick Note Logging (+10 XP)
  const handleQuickNote = async () => {
    onClose();
    onNavigateSection('notes');
    addToast('Second Brain Active', 'Opened Notes workspace for deep thought capture.', 'info');
  };

  // Quick Focus Launch
  const handleQuickFocus = () => {
    onClose();
    onNavigateSection('focus');
    addToast('Focus Cockpit Initiated', 'Deep work workspace active. Starting resistance intercepted.', 'info');
  };

  // Start Mindful Reset Loop
  const toggleBreathing = () => {
    if (!isBreathingActive) {
      setIsBreathingActive(true);
      // Box breathing cycle: 4s Inhale, 4s Hold, 4s Exhale, 4s Rest
      const cycle = ['Inhale', 'Hold', 'Exhale', 'Rest'] as const;
      let idx = 0;
      const interval = setInterval(() => {
        idx = (idx + 1) % 4;
        setBreathingPhase(cycle[idx]);
        setBreathingTimer(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsBreathingActive(false);
            addToast('Mindful Reset Complete! +10 XP', 'Cortisol lowered & cognitive bandwidth restored.', 'success');
            return 120;
          }
          return prev - 4;
        });
      }, 4000);
    } else {
      setIsBreathingActive(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center md:hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Slide-Up Bottom Sheet */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="relative w-full max-h-[85vh] bg-[var(--bg-surface)] border-t border-[var(--border-default)] rounded-t-3xl shadow-2xl p-5 pb-8 flex flex-col gap-4 z-10 overflow-y-auto"
        >
          {/* Draggable Grabber Handle */}
          <div className="w-12 h-1.5 rounded-full bg-[var(--border-default)] mx-auto mb-1 shrink-0" />

          {/* Sheet Header */}
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[var(--accent-bg)] text-[var(--accent-ink)] flex items-center justify-center font-bold">
                <Sparkles size={14} />
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {activeModal === 'workout' ? 'Log Physical Exercise' : activeModal === 'mindful' ? '2-Minute Mindful Reset' : activeModal === 'finance' ? 'Log Financial Discipline' : 'Quick Actions'}
              </h3>
            </div>

            <button
              type="button"
              onClick={activeModal !== 'none' ? () => setActiveModal('none') : onClose}
              className="p-1.5 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* MAIN ACTIONS VIEW */}
          {activeModal === 'none' && (
            <div className="flex flex-col gap-2.5">
              {/* 1. Quick Task (Eisenhower Quadrant) */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTaskModal();
                }}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-[var(--bg-base)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-left transition-all active:scale-[0.98] cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <CheckSquare size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-primary)]">Capture New Task</span>
                    <span className="text-[10px] font-mono font-bold text-[var(--accent-ink)]">+10 XP</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                    Auto-triage into 4 Eisenhower quadrants & 5 life pillars
                  </p>
                </div>
              </button>

              {/* 2. Quick Focus Sprint (2-Min Micro-Start) */}
              <button
                type="button"
                onClick={handleQuickFocus}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-[var(--bg-base)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-left transition-all active:scale-[0.98] cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Flame size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-primary)]">Start Focus Sprint</span>
                    <span className="text-[10px] font-mono font-bold text-rose-500">+15 XP</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                    Bust starting friction with 2-min micro-start or 25m Pomodoro
                  </p>
                </div>
              </button>

              {/* 3. Log Workout & Exercise */}
              <button
                type="button"
                onClick={() => setActiveModal('workout')}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-[var(--bg-base)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-left transition-all active:scale-[0.98] cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Dumbbell size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-primary)]">Log Workout / Exercise</span>
                    <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">+15 XP</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                    Cardio, gym, walking, yoga & physical vitality tracking
                  </p>
                </div>
              </button>

              {/* 4. Second Brain Quick Note */}
              <button
                type="button"
                onClick={handleQuickNote}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-[var(--bg-base)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-left transition-all active:scale-[0.98] cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <BookOpen size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-primary)]">Second Brain Note</span>
                    <span className="text-[10px] font-mono font-bold text-sky-500">+10 XP</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                    Markdown thoughts, learning revision, Wiki-links
                  </p>
                </div>
              </button>

              {/* 5. Mindful Reset (Anxiety & Overwhelm Shield) */}
              <button
                type="button"
                onClick={() => setActiveModal('mindful')}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-cyan-500/[0.04] hover:bg-cyan-500/[0.08] border border-cyan-500/20 text-left transition-all active:scale-[0.98] cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Heart size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-700 dark:text-cyan-300">Mindful Reset (Calm Pause)</span>
                    <span className="text-[10px] font-mono font-bold text-cyan-600 dark:text-cyan-400">Cortisol Reset</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                    Feeling overwhelmed? 2-min box breathing to restore focus
                  </p>
                </div>
              </button>

              {/* 6. Financial Discipline Win (+15 XP) */}
              <button
                type="button"
                onClick={() => setActiveModal('finance')}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-violet-500/[0.04] hover:bg-violet-500/[0.08] border border-violet-500/20 text-left transition-all active:scale-[0.98] cursor-pointer group"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Coins size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-violet-700 dark:text-violet-300">Financial Win &amp; Budget</span>
                    <span className="text-[10px] font-mono font-bold text-violet-600 dark:text-violet-400">+15 XP</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                    Zero impulse spending, savings milestone, budget check
                  </p>
                </div>
              </button>
            </div>
          )}

          {/* WORKOUT LOGGING SUB-VIEW */}
          {activeModal === 'workout' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--text-secondary)] uppercase font-mono">
                  Activity Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Strength / Gym Session',
                    'Running / Cardio Run',
                    'Brisk Walk (10k Steps)',
                    'Yoga & Stretching',
                    'Swimming / Cycling',
                    'Sports & Athletics'
                  ].map(act => (
                    <button
                      key={act}
                      type="button"
                      onClick={() => setWorkoutType(act)}
                      className={`p-2.5 rounded-xl text-xs font-semibold text-left border transition-all cursor-pointer ${
                        workoutType === act
                          ? 'bg-[var(--accent-bg)] border-[var(--accent-primary)] text-[var(--accent-ink)] font-bold'
                          : 'bg-[var(--bg-base)] border-[var(--border-default)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {act}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold font-mono">
                  <span className="text-[var(--text-secondary)]">Duration</span>
                  <span className="text-[var(--accent-ink)] font-bold">{workoutMinutes} Minutes</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={workoutMinutes}
                  onChange={e => setWorkoutMinutes(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)] cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={handleLogWorkout}
                className="w-full py-3 rounded-xl sankalp-btn-primary text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95 transition-all"
              >
                <CheckCircle2 size={16} />
                <span>Save Workout & Collect +15 XP</span>
              </button>
            </div>
          )}

          {/* MINDFUL RESET (ANXIETY REDUCTION SUB-VIEW) */}
          {activeModal === 'mindful' && (
            <div className="text-center py-4 space-y-5">
              <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                {/* Animated Pulsing Ring */}
                <motion.div
                  animate={{
                    scale: breathingPhase === 'Inhale' ? [1, 1.3] : breathingPhase === 'Exhale' ? [1.3, 1] : 1.3,
                    opacity: [0.6, 1, 0.6]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-cyan-500/20 border-2 border-cyan-500/40"
                />

                <div className="relative z-10 flex flex-col items-center">
                  <span className="text-base font-bold text-cyan-600 dark:text-cyan-400 font-mono">
                    {breathingPhase}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    4s rhythm
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-xs mx-auto">
                  Box Breathing stimulates the vagus nerve, rapidly lowering sympathetic anxiety and clearing cognitive fatigue.
                </p>
                <div className="text-xs font-mono font-bold text-[var(--text-primary)]">
                  Remaining: {Math.floor(breathingTimer / 60)}:{(breathingTimer % 60).toString().padStart(2, '0')}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={toggleBreathing}
                  className="flex-1 py-3 rounded-xl sankalp-btn-primary text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95 transition-all"
                >
                  <Play size={14} className={isBreathingActive ? 'fill-current' : ''} />
                  <span>{isBreathingActive ? 'Pause Exercise' : 'Start 2-Min Reset'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsBreathingActive(false);
                    setBreathingTimer(120);
                  }}
                  className="px-4 py-3 rounded-xl sankalp-btn-soft text-xs font-bold cursor-pointer"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>
          )}

          {/* FINANCIAL DISCIPLINE SUB-VIEW */}
          {activeModal === 'finance' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-[var(--text-secondary)] uppercase font-mono block">
                  Select Financial Milestone
                </span>
                <p className="text-xs text-[var(--text-secondary)]">
                  Log financial discipline to strengthen your Wealth &amp; Security pillar.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { title: 'Zero Impulse Spending Today', desc: 'Resisted non-essential purchases & protected capital.' },
                  { title: 'Reviewed Daily Budget & Expenses', desc: 'Tracked all money outflow & maintained clear books.' },
                  { title: 'Invested in Assets / SIP', desc: 'Allocated funds into long-term savings or investments.' },
                  { title: 'Cut Unnecessary Subscriptions', desc: 'Eliminated recurring financial leaks.' }
                ].map(win => (
                  <button
                    key={win.title}
                    type="button"
                    onClick={() => handleLogFinance(win.title)}
                    className="w-full p-3.5 rounded-2xl bg-[var(--bg-base)] hover:bg-[var(--accent-bg)] border border-[var(--border-default)] hover:border-[var(--accent-border)] text-left transition-all cursor-pointer group flex items-start gap-3"
                  >
                    <div className="w-6 h-6 rounded-lg bg-violet-500/10 text-violet-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={12} strokeWidth={2.5} />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-[var(--text-primary)] block group-hover:text-[var(--accent-ink)]">{win.title}</span>
                      <span className="text-[10.5px] text-[var(--text-secondary)] block mt-0.5">{win.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
