import React, { useEffect, useState } from 'react';
import {
  Dumbbell,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Plus,
  Trash2,
  Droplets,
} from 'lucide-react';
import { useStore } from '../../store';

interface WorkoutLog {
  id: string;
  exercise: string;
  setsReps: string;
  loggedAt: number;
}

interface LooksmaxItem {
  id: string;
  label: string;
  category: string;
  doneDate: string | null;
}

const LOOKSMAX_KEY = 'sankalp_looksmax_v1';
const WORKOUT_KEY = 'sankalp_workouts_v1';

const DEFAULT_LOOKSMAX: LooksmaxItem[] = [
  { id: 'lm-1', label: '3L Hydration + Electrolytes', category: 'Glow & Energy', doneDate: null },
  { id: 'lm-2', label: 'AM Skincare (Cleanser + Moisturizer + SPF)', category: 'Skin', doneDate: null },
  { id: 'lm-3', label: 'PM Skincare (Cleanser + Retinoid/Repair)', category: 'Skin', doneDate: null },
  { id: 'lm-4', label: 'Posture, Mobility & Alignment Check', category: 'Posture', doneDate: null },
  { id: 'lm-5', label: 'Grooming, Haircare & Clean Presentation', category: 'Presentation', doneDate: null },
  { id: 'lm-6', label: 'High-Protein Whole Food / Zero Junk Sugar', category: 'Body Comp', doneDate: null },
  { id: 'lm-7', label: '20m Morning Sunlight + Zone-2 Cardio', category: 'Vitality', doneDate: null },
  { id: 'lm-8', label: '7.5–8h Sleep Cutoff (No Screens 30m Before)', category: 'Recovery', doneDate: null },
];

const todayYMD = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const FitnessLooksmaxTab: React.FC = () => {
  const addItem = useStore((s) => s.addItem);
  const today = todayYMD();

  const [looksmax, setLooksmax] = useState<LooksmaxItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOOKSMAX_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_LOOKSMAX;
    } catch {
      return DEFAULT_LOOKSMAX;
    }
  });

  const [workouts, setWorkouts] = useState<WorkoutLog[]>(() => {
    try {
      const saved = localStorage.getItem(WORKOUT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [exerciseName, setExerciseName] = useState('');
  const [setsReps, setSetsReps] = useState('');
  const [sessionMin, setSessionMin] = useState(35);
  const [secondsLeft, setSecondsLeft] = useState(35 * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(LOOKSMAX_KEY, JSON.stringify(looksmax));
    } catch {
      // ignore
    }
  }, [looksmax]);

  useEffect(() => {
    try {
      localStorage.setItem(WORKOUT_KEY, JSON.stringify(workouts));
    } catch {
      // ignore
    }
  }, [workouts]);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          void addItem({
            type: 'task',
            title: `Fitness Session (${sessionMin}m Strength & Conditioning)`,
            pillar: 'physical',
            quadrant: 'decide',
            status: 'done',
            completedAt: Date.now(),
          });
          return sessionMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, sessionMin, addItem]);

  const toggleLooksmax = (id: string) => {
    setLooksmax((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, doneDate: item.doneDate === today ? null : today } : item
      )
    );
  };

  const handleAddWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exerciseName.trim()) return;
    setWorkouts((prev) => [
      {
        id: `wo-${Date.now()}`,
        exercise: exerciseName.trim(),
        setsReps: setsReps.trim() || '3x12',
        loggedAt: Date.now(),
      },
      ...prev,
    ]);
    setExerciseName('');
    setSetsReps('');
  };

  const completedToday = looksmax.filter((i) => i.doneDate === today).length;
  const pct = Math.round((completedToday / looksmax.length) * 100);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Fitness Session Timer + Exercise Logger */}
      <div className="lg:col-span-6 space-y-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Fitness Session</h3>
                <p className="text-xs text-[var(--text-tertiary)]">Body Pillar • Timer & Set Logger</p>
              </div>
            </div>
            <div className="flex gap-1">
              {[20, 35, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={isRunning}
                  onClick={() => {
                    setSessionMin(m);
                    setSecondsLeft(m * 60);
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono cursor-pointer ${
                    sessionMin === m
                      ? 'bg-[var(--accent-primary)] text-white font-bold'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="py-5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-center">
            <div className="text-4xl font-mono font-bold text-[var(--text-primary)]">
              {mm}:{ss}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="flex-1 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause Workout' : 'Start Fitness Session'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(sessionMin * 60);
              }}
              className="p-2.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] text-[var(--text-secondary)] cursor-pointer"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={async () => {
                setIsRunning(false);
                setSecondsLeft(sessionMin * 60);
                await addItem({
                  type: 'task',
                  title: `Fitness Session (${sessionMin}m Workout)`,
                  pillar: 'physical',
                  quadrant: 'decide',
                  status: 'done',
                  completedAt: Date.now(),
                });
              }}
              className="px-3 py-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Log</span>
            </button>
          </div>

          <form onSubmit={handleAddWorkout} className="flex gap-2 pt-1">
            <input
              value={exerciseName}
              onChange={(e) => setExerciseName(e.target.value)}
              placeholder="Exercise (e.g. Pushups, Squats)"
              className="ui-input flex-1 h-9 text-xs"
            />
            <input
              value={setsReps}
              onChange={(e) => setSetsReps(e.target.value)}
              placeholder="Sets / Reps"
              className="ui-input w-28 sm:w-32 h-9 text-xs"
            />
            <button
              type="submit"
              className="px-3 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] cursor-pointer"
              title="Log exercise"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-1.5 max-h-44 overflow-y-auto">
            {workouts.slice(0, 8).map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--bg-surface-elevated)] text-xs"
              >
                <span className="font-medium text-[var(--text-primary)]">{w.exercise}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-emerald-400">{w.setsReps}</span>
                  <button
                    type="button"
                    onClick={() => setWorkouts((prev) => prev.filter((x) => x.id !== w.id))}
                    className="text-[var(--text-tertiary)] hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Looksmaxxing Daily Protocol */}
      <div className="lg:col-span-6 space-y-4">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Body Vitality &amp; Presentation Protocol</h3>
                <p className="text-xs text-[var(--text-tertiary)]">
                  Daily sleep, skincare, posture, grooming &amp; nutrition discipline
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400">{pct}%</span>
          </div>

          <div className="w-full h-2 rounded-full bg-[var(--bg-surface-elevated)] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="space-y-2">
            {looksmax.map((item) => {
              const checked = item.doneDate === today;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleLooksmax(item.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    checked
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                        checked
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-[var(--border-strong)]'
                      }`}
                    >
                      {checked && <CheckCircle2 className="w-3 h-3" />}
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        checked ? 'line-through text-[var(--text-tertiary)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-tertiary)] inline-flex items-center gap-1">
                    <Droplets className="w-2.5 h-2.5 text-cyan-400" />
                    {item.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
