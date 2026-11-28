import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Crown, 
  Dumbbell, 
  Heart, 
  Coins, 
  Brain, 
  Flame, 
  Play, 
  Check, 
  Sparkles, 
  RotateCcw, 
  Plus,
  ArrowRight
} from 'lucide-react';
import { useStore } from '../../store';
import { useToast } from '../common/toastContext';
import type { Item } from '../../types';

interface DailyMomentumStoriesProps {
  onOpenFlowCockpit: (task?: Item) => void;
  onOpenTaskModal: () => void;
  onNavigateSection: (section: string) => void;
  theMainThing: Item | null;
  habitStreak: number;
}

export const DailyMomentumStories: React.FC<DailyMomentumStoriesProps> = ({
  onOpenFlowCockpit,
  onOpenTaskModal,
  onNavigateSection,
  theMainThing,
  habitStreak,
}) => {
  const addItem = useStore(s => s.addItem);
  const { addToast } = useToast();

  const [activeStoryModal, setActiveStoryModal] = useState<'none' | 'workout' | 'breathing' | 'finance'>('none');
  const [xpFlyer, setXpFlyer] = useState<string | null>(null);

  // Breathing state
  const [breathingPhase, setBreathingPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathingCountdown, setBreathingCountdown] = useState(120);

  // Trigger floating XP notification
  const triggerXpAward = (amount: number, label: string) => {
    setXpFlyer(`+${amount} XP ${label}`);
    setTimeout(() => setXpFlyer(null), 2500);
  };

  // Quick workout logger
  const handleQuickWorkout = async (type: string, minutes: number) => {
    await addItem({
      type: 'task',
      title: `Workout: ${type} (${minutes}m)`,
      pillar: 'physical',
      quadrant: 'decide',
      status: 'done',
      isPriority: true,
      estMinutes: minutes
    });

    triggerXpAward(15, 'Vitality Level Up!');
    addToast('Workout Logged! +15 XP', `Recorded ${minutes}m ${type}. Physical Vitality level increased!`, 'success');
    setActiveStoryModal('none');
  };

  // Quick financial win logger
  const handleQuickFinance = async (action: string) => {
    await addItem({
      type: 'task',
      title: `Finance: ${action}`,
      pillar: 'financial',
      quadrant: 'decide',
      status: 'done',
      isPriority: true,
      estMinutes: 10
    });

    triggerXpAward(15, 'Wealth Discipline!');
    addToast('Financial Discipline! +15 XP', `Logged: ${action}. Financial security score increased!`, 'success');
    setActiveStoryModal('none');
  };

  // Toggle Box Breathing loop
  const toggleBreathing = () => {
    if (!isBreathing) {
      setIsBreathing(true);
      const phases: Array<'Inhale' | 'Hold' | 'Exhale' | 'Rest'> = ['Inhale', 'Hold', 'Exhale', 'Rest'];
      let i = 0;
      const interval = setInterval(() => {
        i = (i + 1) % 4;
        setBreathingPhase(phases[i]);
        setBreathingCountdown(prev => {
          if (prev <= 4) {
            clearInterval(interval);
            setIsBreathing(false);
            triggerXpAward(10, 'Anxiety Shield!');
            addToast('Mindful Reset Complete! +10 XP', 'Cortisol dropped & cognitive clarity restored.', 'success');
            return 120;
          }
          return prev - 4;
        });
      }, 4000);
    } else {
      setIsBreathing(false);
    }
  };

  return (
    <div className="relative w-full max-w-full min-w-0 overflow-hidden">
      {/* Floating XP Gain Badge Celebration */}
      <AnimatePresence>
        {xpFlyer && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.8 }}
            animate={{ opacity: 1, y: -10, scale: 1.05 }}
            exit={{ opacity: 0, y: -25, scale: 0.9 }}
            className="fixed top-20 right-6 z-50 pointer-events-none px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-500 text-white font-mono font-bold text-xs shadow-2xl flex items-center gap-2 border border-white/20"
          >
            <Sparkles size={14} className="animate-spin text-amber-200" />
            <span>{xpFlyer}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stories / Reels Horizontal Carousel (Instagram / Snapchat Inspired) */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory py-1 px-0.5 w-full max-w-full min-w-0">
        
        {/* STORY 1: KING'S PRIORITY #1 */}
        <motion.div 
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            if (theMainThing) {
              onOpenFlowCockpit(theMainThing);
            } else {
              onOpenTaskModal();
            }
          }}
          className="snap-start shrink-0 w-[145px] sm:w-[160px] h-[112px] rounded-2xl p-3 flex flex-col justify-between cursor-pointer border relative overflow-hidden transition-all bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-xs hover:shadow-sm group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/[0.06] rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center justify-between z-10">
            <div className="w-7 h-7 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Crown size={14} />
            </div>
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
              #1 TARGET
            </span>
          </div>

          <div className="z-10 min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] block">
              King's Priority
            </span>
            <p className="text-[12px] font-bold text-[var(--text-primary)] truncate mt-0.5 leading-snug">
              {theMainThing ? theMainThing.title : "Set Today's Target"}
            </p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-semibold text-amber-600 dark:text-amber-400 z-10 pt-1.5 border-t border-[var(--border-subtle)]">
            <span className="flex items-center gap-1">
              <Play size={10} className="fill-current" />
              <span>{theMainThing ? "Enter Flow" : "Tap to Set"}</span>
            </span>
            <span className="font-mono text-[9px] text-[var(--text-tertiary)]">+25 XP</span>
          </div>
        </motion.div>

        {/* STORY 2: PHYSICAL VITALITY QUEST */}
        <motion.div 
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setActiveStoryModal('workout')}
          className="snap-start shrink-0 w-[145px] sm:w-[160px] h-[112px] rounded-2xl p-3 flex flex-col justify-between cursor-pointer border relative overflow-hidden transition-all bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-xs hover:shadow-sm group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/[0.06] rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center justify-between z-10">
            <div className="w-7 h-7 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <Dumbbell size={14} />
            </div>
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              +15 XP
            </span>
          </div>

          <div className="z-10 min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] block">
              Body & Energy
            </span>
            <p className="text-[12px] font-bold text-[var(--text-primary)] truncate mt-0.5 leading-snug">
              Log Exercise / Gym
            </p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 z-10 pt-1.5 border-t border-[var(--border-subtle)]">
            <span className="flex items-center gap-1">
              <Plus size={11} strokeWidth={2.5} />
              <span>Record Vitality</span>
            </span>
            <span className="font-mono text-[9px] text-[var(--text-tertiary)]">30-60m</span>
          </div>
        </motion.div>

        {/* STORY 3: ANXIETY & OVERWHELM BUSTER */}
        <motion.div 
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setActiveStoryModal('breathing')}
          className="snap-start shrink-0 w-[145px] sm:w-[160px] h-[112px] rounded-2xl p-3 flex flex-col justify-between cursor-pointer border relative overflow-hidden transition-all bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-xs hover:shadow-sm group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/[0.06] rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center justify-between z-10">
            <div className="w-7 h-7 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold">
              <Heart size={14} />
            </div>
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400">
              ANTI-ANXIETY
            </span>
          </div>

          <div className="z-10 min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] block">
              Vagus Nerve Reset
            </span>
            <p className="text-[12px] font-bold text-[var(--text-primary)] truncate mt-0.5 leading-snug">
              2-Min Box Breather
            </p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-semibold text-cyan-600 dark:text-cyan-400 z-10 pt-1.5 border-t border-[var(--border-subtle)]">
            <span className="flex items-center gap-1">
              <Sparkles size={11} />
              <span>Calm Mind</span>
            </span>
            <span className="font-mono text-[9px] text-[var(--text-tertiary)]">+10 XP</span>
          </div>
        </motion.div>

        {/* STORY 4: WEALTH & FINANCIAL DISCIPLINE */}
        <motion.div 
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setActiveStoryModal('finance')}
          className="snap-start shrink-0 w-[145px] sm:w-[160px] h-[112px] rounded-2xl p-3 flex flex-col justify-between cursor-pointer border relative overflow-hidden transition-all bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-xs hover:shadow-sm group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/[0.06] rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center justify-between z-10">
            <div className="w-7 h-7 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold">
              <Coins size={14} />
            </div>
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400">
              +15 XP
            </span>
          </div>

          <div className="z-10 min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] block">
              Financial Pillar
            </span>
            <p className="text-[12px] font-bold text-[var(--text-primary)] truncate mt-0.5 leading-snug">
              Wealth & Budget Win
            </p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-semibold text-violet-600 dark:text-violet-400 z-10 pt-1.5 border-t border-[var(--border-subtle)]">
            <span className="flex items-center gap-1">
              <Plus size={11} strokeWidth={2.5} />
              <span>Log Win</span>
            </span>
            <span className="font-mono text-[9px] text-[var(--text-tertiary)]">Discipline</span>
          </div>
        </motion.div>

        {/* STORY 5: SECOND BRAIN MICRO-NOTE */}
        <motion.div 
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onNavigateSection('notes')}
          className="snap-start shrink-0 w-[145px] sm:w-[160px] h-[112px] rounded-2xl p-3 flex flex-col justify-between cursor-pointer border relative overflow-hidden transition-all bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-xs hover:shadow-sm group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/[0.06] rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center justify-between z-10">
            <div className="w-7 h-7 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
              <Brain size={14} />
            </div>
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400">
              MEMORY
            </span>
          </div>

          <div className="z-10 min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] block">
              Knowledge Brain
            </span>
            <p className="text-[12px] font-bold text-[var(--text-primary)] truncate mt-0.5 leading-snug">
              Review Notes & Wiki
            </p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-semibold text-sky-600 dark:text-sky-400 z-10 pt-1.5 border-t border-[var(--border-subtle)]">
            <span className="flex items-center gap-1">
              <ArrowRight size={11} />
              <span>Second Brain</span>
            </span>
            <span className="font-mono text-[9px] text-[var(--text-tertiary)]">+10 XP</span>
          </div>
        </motion.div>

        {/* STORY 6: DISCIPLINE STREAK BOOSTER */}
        <motion.div 
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onNavigateSection('habits')}
          className="snap-start shrink-0 w-[145px] sm:w-[160px] h-[112px] rounded-2xl p-3 flex flex-col justify-between cursor-pointer border relative overflow-hidden transition-all bg-[var(--bg-surface)] border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-xs hover:shadow-sm group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/[0.06] rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-center justify-between z-10">
            <div className="w-7 h-7 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
              <Flame size={14} className="fill-current animate-pulse" />
            </div>
            <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
              {habitStreak}D STREAK
            </span>
          </div>

          <div className="z-10 min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] block">
              Atomic Habit Loop
            </span>
            <p className="text-[12px] font-bold text-[var(--text-primary)] truncate mt-0.5 leading-snug">
              {habitStreak > 0 ? `${habitStreak} Days Strong` : "Build Daily Habit"}
            </p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-semibold text-rose-600 dark:text-rose-400 z-10 pt-1.5 border-t border-[var(--border-subtle)]">
            <span className="flex items-center gap-1">
              <Plus size={11} strokeWidth={2.5} />
              <span>Habits</span>
            </span>
            <span className="font-mono text-[9px] text-[var(--text-tertiary)]">+5 XP/ea</span>
          </div>
        </motion.div>

      </div>

      {/* MODAL 1: QUICK WORKOUT SELECTION */}
      <AnimatePresence>
        {activeStoryModal === 'workout' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-sm rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center font-bold">
                    <Dumbbell size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">Log Workout Session</h3>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">+15 XP Physical Vitality</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveStoryModal('none')}
                  className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: 'Gym / Strength', mins: 45, icon: '🏋️' },
                  { name: 'Running / Jog', mins: 30, icon: '🏃' },
                  { name: '10,000 Steps Walk', mins: 40, icon: '🚶' },
                  { name: 'Yoga & Mobility', mins: 25, icon: '🧘' },
                  { name: 'Cycling / Cardio', mins: 35, icon: '🚴' },
                  { name: 'Home Calisthenics', mins: 20, icon: '⚡' }
                ].map(item => (
                  <button
                    key={item.name}
                    onClick={() => handleQuickWorkout(item.name, item.mins)}
                    className="p-3 rounded-xl bg-[var(--bg-base)] hover:bg-[var(--accent-bg)] border border-[var(--border-default)] hover:border-[var(--accent-border)] text-left transition-all cursor-pointer group"
                  >
                    <span className="text-lg mb-1 block">{item.icon}</span>
                    <span className="text-xs font-bold text-[var(--text-primary)] block group-hover:text-[var(--accent-ink)]">{item.name}</span>
                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">{item.mins} Mins</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: 2-MINUTE BOX BREATHING ANXIETY BUSTER */}
      <AnimatePresence>
        {activeStoryModal === 'breathing' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-sm rounded-3xl p-6 bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xl text-center space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-600 flex items-center justify-center font-bold">
                    <Heart size={16} />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">Anti-Anxiety Box Breathing</h3>
                    <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 font-bold">+10 XP Nervous Calm</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsBreathing(false);
                    setActiveStoryModal('none');
                  }}
                  className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  ✕
                </button>
              </div>

              {/* Pulsing Visual Circle */}
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center py-2">
                <motion.div
                  animate={{
                    scale: breathingPhase === 'Inhale' ? [1, 1.3] : breathingPhase === 'Exhale' ? [1.3, 1] : 1.3,
                    opacity: [0.5, 0.9, 0.5]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-cyan-500/20 border-2 border-cyan-500/40"
                />
                <div className="relative z-10 flex flex-col items-center">
                  <span className="text-lg font-black text-cyan-600 dark:text-cyan-400 font-mono tracking-wider">
                    {breathingPhase}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">4 seconds</span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Box Breathing stimulates the vagus nerve, rapidly lowering sympathetic stress, clearing mental fog, and restoring focus.
                </p>
                <div className="text-xs font-mono font-bold text-[var(--text-primary)]">
                  Remaining: {Math.floor(breathingCountdown / 60)}:{(breathingCountdown % 60).toString().padStart(2, '0')}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={toggleBreathing}
                  className="flex-1 py-2.5 rounded-xl sankalp-btn-primary text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
                >
                  <Play size={14} className={isBreathing ? 'fill-current' : ''} />
                  <span>{isBreathing ? 'Pause Breathing' : 'Start 2-Min Reset'}</span>
                </button>
                <button
                  onClick={() => {
                    setIsBreathing(false);
                    setBreathingCountdown(120);
                  }}
                  className="px-3.5 py-2.5 rounded-xl sankalp-btn-soft text-xs font-bold cursor-pointer"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: WEALTH & FINANCIAL DISCIPLINE WIN */}
      <AnimatePresence>
        {activeStoryModal === 'finance' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-sm rounded-3xl p-5 bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-violet-500/15 text-violet-600 flex items-center justify-center font-bold">
                    <Coins size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">Log Financial Win</h3>
                    <span className="text-[10px] font-mono text-violet-600 dark:text-violet-400 font-bold">+15 XP Financial Sovereignty</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveStoryModal('none')}
                  className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2">
                {[
                  { title: 'Zero Impulse Spending Today', desc: 'Resisted non-essential purchases & preserved capital.' },
                  { title: 'Reviewed Daily Budget & Expenses', desc: 'Tracked all outflow & maintained clear books.' },
                  { title: 'Invested in Long-Term Assets / SIP', desc: 'Allocated money into savings or investments.' },
                  { title: 'Negotiated or Cut Recurring Subscription', desc: 'Reduced unnecessary financial friction.' }
                ].map(win => (
                  <button
                    key={win.title}
                    onClick={() => handleQuickFinance(win.title)}
                    className="w-full p-3 rounded-xl bg-[var(--bg-base)] hover:bg-[var(--accent-bg)] border border-[var(--border-default)] hover:border-[var(--accent-border)] text-left transition-all cursor-pointer group flex items-start gap-3"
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
